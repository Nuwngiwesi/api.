// Admin settings (announcement, maintenance, endpoints off කරන එක)
const DEFAULTS = { announcement: '', announcementType: 'info', maintenance: false, adultEnabled: false, disabledEndpoints: [] };
let cached = { at: 0, data: null };

export async function getSettings(db, fresh = false) {
  if (!fresh && cached.data && Date.now() - cached.at < 10000) return cached.data;
  const doc = await db.collection('settings').findOne({ _id: 'site' });
  cached = { at: Date.now(), data: { ...DEFAULTS, ...(doc || {}) } };
  return cached.data;
}

export async function saveSettings(db, patch) {
  await db.collection('settings').updateOne({ _id: 'site' }, { $set: { ...patch, updatedAt: new Date() } }, { upsert: true });
  cached.at = 0;
  return getSettings(db, true);
}
