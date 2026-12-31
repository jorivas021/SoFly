import express from 'express';
import { getDb, saveDb } from '../db.js';
import { sanitizeText } from '../security.js';
import { requireAuth } from './auth.js';

const router = express.Router();

router.get('/watchlist', requireAuth, (req, res) => {
  const db = getDb();
  const ids = db.watchlist[req.user.id] || [];
  const items = ids.map((id) => db.media.find((m) => m.id === id)).filter(Boolean);
  return res.json({ ids, items });
});

router.post('/watchlist/:mediaId', requireAuth, (req, res) => {
  const db = getDb();
  const mediaId = sanitizeText(req.params.mediaId, 64);
  if (!db.watchlist[req.user.id]) db.watchlist[req.user.id] = [];

  const list = db.watchlist[req.user.id];
  const exists = list.includes(mediaId);
  if (exists) {
    db.watchlist[req.user.id] = list.filter((id) => id !== mediaId);
  } else {
    db.watchlist[req.user.id] = [mediaId, ...list];
  }
  saveDb();
  return res.json({ inWatchlist: !exists, ids: db.watchlist[req.user.id] });
});

router.get('/progress', requireAuth, (req, res) => {
  const db = getDb();
  const map = db.progress[req.user.id] || {};
  return res.json({ progress: map });
});

router.put('/progress/:mediaId', requireAuth, (req, res) => {
  const db = getDb();
  const mediaId = sanitizeText(req.params.mediaId, 64);
  const episodeNum = Math.max(1, parseInt(req.body.episode_num, 10) || 1);
  const positionSeconds = Math.max(0, Math.floor(Number(req.body.position_seconds) || 0));
  const durationSeconds = Math.max(0, Math.floor(Number(req.body.duration_seconds) || 0));

  if (!db.progress[req.user.id]) db.progress[req.user.id] = {};
  db.progress[req.user.id][mediaId] = {
    episode_num: episodeNum,
    position_seconds: positionSeconds,
    duration_seconds: durationSeconds,
    updated_at: new Date().toISOString()
  };
  saveDb();
  return res.json({ ok: true, entry: db.progress[req.user.id][mediaId] });
});

export default router;
