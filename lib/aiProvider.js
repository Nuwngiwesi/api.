import axios from 'axios';
import { GEMINI_API_KEY, GEMINI_MODEL, SUPUN_API_URL, SUPUN_API_KEY, FRIEND_API_URL, FRIEND_API_KEY } from '../config';
import { hedge, pickText, cleanText, hasSinhala } from './aiText';
import { buildShortPrompt } from './aiKnowledge';

// Gemini - Sinhala හොඳට, photos support, conversation history එක්ක
async function askGemini(system, messages) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [
      ...(m.images || []).map((d) => {
        const [, mime, data] = d.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/i) || [];
        return mime ? { inline_data: { mime_type: mime, data } } : null;
      }).filter(Boolean),
      { text: m.text || (m.images?.length ? 'Please look at this image.' : ' ') },
    ],
  }));

  const generationConfig = { temperature: 0.6, maxOutputTokens: 4096 };
  if (/2\.5-flash/.test(GEMINI_MODEL)) generationConfig.thinkingConfig = { thinkingBudget: 0 }; // speed

  const r = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    { system_instruction: { parts: [{ text: system }] }, contents, generationConfig },
    { headers: { 'x-goog-api-key': GEMINI_API_KEY, 'Content-Type': 'application/json' }, timeout: 45000 }
  );
  const text = r.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

// Backup - text only. Providers 5ක් hedge කරනවා: ප්‍රමාද වුණොත්/වැටුණොත් ඊළඟ එක එකවර පටන් ගන්නවා,
// සිංහලෙන් එන පළමු හොඳ පිළිතුර ගන්නවා, cookie වගේ දේවල් පෙරලා ඉවත් කරනවා.
const BACKUPS = [
  { base: SUPUN_API_URL, path: 'api/ai/chatgpt-ai', param: 'q', keyParam: 'apikey', key: SUPUN_API_KEY },
  { base: SUPUN_API_URL, path: 'api/ai/ai/openai', param: 'q', keyParam: 'apikey', key: SUPUN_API_KEY },
  { base: FRIEND_API_URL, path: 'ai/gemini', param: 'prompt', keyParam: 'api_key', key: FRIEND_API_KEY },
  { base: FRIEND_API_URL, path: 'ai/deepseek-v4-flash', param: 'text', keyParam: 'api_key', key: FRIEND_API_KEY },
  { base: SUPUN_API_URL, path: 'api/ai/deepseek', param: 'prompt', keyParam: 'apikey', key: SUPUN_API_KEY },
];

// URL එකේ යන නිසා encode වුණාම දිග (සිංහල අකුරක් = 9 chars) සීමාව ඇතුළත තියාගන්නවා
const MAX_ENCODED = 6000;
function buildBackupPrompt(messages) {
  const sys = buildShortPrompt();
  const lines = messages.slice(-6).map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${(m.text || '').replace(/\s+/g, ' ').slice(0, 700)}`);
  const make = () => `${sys}\n\n${lines.join('\n')}\nAssistant:`;
  while (lines.length > 1 && encodeURIComponent(make()).length > MAX_ENCODED) lines.shift();
  let guard = 0;
  while (encodeURIComponent(make()).length > MAX_ENCODED && guard++ < 30) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.slice(0, Math.max(40, Math.floor(last.length * 0.8)));
  }
  return make();
}

async function askBackup(messages) {
  const prompt = buildBackupPrompt(messages);
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.text || '';
  const wantSinhala = hasSinhala(lastUser);

  const text = await hedge(BACKUPS, async (a) => {
    const r = await axios.get(`${a.base}/${a.path}`, { params: { [a.param]: prompt, [a.keyParam]: a.key }, timeout: 25000 });
    const out = cleanText(pickText(r.data)).replace(/^Assistant:\s*/i, '');
    if (!out) throw new Error('empty');
    return out;
  }, 6000, (t) => !wantSinhala || hasSinhala(t));
  return text;
}

export async function askAI(system, messages) {
  const hasImages = messages.some((m) => m.images?.length);
  if (GEMINI_API_KEY) {
    try {
      return { text: await askGemini(system, messages), provider: 'gemini' };
    } catch (e) {
      console.error('Gemini error:', e.response?.data?.error?.message || e.message);
      if (hasImages) throw new Error('IMAGE_FAILED');
    }
  } else if (hasImages) {
    throw new Error('IMAGES_DISABLED');
  }
  return { text: await askBackup(messages), provider: 'backup' };
}
