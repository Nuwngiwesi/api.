import { FRIEND_API_URL, SUPUN_API_URL, SITE_NAME, SITE_DOMAIN, SITE_OWNER } from '../config';
import { sealUrl } from './fileToken';

const SITE_URL = `https://${SITE_DOMAIN}`;

// යාළුවන්ගේ domain (api.laksidu.site → laksidu.site වගේ base එකත් එක්ක)
const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return null; } };
const baseOf = (h) => h.split('.').slice(-2).join('.');
export const BRAND_HOSTS = [FRIEND_API_URL, SUPUN_API_URL]
  .map(hostOf).filter(Boolean)
  .flatMap(h => [h, baseOf(h)]);

// response එකේ එන නම් (ඕන නම් තව නම් මෙතනට දාන්න)
const BRAND_WORDS = ['lakiya-api', 'laksidu nexus', 'nova lynx', 'supunfernando', '@supunfernando', 'laksidu', 'lakiya', 'supunofc', 'supun'];

// ඉහළ level එකේ තියෙන branding fields සම්පූර්ණයෙන්ම අයින් කරනවා
const BRAND_KEYS = new Set([
  'creator', 'developer', 'dev', 'author', 'owner', 'powered_by', 'poweredby', 'powered',
  'credit', 'credits', 'website', 'site', 'web', 'api_owner', 'made_by', 'madeby',
  'contact', 'telegram', 'whatsapp', 'github', 'channel', 'support', 'note', 'notice',
  'version', 'apikey', 'api_key'
]);

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hostRe = new RegExp(`(https?:\\/\\/)?(www\\.)?(${BRAND_HOSTS.map(escapeRe).join('|')})\\/?`, 'gi');
const wordRe = new RegExp(`(^|[^a-z0-9])(${BRAND_WORDS.map(escapeRe).join('|')})(?![a-z0-9])`, 'gi');

function cleanString(str) {
  // යාළුවන්ගේ server එකේ file/download link එකක් නම් අල්ලන්නේ නෑ (නැත්නම් link එක කැඩෙනවා)
  try {
    const u = new URL(str);
    if (BRAND_HOSTS.includes(u.hostname.toLowerCase()) && u.pathname.length > 1) {
      // File link එක අපේ /api/file/... link එකකට මාරු කරනවා (download එක අපේ server එක හරහා යනවා)
      const name = decodeURIComponent((u.searchParams.get('filename') || u.pathname.split('/').pop() || 'file').replace(/[^\w.\-%@ ]/g, '')).replace(/[^\w.\-@ ]/g, '_').slice(0, 120) || 'file';
      return `${SITE_URL}/api/file/${sealUrl(str)}/${encodeURIComponent(name)}`;
    }
  } catch {}
  return str.replace(hostRe, SITE_URL).replace(wordRe, (m, pre) => `${pre}${SITE_NAME}`);
}

// Session / cookie / device වගේ ඕනම තැනක තියෙන sensitive fields සම්පූර්ණයෙන්ම ඉවත් කරනවා
const SENSITIVE_KEYS = new Set(['auth', 'cookie', 'cookies', 'set-cookie', 'deviceid', 'device_id', 'parentmessageid', 'chatid', 'conversationid', 'session', 'sessionid', 'access_token', 'refresh_token', 'authorization', 'token_secret']);
const COOKIE_LIKE = /(oai-sc=|__cf_bm=|_cfuvid=|__cflb=|cf_clearance=)/i;

function deepClean(value) {
  if (typeof value === 'string') return cleanString(value);
  if (Array.isArray(value)) return value.map(deepClean);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) continue;
      if (typeof v === 'string' && COOKIE_LIKE.test(v)) continue;
      out[k] = deepClean(v);
    }
    return out;
  }
  return value;
}

export function brandResponse(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { status: true, creator: SITE_NAME, website: SITE_URL, result: deepClean(data) };
  }
  const rest = {};
  for (const [k, v] of Object.entries(data)) {
    if (BRAND_KEYS.has(k.toLowerCase())) continue;
    if (k.toLowerCase() === 'status') continue;
    rest[k] = deepClean(v);
  }
  return {
    status: data.status ?? true,
    creator: SITE_NAME,
    developer: SITE_OWNER,
    website: SITE_URL,
    version: 'v1.0.0',
    ...rest,
  };
}
