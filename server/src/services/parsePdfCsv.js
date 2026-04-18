import Papa from 'papaparse';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export async function parsePdf(buffer) {
  // lazy require to avoid ESM issues with pdf-parse
  const pdfParse = require('pdf-parse');
  const res = await pdfParse(buffer);
  return { text: res.text || '', pages: res.numpages, info: res.info || {} };
}

export function parseCsv(bufferOrString) {
  const str = typeof bufferOrString === 'string' ? bufferOrString : bufferOrString.toString('utf8');
  const result = Papa.parse(str, { header: true, skipEmptyLines: true, dynamicTyping: false });
  return { rows: result.data || [], errors: result.errors || [] };
}

export function csvRowsToQA(rows) {
  if (!rows?.length) return [];
  const first = rows[0];
  const keys = Object.keys(first).map(k => k.toLowerCase());
  const qKey = Object.keys(first).find(k => /frage|question|q\b/i.test(k));
  const aKey = Object.keys(first).find(k => /antwort|answer|a\b/i.test(k));
  if (qKey && aKey) {
    return rows.map(r => ({ question: r[qKey], answer: r[aKey] })).filter(p => p.question && p.answer);
  }
  // Fallback: each row as "key: value" block
  return rows.map((r, i) => ({
    question: `Eintrag ${i + 1}: ${Object.values(r)[0] || ''}`,
    answer: Object.entries(r).map(([k, v]) => `${k}: ${v}`).join('\n'),
  }));
}
