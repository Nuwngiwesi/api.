// AI providers ගෙන් එන response එක පිරිසිදු කරන්න සහ ඉක්මනින්ම හොඳ පිළිතුර තෝරන්න

export const hasSinhala = (s) => /[\u0D80-\u0DFF]/.test(s || '');

// Provider එකෙන් එන hari response shape එකකින් text එක අරගන්නවා
export function pickText(d) {
  if (!d) return '';
  if (typeof d === 'string') return d;
  const c = [d.result?.response, d.result?.result, d.result?.text, typeof d.result === 'string' ? d.result : null,
    d.data?.result, d.data?.response, d.response, d.message, d.answer, d.text];
  return c.find((x) => typeof x === 'string' && x.trim()) || '';
}

// Cookie / session වගේ දේවල් text එකේ තියෙනවා නම් ඒක ඉවත් කරනවා
const LEAK = /(oai-sc=|__cf_bm=|_cfuvid=|__cflb=|cf_clearance=|session[_-]?token)/i;
export function cleanText(t) {
  const s = String(t || '').trim();
  return LEAK.test(s) ? '' : s;
}

// Hedged requests: පළමු provider එක delay එකකට වඩා ප්‍රමාද වුණොත් ඊළඟ එකත් එකවර පටන් ගන්නවා,
// හොඳ පිළිතුරක් ආපු පළමු එක ජයග්‍රහණය කරනවා. හැමදෙයක්ම අසාර්ථක නම් තියෙන හොඳම "weak" එක දෙනවා.
export function hedge(attempts, run, delay = 6000, good = () => true) {
  return new Promise((resolve, reject) => {
    let started = 0, ended = 0, done = false, weak = null, timer;
    const finish = (fn) => { if (!done) { done = true; clearTimeout(timer); fn(); } };
    const next = () => {
      if (done || started >= attempts.length) return;
      const idx = started++;
      Promise.resolve().then(() => run(attempts[idx], idx))
        .then((v) => {
          ended++;
          if (good(v)) return finish(() => resolve(v));
          weak = weak || v;
          settle();
        })
        .catch(() => { ended++; settle(); });
      if (started < attempts.length) timer = setTimeout(next, delay);
    };
    const settle = () => {
      if (done) return;
      if (ended >= attempts.length) return finish(() => (weak ? resolve(weak) : reject(new Error('all providers failed'))));
      if (started - ended === 0) { clearTimeout(timer); next(); } // දැන් කිසිවක් run වෙන්නේ නැත්නම් ඊළඟ එක ඉක්මනින්
    };
    next();
  });
}
