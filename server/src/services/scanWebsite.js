import * as cheerio from 'cheerio';
import OpenAI from 'openai';
import { db } from '../lib/db.js';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const MAX_PAGES_FULL = 60;
const MAX_QA_TOTAL = 250;
const PER_PAGE_QA = 20;
const CONCURRENCY = 4;

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SupportHeroBot/1.0 (+https://support-hero.app)' },
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) throw new Error('Not HTML');
  return res.text();
}

function extract(html, baseUrl) {
  const $ = cheerio.load(html);
  $('script, style, noscript, nav, footer, header, aside, iframe, svg').remove();
  const title = $('title').text().trim() || $('h1').first().text().trim();
  const text = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 14000);
  const links = new Set();
  const base = new URL(baseUrl);
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    try {
      const u = new URL(href, baseUrl);
      if (u.hostname !== base.hostname) return;
      if (u.pathname.match(/\.(pdf|jpg|jpeg|png|gif|svg|zip|mp4|css|js)$/i)) return;
      u.hash = '';
      u.search = '';
      links.add(u.toString());
    } catch {}
  });
  return { title, text, links: [...links] };
}

async function extractQA(title, text, maxPairs = PER_PAGE_QA) {
  if (!openai || text.length < 80) {
    return text.length < 80 ? [] : [{
      frage: `Worum geht es bei "${title}"?`,
      antwort: text.slice(0, 300),
    }];
  }
  const prompt = `Du extrahierst Q&A-Paare für einen Kundensupport-Agenten aus einer Webseite.

WICHTIG: Nur so viele Q&A erstellen, wie der Inhalt wirklich hergibt.
- Dünne Seite (kurz, wenig Infos) → 1-3 Q&A
- Mittlere Seite (typische Produkt-/Info-Seite) → 4-8 Q&A
- Dichte Seite (FAQ, Ratgeber, Shop mit vielen Produkten) → bis zu ${maxPairs} Q&A
- Inhaltsleere Seiten (Login, 404, leere Kategorien) → leeres Array

KEINE erfundenen Fakten. Nur was im Text steht.
Fragen so, wie ein Kunde sie formulieren würde. Antworten klar und vollständig.
Berücksichtige: Produkte, Preise, Versand, Rückgabe, Öffnungszeiten, Kontakt, Features.

Antworte als JSON: {"pairs":[{"frage":"...","antwort":"..."}]}.

Titel: ${title}

Inhalt:
${text}`;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });
    const parsed = JSON.parse(completion.choices[0].message.content);
    const raw = parsed.pairs || parsed.qa_pairs || parsed.questions || [];
    return raw
      .map(p => ({
        frage: p.frage || p.question || p.q || '',
        antwort: p.antwort || p.answer || p.a || '',
      }))
      .filter(p => p.frage && p.antwort);
  } catch (e) {
    console.error('QA extraction failed:', e.message);
    return [];
  }
}

function updateProgress(sourceId, patch) {
  if (!sourceId) return;
  const row = db.prepare('SELECT data FROM knowledge_source WHERE id = ?').get(sourceId);
  if (!row) return;
  let data = {};
  try { data = JSON.parse(row.data || '{}'); } catch {}
  Object.assign(data, patch);
  db.prepare(`UPDATE knowledge_source SET data = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(JSON.stringify(data), sourceId);
}

async function scanSingle(url, sourceId) {
  const html = await fetchPage(url);
  const { title, text } = extract(html, url);
  const qa_pairs = await extractQA(title, text);
  if (sourceId) updateProgress(sourceId, { qa_pairs, content: title, status: 'Aktiv', pages_scanned: 1, page_count: 1 });
  return {
    url, title, mode: 'single', qa_pairs,
    pages_scanned: 1, page_count: 1,
    total_pages: 1, failed_pages: 0,
    scanned_domains: [{ url, title, page_count: 1, qa_count: qa_pairs.length }],
    ai_enabled: !!openai,
  };
}

async function scanFull(startUrl, sourceId) {
  const base = new URL(startUrl);
  const visited = new Set();
  const queue = [startUrl];
  const allQA = [];
  const domains = [];

  while (queue.length && visited.size < MAX_PAGES_FULL && allQA.length < MAX_QA_TOTAL) {
    const batch = queue.splice(0, CONCURRENCY).filter(u => !visited.has(u));
    if (!batch.length) break;
    batch.forEach(u => visited.add(u));

    const results = await Promise.allSettled(batch.map(async (url) => {
      try {
        const html = await fetchPage(url);
        const { title, text, links } = extract(html, url);
        const pairs = await extractQA(title, text);
        return { url, title, pairs, links };
      } catch (e) {
        return { url, error: e.message, pairs: [], links: [] };
      }
    }));

    for (const r of results) {
      if (r.status !== 'fulfilled') continue;
      const { url, pairs, links, title } = r.value;
      allQA.push(...pairs);
      domains.push({ url, title, page_count: 1, qa_count: pairs.length });
      for (const l of links) if (!visited.has(l) && !queue.includes(l)) queue.push(l);
    }

    updateProgress(sourceId, {
      qa_pairs: allQA.slice(0, MAX_QA_TOTAL),
      scanned_domains: domains,
      pages_scanned: visited.size,
      status: 'Scannt...',
    });
  }

  const finalQA = allQA.slice(0, MAX_QA_TOTAL);
  updateProgress(sourceId, {
    qa_pairs: finalQA,
    scanned_domains: domains,
    pages_scanned: visited.size,
    status: 'Aktiv',
    last_scanned_at: new Date().toISOString(),
  });

  const failed = [...visited].length - domains.length;
  return {
    url: startUrl,
    mode: 'full',
    qa_pairs: finalQA,
    pages_scanned: visited.size,
    page_count: domains.length,
    total_pages: visited.size,
    failed_pages: Math.max(0, failed),
    scanned_domains: domains,
    ai_enabled: !!openai,
  };
}

export async function scanWebsite({ url, mode = 'single', sourceId }) {
  if (mode === 'full') return scanFull(url, sourceId);
  return scanSingle(url, sourceId);
}
