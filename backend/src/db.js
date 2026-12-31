import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { buildInitialData } from './seed.js';

const { Pool } = pg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'sofly-db.json');

let cache = null;
let pgPool = null;
let dbMode = 'local-json';
let pendingSave = Promise.resolve();

function getDatabaseUrl() {
  return (process.env.DATABASE_URL || '').trim();
}

function loadLocalFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialData();
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(initial, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    const initial = buildInitialData();
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(initial, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
    return initial;
  }
}

function persistLocalFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(cache, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

function queuePostgresSave() {
  if (!pgPool) return;
  const snapshot = JSON.stringify(cache);
  pendingSave = pendingSave
    .then(() =>
      pgPool.query(
        `INSERT INTO sofly_state (id, data, updated_at)
         VALUES ('main', $1::jsonb, NOW())
         ON CONFLICT (id)
         DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        [snapshot]
      )
    )
    .catch((err) => {
      console.error('[SoFly PostgreSQL save error]', err.message);
    });
}

export async function initDb() {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    dbMode = 'local-json';
    cache = loadLocalFile();
    return { mode: dbMode };
  }

  try {
    const isLocal = /localhost|127\.0\.0\.1/.test(databaseUrl);
    pgPool = new Pool({
      connectionString: databaseUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false }
    });

    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS sofly_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const result = await pgPool.query(`SELECT data FROM sofly_state WHERE id = 'main'`);
    if (result.rows.length > 0 && result.rows[0].data) {
      cache = result.rows[0].data;
    } else {
      cache = buildInitialData();
      await pgPool.query(
        `INSERT INTO sofly_state (id, data, updated_at) VALUES ('main', $1::jsonb, NOW())`,
        [JSON.stringify(cache)]
      );
    }

    dbMode = 'postgres';
    return { mode: dbMode };
  } catch (err) {
    console.warn('[SoFly PostgreSQL fallback -> local-json]', err.message);
    pgPool = null;
    dbMode = 'local-json';
    cache = loadLocalFile();
    return { mode: dbMode, error: err.message };
  }
}

export function getDbMode() {
  return dbMode;
}

export function getDb() {
  if (!cache) {
    cache = loadLocalFile();
  }
  return cache;
}

export function saveDb() {
  if (!cache) {
    cache = loadLocalFile();
  }
  if (dbMode === 'postgres' && pgPool) {
    queuePostgresSave();
  } else {
    persistLocalFile();
  }
}

export async function flushDb() {
  await pendingSave;
}

export async function closeDb() {
  await pendingSave;
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
}
