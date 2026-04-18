import { Router } from 'express';
import { scanWebsite } from '../services/scanWebsite.js';
import { db } from '../lib/db.js';
import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const router = Router();

router.post('/scanWebsite', async (req, res, next) => {
  try {
    const { url, mode, sourceId } = req.body;
    if (!url) return res.status(400).json({ error: 'url required' });
    const result = await scanWebsite({ url, mode, sourceId });
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/invokeLLM', async (req, res, next) => {
  try {
    const { prompt, messages, model = 'gpt-4o-mini', response_json_schema } = req.body || {};
    if (!openai) return res.json({ text: '[LLM disabled — set OPENAI_API_KEY on the server]' });

    const useJson = !!response_json_schema;
    const fields = useJson && response_json_schema.properties
      ? Object.keys(response_json_schema.properties).join(', ')
      : '';
    const schemaHint = useJson
      ? `\n\nAntworte ausschließlich als flaches JSON-Objekt mit genau diesen Keys: ${fields}. Keine Verschachtelung, kein "properties"-Wrapper, nur die konkreten Werte. Nur JSON, kein umgebender Text.`
      : '';

    const msgs = messages
      ? (useJson ? [...messages, { role: 'system', content: 'Antworte ausschließlich als JSON.' }] : messages)
      : [{ role: 'user', content: (prompt || '') + schemaHint }];

    const completion = await openai.chat.completions.create({
      model,
      messages: msgs,
      ...(useJson ? { response_format: { type: 'json_object' } } : {}),
    });
    const content = completion.choices[0].message.content;
    if (useJson) {
      try { return res.json(JSON.parse(content)); }
      catch { return res.json({}); }
    }
    res.json({ text: content });
  } catch (err) {
    console.error('invokeLLM error:', err.message);
    next(err);
  }
});

// Fallback stubs for functions we haven't implemented yet
const STUBS = [
  'analyzeCustomerIntent', 'uploadEmailAttachment', 'compareSOPVersions',
  'ensureWorkspace', 'createSOPVersion', 'gmail_connect',
];
for (const name of STUBS) {
  router.post(`/${name}`, (req, res) => {
    res.json({ ok: true, stub: true, name, data: {} });
  });
}

router.post('/:name', (req, res) => {
  res.status(501).json({ error: `Function '${req.params.name}' not implemented` });
});

export default router;
