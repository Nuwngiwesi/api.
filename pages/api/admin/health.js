import axios from 'axios';
import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';
import { SECRET_ROUTES } from '../../../lib/security';
import { ALL_ENDPOINTS } from '../../../lib/endpoints';
import { upstreamFor } from '../../../lib/upstream';

export const config = { maxDuration: 30 };

// Admin tabs කීපයක් open කළත් upstream එකට අමතර load නොයන්න තත්පර 25ක cache එකක්
let cache = { at: 0, data: null };

async function ping(ep) {
  const route = SECRET_ROUTES[ep.path.replace(/^\//, '')];
  const base = { path: ep.path, name: ep.name, category: ep.categoryName, group: ep.group };
  if (!route) return { ...base, status: 'down', code: 0, ms: 0, message: 'Route not configured' };
  if (route.comingSoon) return { ...base, status: 'up', code: 0, ms: 0, message: 'Coming soon' };

  // AI routes වල පළමු provider එක ping කරනවා
  const target = route.attempts ? route.attempts[0] : route;
  const qs = new URLSearchParams(route.attempts
    ? { [target.param]: ep.params[0].defaultValue }
    : Object.fromEntries(ep.params.filter((p) => p.defaultValue !== '').map((p) => [p.name, p.defaultValue])));
  const up = upstreamFor(target);
  qs.append(up.keyParam, up.key);
  const url = `${up.base}/${target.path}?${qs}`;

  const t0 = Date.now();
  try {
    const r = await axios.get(url, { timeout: 12000, validateStatus: () => true });
    const ms = Date.now() - t0;
    const body = r.data && typeof r.data === 'object' ? r.data : {};
    if (r.status >= 500) return { ...base, status: 'down', code: r.status, ms, message: 'Server error' };
    if (r.status >= 400 || body.status === false || body.success === false) {
      return { ...base, status: 'warn', code: r.status, ms, message: String(body.error || body.message || 'Bad response').slice(0, 120) };
    }
    return { ...base, status: ms > 8000 ? 'slow' : 'up', code: r.status, ms, message: 'OK' };
  } catch (e) {
    return { ...base, status: 'down', code: 0, ms: Date.now() - t0, message: e.code === 'ECONNABORTED' ? 'Timeout' : 'Unreachable' };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    if (!(await getAdmin(db, req))) return res.status(403).json({ error: 'Admin only' });

    if (cache.data && Date.now() - cache.at < 25000 && req.query.force !== '1') {
      return res.status(200).json(cache.data);
    }
    const results = await Promise.all(ALL_ENDPOINTS.map(ping));
    const data = {
      checkedAt: new Date(),
      summary: {
        total: results.length,
        up: results.filter((r) => r.status === 'up' || r.status === 'slow').length,
        warn: results.filter((r) => r.status === 'warn').length,
        down: results.filter((r) => r.status === 'down').length,
      },
      results,
    };
    cache = { at: Date.now(), data };
    res.status(200).json(data);
  } catch (e) {
    console.error('health error:', e);
    res.status(500).json({ error: 'Server error' });
  }
}
