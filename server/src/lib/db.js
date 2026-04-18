import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, 'support-hero.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const ENTITIES = [
  'knowledge-source', 'knowledge-suggestion', 'global-settings',
  'ticket', 'customer', 'order', 'supplier', 'integration', 'email-account',
  'email-message', 'email-attachment', 's-o-p', 's-o-p-version', 's-o-p-a-b-test', 's-o-p-template',
  'a-i-decision-log', 'workspace', 'returns-portal-settings', 'return-request',
  'shopify-product', 'integration-account', 'notification', 'comment', 'decision-log',
];

const tableName = (ep) => ep.replace(/-/g, '_');

export function ensureTable(ep) {
  const t = tableName(ep);
  db.exec(`
    CREATE TABLE IF NOT EXISTS "${t}" (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL DEFAULT '{}',
      created_by TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

for (const ep of ENTITIES) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "${tableName(ep)}" (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL DEFAULT '{}',
      created_by TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

db.exec(`
CREATE TABLE IF NOT EXISTS "user" (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user',
  created_at TEXT DEFAULT (datetime('now'))
);
`);

// Migrate legacy knowledge_source to generic schema (drop NOT NULL on name/type)
try {
  const cols = db.prepare(`PRAGMA table_info(knowledge_source)`).all();
  const nameCol = cols.find(c => c.name === 'name');
  if (nameCol && nameCol.notnull) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS knowledge_source_new (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL DEFAULT '{}',
        created_by TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
      INSERT OR IGNORE INTO knowledge_source_new (id, data, created_by, created_at, updated_at)
      SELECT id, COALESCE(data, json_object(
        'name', name, 'type', type, 'url', url, 'content', content,
        'qa_pairs', CASE WHEN qa_pairs IS NULL THEN '[]' ELSE qa_pairs END,
        'status', status
      )), created_by, created_at, updated_at FROM knowledge_source;
      DROP TABLE knowledge_source;
      ALTER TABLE knowledge_source_new RENAME TO knowledge_source;
    `);
  } else if (!cols.some(c => c.name === 'data')) {
    db.exec(`ALTER TABLE knowledge_source ADD COLUMN data TEXT DEFAULT '{}'`);
  }
} catch (e) { console.error('ks migration:', e.message); }

export const tableFor = tableName;
