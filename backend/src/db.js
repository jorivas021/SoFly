import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInitialData } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'sofly-db.json');

let cache = null;

function ensureDb() {
  if (cache) return cache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    cache = buildInitialData();
    persist();
  } else {
    try {
      cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    } catch {
      cache = buildInitialData();
      persist();
    }
  }
  return cache;
}

function persist() {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(cache, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function getDb() {
  return ensureDb();
}

export function saveDb() {
  ensureDb();
  persist();
}
