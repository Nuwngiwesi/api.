import axios from 'axios';
import crypto from 'crypto';
import http from 'http';
import https from 'https';
import clientPromise from '../../../lib/db';
import { SECRET_ROUTES } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';
import { brandResponse } from '../../../lib/brand';
import { expireCredits, consumeCredit } from '../../../lib/credits';
import { recordCall } from '../../../lib/stats';
import { getSettings } from '../../../lib/settings';
import { logRequest } from '../../../lib/requestLog';
import { upstreamFor } from '../../../lib/upstream';
import { hedge, pickText, cleanText, hasSinhala } from '../../../lib/aiText';
import { isBlockedText, filterAdultResults } from '../../../lib/adultGuard';

export const config = { maxDuration: 30 };

// එකම request එක ආයේ ආවොත් upstream එකට යන්නේ නැතුව cache එකෙන් දෙනවා (speed)
const cache = new Map();
const CACHE_MAX = 500;
const STALE_MAX = 60 * 60 * 1000; // upstream වැටුණොත් පැයක් පරණ data එකක් දෙනවා
const inflight = new Map();       // එකම request එක එකවර ආවොත් upstream එකට යන්නේ එක පාරයි

// Endpoint එකේ වර්ගය අනුව cache කාලය (search ගොඩක් වෙලා තියාගන්න පුළුවන්, download links ඉක්මනින් expire)
function ttlFor(path) {
  if (path.startsWith('v1/ai/')) return 0;
  if (/(^|\/)dl($|\/)|\/mp3$|\/mp4$|tiktok|\/fb$/.test(path)) return 90 * 1000;
  if (/search/.test(path)) return 5 * 60 * 1000;
  return 10 * 60 * 1000; // info / movie / tvshow / episode
}

// Keep-alive connections - හැම call එකටම අලුත් TLS handshake එකක් අවශ්‍ය නෑ
const upstream = axios.create({
  timeout: 25000,
  headers: { 'Accept-Encoding': 'gzip, deflate, br' },
  httpAgent: new http.Agent({ keepAlive: true, maxSockets: 50 }),
  httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50 }),
});

