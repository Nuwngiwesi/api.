import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';
import { getSettings, saveSettings } from '../../../lib/settings';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const client = await clientPromise;
  const db = client.db('shaggy_api');
  if (!(await getAdmin(db, req))) return res.status(403).json({ error: 'Admin only' });

  if (req.method === 'GET') return res.status(200).json(await getSettings(db, true));
  if (req.method !== 'POST') return res.status(405).end();

  const { announcement, announcementType, maintenance, adultEnabled, disabledEndpoints } = req.body || {};
  const patch = {};
  if (typeof announcement === 'string') patch.announcement = announcement.slice(0, 500);
  if (['info', 'success', 'warning', 'danger'].includes(announcementType)) patch.announcementType = announcementType;
  if (typeof maintenance === 'boolean') patch.maintenance = maintenance;
  if (typeof adultEnabled === 'boolean') patch.adultEnabled = adultEnabled;
  if (Array.isArray(disabledEndpoints)) patch.disabledEndpoints = disabledEndpoints.filter((p) => typeof p === 'string').slice(0, 200);
  res.status(200).json(await saveSettings(db, patch));
}
