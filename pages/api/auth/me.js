import clientPromise from '../../../lib/db';
import { parse, serialize } from 'cookie';
import { safeDecryptKey, generateApiKeyRecord } from '../../../lib/security';
import { ADMIN_EMAIL } from '../../../config';
import { expireCredits, adTaskStatus } from '../../../lib/credits';
import { getClientInfo } from '../../../lib/track';

const DAY = 24 * 60 * 60 * 1000;
const plus = (d, ms) => (d ? new Date(new Date(d).getTime() + ms) : null);

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    let user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(401).json({ error: "Session expired" });
    if (user.banned) return res.status(401).json({ error: "Account banned" });
    user = await expireCredits(db, user);

    // Online users ලා බලන්න lastSeen එක update කරනවා (විනාඩියකට එක පාරක් විතරයි)
    if (!user.lastSeen || Date.now() - new Date(user.lastSeen).getTime() > 60 * 1000) {
      const info = getClientInfo(req);
      db.collection("users").updateOne({ _id: user._id }, { $set: { lastSeen: new Date(), lastIp: info.ip, lastCountry: info.country, lastCity: info.city, lastDevice: info.device } }).catch(() => {});
    }

    const isAdmin = (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();

    // Key එක decrypt වෙන්නේ නැත්නම් crash වෙනවා වෙනුවට අලුත් key එකක් හදනවා
    let apiKey = safeDecryptKey(user.encryptedApiKey);
    if (!apiKey) {
      const rec = generateApiKeyRecord();
      await db.collection("users").updateOne(
        { _id: user._id },
        { $set: { apiKeyHash: rec.apiKeyHash, encryptedApiKey: rec.encryptedApiKey } }
      );
      apiKey = rec.raw;
      res.setHeader('Set-Cookie', serialize('shaggy_token', rec.apiKeyHash, {
        path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
      }));
    }

    // Account එක active = අන්තිම daily claim එකෙන් දවස් 3ක් ඇතුළත
    const activeUntil = plus(user.lastAdWatch, 3 * DAY);
    const isActive = isAdmin || !!(activeUntil && activeUntil > new Date());

    const now = Date.now();
    const earn = {
      tasks: adTaskStatus(user),
      nextClaimAt: plus(user.lastDailyClaim, DAY),
      nextSpinAt: plus(user.lastSpin, DAY),
      activeUntil,
      batches: (user.freeBatches || [])
        .filter((b) => b.left > 0 && new Date(b.expiresAt).getTime() > now)
        .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt))
        .map((b) => ({ amount: b.amount, left: b.left, source: b.source, expiresAt: b.expiresAt })),
    };

    res.status(200).json({
      username: user.username,
      email: user.email,
      apiKey,
      requestsRemaining: user.requestsRemaining,
      role: isAdmin ? 'admin' : 'user',
      adultConfirmed: !!user.adultConfirmedAt,
      isActive,
      earn
    });
  } catch (error) {
    console.error("/api/auth/me error:", error);
    res.status(500).json({ error: "Server error" });
  }
}
