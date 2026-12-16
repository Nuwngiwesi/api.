import crypto from 'crypto';
import { ENCRYPTION_KEY } from '../config';

const IV_LENGTH = 16;
const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));

export function encryptKey(text) {
  let iv = crypto.randomBytes(IV_LENGTH);
  let cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

export function decryptKey(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

export function generateFingerprint(ip, userAgent) {
  return crypto.createHash('sha256').update(ip + userAgent).digest('hex');
}

export const SECRET_ROUTES = {
  'v1/media/search': { target: 'primary', path: 'sinhalasub/search' },
  'v1/media/movie': { target: 'primary', path: 'sinhalasub/movie' },
  'v1/media/tvshow': { target: 'primary', path: 'sinhalasub/tvshow' },
  'v1/media/episode': { target: 'primary', path: 'sinhalasub/episode' },
  'v1/media/dl': { target: 'primary', path: 'sinhalasub/dl' },
  
  'v1/cine/search': { target: 'primary', path: 'cinesubz/search' },
  'v1/cine/movie': { target: 'primary', path: 'cinesubz/movie' },
  'v1/cine/tvshow': { target: 'primary', path: 'cinesubz/tvshow' },
  'v1/cine/episode': { target: 'primary', path: 'cinesubz/episode' },
  'v1/cine/dl': { target: 'primary', path: 'cinesubz/dl' },

  'v1/vibes/search': { target: 'primary', path: 'cinevibes/search' },
  'v1/vibes/info': { target: 'primary', path: 'cinevibes/info' },
  'v1/vibes/tvshow': { target: 'primary', path: 'cinevibes/tvshow' },
  'v1/vibes/episode': { target: 'primary', path: 'cinevibes/episode' },
  'v1/vibes/dl': { target: 'primary', path: 'cinevibes/dl' },

  'v1/cartoons/search': { target: 'primary', path: 'sinhalacartoons/search' },
  'v1/cartoons/info': { target: 'primary', path: 'sinhalacartoons/info' },
  'v1/cartoons/tvshow': { target: 'primary', path: 'sinhalacartoons/tvshow' },
  'v1/cartoons/dl': { target: 'primary', path: 'sinhalacartoons/dl' },

  'v1/social/tiktok': { target: 'primary', path: 'api/tiktok/dl' },
  'v1/social/tiktok-search': { target: 'primary', path: 'api/tiktok/search' },

  'v1/social/fb': { target: 'secondary', path: 'api/download/facebook/dl' },
  // AI routes: පළමු provider එක ප්‍රමාද වුණොත් / අසාර්ථක වුණොත් ඊළඟ ඒවා auto try වෙනවා
  'v1/ai/chat': { attempts: [
    { target: 'secondary', path: 'api/ai/ai/openai', param: 'q' },
    { target: 'secondary', path: 'api/ai/chatgpt-ai', param: 'q' },
    { target: 'primary', path: 'ai/gemini', param: 'prompt' },
    { target: 'primary', path: 'ai/deepseek-v4-flash', param: 'text' },
    { target: 'secondary', path: 'api/ai/deepseek', param: 'prompt' },
  ] },
  'v1/papers/search': { target: 'secondary', path: 'api/pastpapers/pastpapers/search' },
  // ⚠️ Download path එක Supun ගෙන් confirm කරගන්න - වෙනස් නම් මේ line එක විතරක් හදන්න
  'v1/papers/dl': { target: 'secondary', path: 'api/pastpapers/pastpapers/details' },
  'v1/pastpaper-lk/search': { target: 'secondary', path: 'api/pastpapers/pastpapers-lk/search' },
  'v1/pastpaper-lk/details': { target: 'secondary', path: 'api/pastpapers/pastpapers-lk/details' },

  'v1/anime/search': { target: 'primary', path: 'animeheaven/search' },
  'v1/anime/info': { target: 'primary', path: 'animeheaven/info' },
  'v1/anime/dl': { target: 'primary', path: 'animeheaven/dl' },

  'v1/ai/gemini': { attempts: [
    { target: 'primary', path: 'ai/gemini', param: 'prompt' },
    { target: 'secondary', path: 'api/ai/chatgpt-ai', param: 'q' },
    { target: 'primary', path: 'ai/deepseek-v4-flash', param: 'text' },
  ] },
  'v1/ai/deepseek': { attempts: [
    { target: 'primary', path: 'ai/deepseek-v4-flash', param: 'text' },
    { target: 'secondary', path: 'api/ai/deepseek', param: 'prompt' },
    { target: 'primary', path: 'ai/gemini', param: 'prompt' },
  ] },

  'v1/fitgirl/search': { target: 'primary', path: 'fitgirl/search' },
  'v1/fitgirl/info': { target: 'primary', path: 'fitgirl/info' },
  'v1/fitgirl/dl': { comingSoon: true }, // Cloudflare challenge එක නිසා තවම නෑ

  'v1/an1/info': { target: 'primary', path: 'an1/info' },
  'v1/an1/dl': { target: 'primary', path: 'an1/dl' },

  'v1/gdrive/dl': { target: 'primary', path: 'gdrive/dl' },
  'v1/mega/dl': { target: 'primary', path: 'mega/dl' },
  'v1/telegram/info': { target: 'primary', path: 'telegram/info' },
  'v1/telegram/dl': { target: 'primary', path: 'telegram/dl', fallback: { target: 'secondary', path: 'api/download/telegram/dl' } },

  'v1/social/instagram': { target: 'secondary', path: 'api/download/instagram/dl' },

  'v1/moviebox/search': { target: 'secondary', path: 'api/movie/moviebox/search' },
  'v1/moviebox/details': { target: 'secondary', path: 'api/movie/moviebox/details' },
  'v1/moviebox/trending': { target: 'secondary', path: 'api/movie/moviebox/trending' },

  'v1/unsplash/search': { target: 'primary', path: 'unsplash/search' },

  'v1/cine/dl/v2': { target: 'primary', path: 'cinesubz/dl/v2' },

  // 18+ routes: admin on කරලා, user 18+ confirm කරලා තියෙන්න ඕන (proxy එකේ check වෙනවා)
  'v1/adult/search': { target: 'secondary', path: 'api/18/pornhub/search', adult: true, param: 'q' },
  'v1/adult/info': { target: 'secondary', path: 'api/18/pornhub/details', adult: true, param: 'url' },
  'v1/adult/dl': { target: 'secondary', path: 'api/18/pornhub/dl', adult: true, param: 'url' },

  'v1/lksubs/search': { target: 'primary', path: 'lksubs/search' },
  'v1/lksubs/info': { target: 'primary', path: 'lksubs/info' },
  'v1/lksubs/dl': { target: 'primary', path: 'lksubs/dl' },

  'v1/subzlk/search': { target: 'primary', path: 'subzlk/search' },
  'v1/subzlk/latest': { target: 'primary', path: 'subzlk/latest' },
  'v1/subzlk/info': { target: 'primary', path: 'subzlk/info' },
  'v1/subzlk/dl': { target: 'primary', path: 'subzlk/dl' },

  'v1/helasub/search': { target: 'primary', path: 'helasub/search' },
  'v1/helasub/info': { target: 'primary', path: 'helasub/info' },
  'v1/helasub/dl': { target: 'primary', path: 'helasub/dl' },

  'v1/baiscope/search': { target: 'primary', path: 'baiscope/search' },
  'v1/baiscope/info': { target: 'primary', path: 'baiscope/info' },
  'v1/baiscope/tvshow': { target: 'primary', path: 'baiscope/tvshow' },
  'v1/baiscopes/latest': { target: 'primary', path: 'baiscopes/latest' },

  'v1/chithrapata/search': { target: 'primary2', path: 'chithrapata/search' },
  'v1/chithrapata/info': { target: 'primary2', path: 'chithrapata/info' },
  'v1/chithrapata/tvshow': { target: 'primary2', path: 'chithrapata/tvshow' },
  'v1/chithrapata/episode': { target: 'primary2', path: 'chithrapata/episode' },
  'v1/chithrapata/dl': { target: 'primary2', path: 'chithrapata/dl' },

  'v1/pupilvideo/search': { target: 'primary2', path: 'pupilvideo/search' },
  'v1/pupilvideo/info': { target: 'primary2', path: 'pupilvideo/info' },
  'v1/pupilvideo/dl': { target: 'primary2', path: 'pupilvideo/dl' },

  'v1/govdoc/search': { target: 'primary2', path: 'govdoc/search' },
  'v1/govdoc/info': { target: 'primary2', path: 'govdoc/info' },
  'v1/govdoc/dl': { target: 'primary2', path: 'govdoc/dl' },

  'v1/shortnote/search': { target: 'primary2', path: 'shortnote/search' },
  'v1/shortnote/info': { target: 'primary2', path: 'shortnote/info' },
  'v1/shortnote/dl': { target: 'primary2', path: 'shortnote/dl' },
  
  'v1/yt/search': { target: 'primary', path: 'api/yt/search' },
  'v1/yt/mp3': { target: 'primary', path: 'api/ytmp3' },
  'v1/yt/mp4': { target: 'secondary', path: 'api/download/ytmp4/dl' }
};

// අලුත් API key එකක් (raw + hash + encrypted) එකට හදනවා
export function generateApiKeyRecord() {
  const raw = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
  return {
    raw,
    apiKeyHash: crypto.createHash('sha256').update(raw).digest('hex'),
    encryptedApiKey: encryptKey(raw),
  };
}

// Key එක decrypt කරන්න බැරි නම් (පරණ account / key එක වෙනස් වෙලා) null දෙනවා
export function safeDecryptKey(text) {
  try {
    if (!text || !text.includes(':')) return null;
    return decryptKey(text);
  } catch (e) {
    return null;
  }
}
