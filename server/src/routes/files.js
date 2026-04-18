import express, { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { nanoid } from 'nanoid';
import { parsePdf, parseCsv, csvRowsToQA } from '../services/parsePdfCsv.js';
import { extractQAFromText } from '../services/extractQA.js';
import { structureToHtml } from '../services/structureText.js';

import { db } from '../lib/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, '../../data/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'no file' });
    const id = nanoid() + '-' + req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const full = path.join(uploadDir, id);
    fs.writeFileSync(full, req.file.buffer);
    const host = req.protocol + '://' + req.get('host');
    res.json({ file_url: `${host}/api/files/${id}`, filename: req.file.originalname, size: req.file.size });
  } catch (e) { next(e); }
});

router.post('/pdf-to-qa', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'no file' });
    const { text, pages } = await parsePdf(req.file.buffer);
    const qa_pairs = await extractQAFromText(text, { source: req.file.originalname });
    if (req.body.sourceId) saveToSource(req.body.sourceId, { qa_pairs, content: text.slice(0, 5000), filename: req.file.originalname });
    res.json({ filename: req.file.originalname, pages, qa_pairs, text_length: text.length });
  } catch (e) { next(e); }
});

router.post('/csv-to-qa', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'no file' });
    const { rows, errors } = parseCsv(req.file.buffer);
    const qa_pairs = csvRowsToQA(rows);
    if (req.body.sourceId) saveToSource(req.body.sourceId, { qa_pairs, filename: req.file.originalname });
    res.json({ filename: req.file.originalname, row_count: rows.length, qa_pairs, parse_errors: errors });
  } catch (e) { next(e); }
});

function saveToSource(sourceId, { qa_pairs, content, filename }) {
  const existing = db.prepare('SELECT * FROM knowledge_source WHERE id = ?').get(sourceId);
  if (!existing) return;
  let data = {};
  try { data = JSON.parse(existing.data || '{}'); } catch {}
  data.qa_pairs = qa_pairs;
  if (filename) data.filename = filename;
  if (content) data.content = content;
  data.status = 'Aktiv';
  db.prepare(`UPDATE knowledge_source SET data = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(JSON.stringify(data), sourceId);
}

// Start async PDF/CSV extraction into an existing knowledge-source record
router.post('/process-async', express.json(), async (req, res, next) => {
  try {
    const { file_url, sourceId, mode = 'qa' } = req.body || {};
    if (!file_url || !sourceId) return res.status(400).json({ error: 'file_url and sourceId required' });
    res.json({ ok: true, sourceId });
    (async () => {
      try {
        const name = file_url.split('/').pop();
        const full = path.join(uploadDir, name);
        if (!fs.existsSync(full)) throw new Error('File not found');
        const buf = fs.readFileSync(full);
        let text = '';
        let pages = 1;
        if (name.toLowerCase().endsWith('.pdf')) {
          const r = await parsePdf(buf); text = r.text; pages = r.pages;
        } else if (name.toLowerCase().endsWith('.csv')) {
          const { rows } = parseCsv(buf);
          text = rows.map(r => Object.entries(r).map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n\n');
        } else {
          text = buf.toString('utf8');
        }
        const updateSource = (patch) => {
          const row = db.prepare('SELECT * FROM knowledge_source WHERE id = ?').get(sourceId);
          if (!row) return;
          let data = {}; try { data = JSON.parse(row.data || '{}'); } catch {}
          Object.assign(data, patch);
          db.prepare(`UPDATE knowledge_source SET data = ?, updated_at = datetime('now') WHERE id = ?`)
            .run(JSON.stringify(data), sourceId);
        };
        if (mode === 'fulltext') {
          const html = await structureToHtml(text);
          updateSource({
            full_text: text,
            full_text_html: html,
            content: text.slice(0, 500),
            page_count: pages,
            character_count: text.length,
            extraction_mode: 'fulltext',
            status: 'Aktiv',
          });
        } else {
          const qa_pairs = await extractQAFromText(text, { source: name });
          updateSource({ qa_pairs, page_count: pages, extraction_mode: 'qa_extraction', status: 'Aktiv', last_scanned_at: new Date().toISOString() });
        }
      } catch (e) {
        const row = db.prepare('SELECT * FROM knowledge_source WHERE id = ?').get(sourceId);
        if (row) {
          let data = {}; try { data = JSON.parse(row.data || '{}'); } catch {}
          data.status = 'Fehler'; data.error_message = e.message;
          db.prepare(`UPDATE knowledge_source SET data = ?, updated_at = datetime('now') WHERE id = ?`).run(JSON.stringify(data), sourceId);
        }
      }
    })();
  } catch (e) { next(e); }
});

router.post('/text-to-qa', express.json(), async (req, res, next) => {
  try {
    const { text, source = '' } = req.body || {};
    if (!text) return res.status(400).json({ error: 'text required' });
    const qa_pairs = await extractQAFromText(text, { source });
    res.json({ qa_pairs });
  } catch (e) { next(e); }
});

router.post('/extract-qa', express.json(), async (req, res, next) => {
  try {
    const { file_url } = req.body || {};
    if (!file_url) return res.status(400).json({ error: 'file_url required' });
    const name = file_url.split('/').pop();
    const full = path.join(uploadDir, name);
    if (!fs.existsSync(full)) return res.status(404).json({ error: 'File not found' });
    const buf = fs.readFileSync(full);
    let text = '';
    let pages = 1;
    if (name.toLowerCase().endsWith('.pdf')) {
      const r = await parsePdf(buf);
      text = r.text;
      pages = r.pages;
    } else if (name.toLowerCase().endsWith('.csv')) {
      const { rows } = parseCsv(buf);
      text = rows.map(r => Object.entries(r).map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n\n');
    } else {
      text = buf.toString('utf8');
    }
    const qa_pairs = await extractQAFromText(text, { source: name });
    res.json({ qa_pairs, page_count: pages, text_length: text.length });
  } catch (e) { next(e); }
});

router.post('/extract', express.json(), async (req, res, next) => {
  try {
    const { file_url } = req.body || {};
    if (!file_url) return res.status(400).json({ error: 'file_url required' });
    const name = file_url.split('/').pop();
    const full = path.join(uploadDir, name);
    if (!fs.existsSync(full)) return res.status(404).json({ status: 'error', details: 'File not found' });
    const buf = fs.readFileSync(full);
    const lower = name.toLowerCase();
    if (lower.endsWith('.pdf')) {
      const { text, pages } = await parsePdf(buf);
      return res.json({ status: 'success', output: { text_content: text, page_count: pages } });
    }
    if (lower.endsWith('.csv')) {
      const { rows } = parseCsv(buf);
      const text = rows.map(r => Object.entries(r).map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n\n');
      return res.json({ status: 'success', output: { text_content: text, page_count: 1, rows } });
    }
    return res.json({ status: 'success', output: { text_content: buf.toString('utf8'), page_count: 1 } });
  } catch (e) { next(e); }
});

router.get('/:name', (req, res) => {
  const full = path.join(uploadDir, req.params.name);
  if (!fs.existsSync(full)) return res.status(404).end();
  res.sendFile(full);
});

export default router;
