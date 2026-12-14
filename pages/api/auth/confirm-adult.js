import { parse } from 'cookie';
import clientPromise from '../../../lib/db';
import { getClientInfo } from '../../../lib/track';

// User කෙනා තමන් 18+ බව confirm කරනවා (දිනය සහ IP එක save වෙනවා)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const hash = parse(req.headers.cookie || '').shaggy_token;
  if (!hash) return res.status(401).json({ error: 'Please log in first.' });
  if (req.body?.confirm !== true) return res.status(400).json({ error: 'Confirmation required.' });

  const client = await clientPromise;
  const db = client.db('shaggy_api');
  const user = await db.collection('users').findOne({ apiKeyHash: hash });
  if (!user) return res.status(401).json({ error: 'Session expired.' });
  if (user.banned) return res.status(403).json({ error: 'Account banned.' });

  await db.collection('users').updateOne({ _id: user._id }, { $set: { adultConfirmedAt: new Date(), adultConfirmIp: getClientInfo(req).ip } });
  res.status(200).json({ ok: true });
}
