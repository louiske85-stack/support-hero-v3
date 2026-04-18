import { Router } from 'express';
import crypto from 'node:crypto';
import { nanoid } from 'nanoid';
import { db } from '../lib/db.js';
import { authUrl, tokenFromCode, listRecentMessages } from '../services/gmail.js';
import { fetchRecentImap } from '../services/imap.js';

const router = Router();

// ───── Gmail OAuth ─────
router.get('/gmail/install', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  db.prepare('INSERT INTO "email-account" (id, data, created_by) VALUES (?, ?, ?)')
    .run(state, JSON.stringify({ provider: 'gmail', status: 'pending_oauth' }), 'local');
  res.redirect(authUrl(state));
});

router.get('/gmail/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const tokens = await tokenFromCode(code);
    const existing = db.prepare('SELECT * FROM "email-account" WHERE id = ?').get(state);
    if (!existing) return res.status(400).send('Invalid state');
    const data = { provider: 'gmail', tokens, status: 'connected' };
    db.prepare('UPDATE "email-account" SET data = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(JSON.stringify(data), state);
    res.send('<h2>Gmail verbunden</h2><p>Du kannst diesen Tab schließen.</p>');
  } catch (e) { next(e); }
});

router.get('/gmail/:accountId/messages', async (req, res, next) => {
  try {
    const row = db.prepare('SELECT * FROM "email-account" WHERE id = ?').get(req.params.accountId);
    if (!row) return res.status(404).json({ error: 'Account not found' });
    const { tokens } = JSON.parse(row.data || '{}');
    const msgs = await listRecentMessages(tokens, Number(req.query.limit) || 25);
    res.json(msgs);
  } catch (e) { next(e); }
});

// ───── IMAP (generic) ─────
router.post('/imap/connect', (req, res) => {
  const { host, port, secure, user, pass, name } = req.body || {};
  if (!host || !user || !pass) return res.status(400).json({ error: 'host, user, pass required' });
  const id = nanoid();
  db.prepare('INSERT INTO "email-account" (id, data, created_by) VALUES (?, ?, ?)')
    .run(id, JSON.stringify({ provider: 'imap', host, port, secure, user, pass, name, status: 'connected' }), 'local');
  res.json({ id, status: 'connected' });
});

router.get('/imap/:accountId/messages', async (req, res, next) => {
  try {
    const row = db.prepare('SELECT * FROM "email-account" WHERE id = ?').get(req.params.accountId);
    if (!row) return res.status(404).json({ error: 'Account not found' });
    const cfg = JSON.parse(row.data || '{}');
    const msgs = await fetchRecentImap({ ...cfg, limit: Number(req.query.limit) || 25 });
    res.json(msgs);
  } catch (e) { next(e); }
});

// ───── Import to Tickets (idempotent) ─────
router.post('/:accountId/import', async (req, res, next) => {
  try {
    const row = db.prepare('SELECT * FROM "email-account" WHERE id = ?').get(req.params.accountId);
    if (!row) return res.status(404).json({ error: 'Account not found' });
    const cfg = JSON.parse(row.data || '{}');
    let messages;
    if (cfg.provider === 'imap') messages = await fetchRecentImap({ ...cfg, limit: 50 });
    else if (cfg.provider === 'gmail') messages = await listRecentMessages(cfg.tokens, 50);
    else return res.status(400).json({ error: 'Unsupported provider' });

    // Build set of already-imported provider ids for this account
    const existing = db.prepare('SELECT data FROM "ticket"').all();
    const imported = new Set();
    for (const t of existing) {
      try {
        const d = JSON.parse(t.data || '{}');
        if (d.accountId === req.params.accountId && d.provider_message_id) {
          imported.add(d.provider_message_id);
        }
      } catch {}
    }

    let created = 0;
    let skipped = 0;
    for (const m of messages) {
      const providerId = cfg.provider === 'gmail' ? m.id : (m.uid != null ? `imap-${m.uid}` : null);
      if (!providerId) { skipped++; continue; }
      if (imported.has(providerId)) { skipped++; continue; }
      const id = nanoid();
      db.prepare('INSERT INTO "ticket" (id, data, created_by) VALUES (?, ?, ?)')
        .run(id, JSON.stringify({
          channel: cfg.provider,
          provider_message_id: providerId,
          accountId: req.params.accountId,
          from: m.from,
          subject: m.subject,
          body: m.text || m.snippet || '',
          received_at: m.date,
          status: 'open',
        }), req.user?.id || 'local');
      imported.add(providerId);
      created++;
    }
    res.json({ imported: created, skipped, total: messages.length });
  } catch (e) { next(e); }
});

export default router;