async function fetchUpstream(cacheKey, url, ttl) {
  if (inflight.has(cacheKey)) return inflight.get(cacheKey);
  const p = upstream.get(url).then((r) => {
    const data = brandResponse(r.data);
    if (ttl && data?.status !== false && data?.success !== false) {
      if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
      cache.set(cacheKey, { at: Date.now(), data });
    }
    return data;
  }).finally(() => inflight.delete(cacheKey));
  inflight.set(cacheKey, p);
  return p;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'x-api-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query;
  const apiKey = (api_key || req.headers['x-api-key'] || '').toString().trim();
  if (!slug || slug.length === 0) return res.status(400).json({ status: false, error: 'Invalid Request' });
  if (!apiKey) return res.status(401).json({ status: false, error: 'API Key required.' });

  const fullPath = slug.join('/');
  const route = SECRET_ROUTES[fullPath];
  if (!route) return res.status(404).json({ status: false, error: 'Endpoint not found.' });
  if (route.comingSoon) return res.status(503).json({ status: false, error: 'This endpoint is coming soon.' });

  const client = await clientPromise;
  const db = client.db('shaggy_api');
  const hash = crypto.createHash('sha256').update(apiKey).digest('hex');

  // Settings, rate limit, user lookup තුනම එකවර (කලින් එකින් එක)
  const [settings, rate, found] = await Promise.all([
    getSettings(db),
    checkRateLimit(db, hash),
    db.collection('users').findOne({ apiKeyHash: hash }),
  ]);

  if (settings.maintenance) return res.status(503).json({ status: false, error: 'API is under maintenance. Please try again soon.' });
  if (settings.disabledEndpoints?.includes(`/${fullPath}`)) return res.status(503).json({ status: false, error: 'This endpoint is temporarily disabled.' });
  if (route.adult && !settings.adultEnabled) return res.status(403).json({ status: false, error: 'This category is currently disabled.' });
  if (!found) return res.status(401).json({ status: false, error: 'Invalid API Key' });
  if (found.banned) return res.status(403).json({ status: false, error: 'This account has been banned.' });
  if (route.adult) {
    if (!found.adultConfirmedAt) return res.status(403).json({ status: false, code: 'AGE_CONFIRMATION_REQUIRED', error: 'Confirm that you are 18 or older on the Docs page (18+ tab) before using this category.' });
    if (isBlockedText(`${params.q || ''} ${params.query || ''}`)) return res.status(400).json({ status: false, error: 'This search term is not allowed.' });
  }
  if (!rate.isAllowed) return res.status(429).json({ status: false, error: 'Rate limit exceeded. Max 60/min.' });

  const user = await expireCredits(db, found);
  if (user.requestsRemaining <= 0) return res.status(403).json({ status: false, error: 'No requests left. Claim free requests at https://free.shaggytech.online/free' });

  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  query.sort();
  const cacheKey = `${fullPath}?${query}`;
  const ttl = route.attempts ? 0 : ttlFor(fullPath);
  const prompt = String(params.q ?? params.prompt ?? params.text ?? params.query ?? '').trim();
  if (route.attempts && !prompt) return res.status(400).json({ status: false, error: 'Missing prompt. Send ?q=your question' });
  const t0 = Date.now();

  try {
    let data;
    let cacheState = 'MISS';
    const hit = ttl && cache.get(cacheKey);
    if (hit && Date.now() - hit.at < ttl) {
      data = hit.data;
      cacheState = 'HIT';
    } else if (route.attempts) {
      // AI: providers කිහිපයක් hedge කරලා, සිංහල නම් සිංහලෙන් එන පළමු හොඳ පිළිතුර ගන්නවා
      const wantSinhala = hasSinhala(prompt);
      const out = await hedge(route.attempts, async (a) => {
        const up = upstreamFor(a);
        const qs = new URLSearchParams({ [a.param]: prompt });
        qs.append(up.keyParam, up.key);
        const r = await upstream.get(`${up.base}/${a.path}?${qs}`);
        const text = cleanText(pickText(r.data));
        if (!text) throw new Error('empty');
        return text;
      }, 7000, (text) => !wantSinhala || hasSinhala(text));
      data = brandResponse({ status: true, query: prompt, result: out, response: out });
    } else {
      const callOne = (r, key) => {
        const up = upstreamFor(r);
        const q2 = new URLSearchParams(query);
        q2.append(up.keyParam, up.key);
        return fetchUpstream(key, `${up.base}/${r.path}?${q2}`, ttl);
      };
      const isBad = (d) => !d || d.status === false || d.success === false || d.result?.status === false || d.result?.ok === false;
      let primary;
      try {
        primary = await callOne(route, cacheKey);
        data = primary;
        if (route.fallback && isBad(primary)) throw new Error('primary returned an error');
      } catch (err) {
        if (route.fallback) {
          // Backup source එකෙන් try කරනවා; ඒකත් වැටුණොත් primary එකේ පිළිතුර (තියෙනවා නම්) දෙනවා
          try { data = await callOne(route.fallback, `${cacheKey}#fb`); cacheState = 'FALLBACK'; }
          catch (e2) {
            if (primary) data = primary;
            else if (hit && Date.now() - hit.at < STALE_MAX) { data = hit.data; cacheState = 'STALE'; }
            else throw err;
          }
        } else if (hit && Date.now() - hit.at < STALE_MAX) {
          // Upstream වැටිලා නම් පරණ (පැයක් ඇතුළත) data එකක් තියෙනවා නම් ඒක දෙනවා
          data = hit.data; cacheState = 'STALE';
        } else throw err;
      }
    }

    if (route.adult) data = filterAdultResults(JSON.parse(JSON.stringify(data)));
    const ms = Date.now() - t0;
    res.setHeader('X-Cache', cacheState);
    res.setHeader('X-Response-Time', `${ms}ms`);
    // User ට කලින් response එක යවනවා, DB writes පස්සේ කරනවා (function එක iwara wenakan alive)
    res.status(200).json(data);
    await Promise.all([
      consumeCredit(db, user),
      recordCall(db, { ok: true, ms }),
      logRequest(db, req, { user, endpoint: `/${fullPath}`, params, status: 200, ok: true, ms, cache: cacheState !== 'MISS' }),
    ]);
  } catch (error) {
    if (res.headersSent) { console.error('Post-response error:', error.message); return; }
    console.error('Proxy Error:', fullPath, error.message);
    await Promise.all([
      recordCall(db, { ok: false, ms: Date.now() - t0 }),
      logRequest(db, req, { user, endpoint: `/${fullPath}`, params, status: 502, ok: false, ms: Date.now() - t0 }),
    ]);
    res.status(502).json({ status: false, error: 'Service temporarily unavailable.' });
  }
}
