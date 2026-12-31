import crypto from 'node:crypto';
import express from 'express';
import { getDb, saveDb } from '../db.js';
import { sanitizeText, sourceSchema } from '../security.js';
import { requireAuth, requireAdmin } from './auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.post('/media/:mediaId/sources', (req, res) => {
  const mediaId = sanitizeText(req.params.mediaId, 64);
  const db = getDb();
  const item = db.media.find((m) => m.id === mediaId);
  if (!item) return res.status(404).json({ error: 'Titre introuvable dans le catalogue.' });

  const parsed = sourceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Source invalide.' });
  }

  const newSource = {
    id: `src-${crypto.randomUUID()}`,
    episode_num: parsed.data.episode_num ?? null,
    episode_title: parsed.data.episode_title || undefined,
    episode_duration: parsed.data.episode_duration || undefined,
    episode_summary: parsed.data.episode_summary || undefined,
    label: parsed.data.label,
    lang: parsed.data.lang,
    stream_type: parsed.data.stream_type,
    stream_url: parsed.data.stream_url,
    subtitle_url: parsed.data.subtitle_url || null
  };

  item.sources.push(newSource);
  saveDb();
  return res.status(201).json({ source: newSource, item });
});

router.delete('/media/:mediaId/sources/:sourceId', (req, res) => {
  const mediaId = sanitizeText(req.params.mediaId, 64);
  const sourceId = sanitizeText(req.params.sourceId, 64);
  const db = getDb();
  const item = db.media.find((m) => m.id === mediaId);
  if (!item) return res.status(404).json({ error: 'Titre introuvable.' });

  item.sources = item.sources.filter((s) => s.id !== sourceId);
  saveDb();
  return res.json({ ok: true, item });
});

export default router;
