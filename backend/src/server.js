import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { initDb, getDbMode } from './db.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import libraryRoutes from './routes/library.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load backend/.env first, then fallback to project root ../.env
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error('Origine CORS non autorisée'));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '3mb' }));
app.use(cookieParser());

app.use('/api/', rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'sofly-backend',
    version: '2.3.0',
    dbMode: getDbMode(),
    tmdbConfigured: Boolean((process.env.TMDB_API_KEY || '').trim())
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', catalogRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error('[SoFly API Error]', err.message);
  res.status(500).json({ error: 'Erreur interne du serveur.' });
});

async function start() {
  const dbStatus = await initDb();
  app.listen(PORT, () => {
    const hasTmdb = Boolean((process.env.TMDB_API_KEY || '').trim());
    console.log(`SoFly Backend API démarré sur http://localhost:${PORT}`);
    console.log(`Base de données : ${dbStatus.mode === 'postgres' ? '✅ PostgreSQL cloud (DATABASE_URL)' : '📁 JSON local (backend/data/sofly-db.json)'}`);
    console.log(`TMDB API : ${hasTmdb ? '✅ Clé détectée dans .env (catalogue live actif)' : '⚠️ Aucune TMDB_API_KEY détectée (mode démo local)'}`);
  });
}

start();
