// 18+ endpoints වල ආරක්ෂක ක්‍රම: ළමයින්ට අදාළ වචන block කරනවා, results වලින් ඒවා ඉවත් කරනවා

const BLOCK = /\b(child|children|kid|kids|minor|minors|underage|under[\s-]?age|loli|lolita|shota|pre[\s-]?teen|teen|teens|teenage|pedo|paedo|jail[\s-]?bait|toddler|infant|little[\s-]?(girl|boy)|young[\s-]?(girl|boy)|school[\s-]?(girl|boy|girls|boys)|schoolgirl|schoolboy|student|students|daughter|cp|1[0-7][\s-]?(yo|y\/o|years?|yrs?))\b/i;

export const isBlockedText = (t) => BLOCK.test(String(t || ''));

// Results list එකෙන් සැක සහිත titles ඉවත් කරනවා
export function filterAdultResults(data) {
  const clean = (list) => (Array.isArray(list) ? list.filter((r) => !isBlockedText(r?.title)) : list);
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.results)) o.results = clean(o.results);
    if (Array.isArray(o.related_videos)) o.related_videos = clean(o.related_videos);
    if (typeof o.count === 'number' && Array.isArray(o.results)) o.count = o.results.length;
    for (const v of Object.values(o)) if (v && typeof v === 'object' && !Array.isArray(v)) walk(v);
  };
  walk(data);
  return data;
}
