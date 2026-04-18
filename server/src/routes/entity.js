import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db, tableFor } from '../lib/db.js';
import { requireAuth, redactSecrets, SENSITIVE_ENTITIES } from '../lib/auth.js';

export function createEntityRouter(endpoint) {
  const table = tableFor(endpoint);
  const router = Router();
  const isSensitive = SENSITIVE_ENTITIES.has(endpoint);

  router.use(requireAuth);

  const row2obj = (r, { scrub = isSensitive } = {}) => {
    if (!r) return null;
    let data = {};
    try { data = JSON.parse(r.data || '{}'); } catch {}
    const out = {
      id: r.id,
      ...data,
      created_by: r.created_by,
      created_at: r.created_at,
      updated_at: r.updated_at,
      created_date: r.created_at,
      updated_date: r.updated_at,
    };
    return scrub ? redactSecrets(out) : out;
  };

  router.get('/', (req, res) => {
    const { limit, ...filters } = req.query;
    const rows = db.prepare(`SELECT * FROM "${table}" ORDER BY created_at DESC ${limit ? 'LIMIT ?' : ''}`)
      .all(...(limit ? [Number(limit)] : []));
    let results = rows.map(r => row2obj(r));
    for (const k of Object.keys(filters)) {
      results = results.filter(r => String(r[k]) === String(filters[k]));
    }
    res.json(results);
  });

  router.get('/:id', (req, res) => {
    const row = db.prepare(`SELECT * FROM "${table}" WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row2obj(row));
  });

  router.post('/', (req, res) => {
    const id = nanoid();
    const { created_by, ...data } = req.body || {};
    db.prepare(`INSERT INTO "${table}" (id, data, created_by) VALUES (?, ?, ?)`)
      .run(id, JSON.stringify(data), created_by || req.user?.id || null);
    res.status(201).json(row2obj(db.prepare(`SELECT * FROM "${table}" WHERE id = ?`).get(id)));
  });

  router.patch('/:id', (req, res) => {
    const existing = db.prepare(`SELECT * FROM "${table}" WHERE id = ?`).get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    let current = {};
    try { current = JSON.parse(existing.data || '{}'); } catch {}
    const { created_by, ...patch } = req.body || {};
    const merged = { ...current, ...patch };
    db.prepare(`UPDATE "${table}" SET data = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(JSON.stringify(merged), req.params.id);
    res.json(row2obj(db.prepare(`SELECT * FROM "${table}" WHERE id = ?`).get(req.params.id)));
  });

  router.delete('/:id', (req, res) => {
    db.prepare(`DELETE FROM "${table}" WHERE id = ?`).run(req.params.id);
    res.json({ ok: true });
  });

  return router;
}
