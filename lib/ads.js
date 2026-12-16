// Ad links එක තැනක - site එකේ හැම තැනකම මේවා පාවිච්චි වෙනවා
export const POPUNDER_SRC = 'https://abscloud.org/1/f7bcf7e29bc5be1d0b7c8ad6e458748d';
export const SOCIALBAR_SRC = 'https://bauval.org/14/d3f00d5e141c69caedf5c8304812d5b7';
export const SMARTLINKS = [
  'https://araplhn.org/4/5870815cdbd4b41fcf8ea6ba7f780b00',
  'https://asiafilm.org/4/eb0f208c7fc82979c96a1bab8933db84',
];
// "Send Request" ඔබද්දී smartlink එක open වෙන අවම පරතරය (ms). හැම වතාවෙම ඕන නම් 0 කරන්න.
export const SMARTLINK_COOLDOWN_MS = 20000;

let lastOpen = 0;
let rotate = 0;
// Click handler එක ඇතුළෙන් කතා කරන්න (නැත්නම් browser එක pop-up block කරනවා)
export function openSmartlink() {
  const now = Date.now();
  if (now - lastOpen < SMARTLINK_COOLDOWN_MS) return false;
  lastOpen = now;
  const url = SMARTLINKS[rotate++ % SMARTLINKS.length];
  try {
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) {} return true; }
  } catch (e) {}
  return false;
}
