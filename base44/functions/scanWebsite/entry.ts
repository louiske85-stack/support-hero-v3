import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const ACCEPT_LANG = 'de-DE,de;q=0.9,en;q=0.8';
const FETCH_TIMEOUT = 25000;
const MAX_CONTENT_LEN = 20000;
const CONCURRENCY = 3;
const DELAY_MS = 400;
const HARD_CAP = 500;
const MIN_TEXT_LEN = 150;
const MAX_RETRIES = 3;
const RETRY_DELAYS = [0, 1000, 3000];
const DEGRADATION_THRESHOLD = 0.8;

/* ──── HTML helpers ──── */
function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<form[\s\S]*?<\/form>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<div[^>]*(?:class|id)\s*=\s*["'][^"']*(?:cookie|consent|gdpr|banner)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitize(text, maxLen = MAX_CONTENT_LEN) {
  let s = text
    .replace(/\0/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    .replace(/ {3,}/g, '  ')
    .trim();
  if (s.length > maxLen) s = s.substring(0, maxLen);
  return s;
}

function cleanAnswer(text) {
  if (!text) return '';
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s*\([^)]*https?:\/\/[^)]*\)/g, '')
    .replace(/https?:\/\/[^\s)]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/* ──── URL helpers ──── */
const SKIP_EXTENSIONS = new Set(['.pdf','.jpg','.jpeg','.png','.gif','.svg','.webp','.mp4','.mov','.zip','.rar','.tar','.gz','.doc','.docx','.xls','.xlsx','.css','.js','.ico','.woff','.woff2','.ttf','.eot','.xml','.json','.map','.mp3','.avi','.mkv']);
const SKIP_PATH_SEGMENTS = ['/cart','/checkout','/login','/logout','/signin','/signup','/register','/admin','/wp-admin','/account','/my-account','/search?','/feed','/rss','/tag/','/author/'];
const TRACKING_PARAMS = new Set(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid','ref','mc_cid','mc_eid','_ga','_gl']);

function normalizeUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    for (const p of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(p)) u.searchParams.delete(p);
    }
    let path = u.pathname;
    if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
    return `${u.protocol}//${u.hostname}${path}${u.search}`;
  } catch { return null; }
}

function getRootDomain(h) {
  const host = h.replace(/^www\./, '');
  const p = host.split('.');
  return p.length <= 2 ? host : p.slice(-2).join('.');
}

function isAllowedUrl(urlStr, rootDomain) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (getRootDomain(u.hostname) !== rootDomain) return false;
    const path = u.pathname.toLowerCase();
    if ([...SKIP_EXTENSIONS].some(e => path.endsWith(e))) return false;
    if (SKIP_PATH_SEGMENTS.some(seg => path.includes(seg))) return false;
    if (/\/page\/\d+/.test(path)) return false;
    return true;
  } catch { return false; }
}

function extractLinks(html, baseUrl) {
  const links = new Set();
  const regex = /<a[^>]+href\s*=\s*["']([^"'#]+)["']/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    const raw = m[1].trim();
    if (raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) continue;
    try {
      const resolved = new URL(raw, baseUrl).href;
      const normalized = normalizeUrl(resolved);
      if (normalized) links.add(normalized);
    } catch {}
  }
  return [...links];
}

/* ──── Fetch with retries ──── */
async function fetchPageWithRetry(url) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) await new Promise(r => setTimeout(r, RETRY_DELAYS[attempt]));
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
      const resp = await fetch(url, {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': ACCEPT_LANG,
          'Accept-Encoding': 'identity',
        },
        redirect: 'follow',
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) continue;
      const ct = resp.headers.get('content-type') || '';
      if (!ct.includes('text/html') && !ct.includes('xhtml')) return { html: null, reason: 'not_html' };
      const html = await resp.text();
      return { html, reason: null };
    } catch (err) {
      if (attempt === MAX_RETRIES - 1) return { html: null, reason: String(err.message || 'fetch_error').substring(0, 100) };
    }
  }
  return { html: null, reason: 'max_retries' };
}

/* ──── Sitemap discovery ──── */
async function fetchText(url, timeout = 12000) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    const resp = await fetch(url, { headers: { 'User-Agent': BROWSER_UA, 'Accept-Encoding': 'identity' }, signal: ctrl.signal });
    clearTimeout(timer);
    if (!resp.ok) return null;
    return await resp.text();
  } catch { return null; }
}

async function parseSitemapXml(xmlText, rootDomain, allUrls, depth = 0) {
  if (depth > 5 || !xmlText) return;
  const sitemapLocs = [...xmlText.matchAll(/<sitemap>\s*<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
  for (const m of sitemapLocs) {
    const subUrl = m[1].trim();
    const subXml = await fetchText(subUrl);
    if (subXml) await parseSitemapXml(subXml, rootDomain, allUrls, depth + 1);
  }
  for (const m of [...xmlText.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]) {
    const u = normalizeUrl(m[1].trim());
    if (u && isAllowedUrl(u, rootDomain)) allUrls.add(u);
  }
}

async function discoverSitemapUrls(hostname, rootDomain) {
  const allUrls = new Set();
  const sitemapPaths = ['/sitemap.xml', '/sitemap_index.xml', '/sitemap-index.xml', '/sitemap/sitemap.xml', '/sitemaps.xml'];
  let sitemapUrl = null;

  // 1. robots.txt
  const robotsTxt = await fetchText(`https://${hostname}/robots.txt`);
  if (robotsTxt) {
    const sitemapMatches = [...robotsTxt.matchAll(/^Sitemap:\s*(.+)$/gim)];
    for (const m of sitemapMatches) {
      const smUrl = m[1].trim();
      const xml = await fetchText(smUrl);
      if (xml) {
        sitemapUrl = smUrl;
        await parseSitemapXml(xml, rootDomain, allUrls);
      }
    }
  }

  // 2. Standard paths — try ALL, not just until first success
  for (const path of sitemapPaths) {
    const url = `https://${hostname}${path}`;
    const xml = await fetchText(url);
    if (xml && xml.includes('<loc>')) {
      if (!sitemapUrl) sitemapUrl = url;
      await parseSitemapXml(xml, rootDomain, allUrls);
    }
  }

  return { urls: allUrls, sitemapUrl };
}

/* ──── Full URL discovery (sitemap + link crawl in parallel) ──── */
async function discoverAllUrls(startUrl, rootDomain, maxPages) {
  const hostname = new URL(startUrl).hostname;
  const normalizedStart = normalizeUrl(startUrl);

  // Phase 1: Sitemap discovery + Link crawl run IN PARALLEL
  const sitemapPromise = discoverSitemapUrls(hostname, rootDomain);

  // Phase 2: Link crawl (breadth-first, discovers links from HTML)
  const linkCrawlUrls = new Set();
  const linkCrawlVisited = new Set();
  const linkQueue = [normalizedStart];

  const linkCrawlPromise = (async () => {
    while (linkQueue.length > 0 && linkCrawlVisited.size < maxPages) {
      const batch = [];
      while (batch.length < CONCURRENCY && linkQueue.length > 0 && (linkCrawlVisited.size + batch.length) < maxPages) {
        const next = linkQueue.shift();
        if (!next || linkCrawlVisited.has(next)) continue;
        linkCrawlVisited.add(next);
        batch.push(next);
      }
      if (batch.length === 0) break;

      const fetches = await Promise.all(batch.map(async (pageUrl) => {
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 15000);
          const resp = await fetch(pageUrl, {
            headers: { 'User-Agent': BROWSER_UA, 'Accept': 'text/html', 'Accept-Language': ACCEPT_LANG },
            redirect: 'follow', signal: ctrl.signal,
          });
          clearTimeout(timer);
          if (!resp.ok) return [];
          const ct = resp.headers.get('content-type') || '';
          if (!ct.includes('text/html')) return [];
          const html = await resp.text();
          return extractLinks(html, pageUrl);
        } catch { return []; }
      }));

      for (const links of fetches) {
        for (const link of links) {
          if (isAllowedUrl(link, rootDomain) && !linkCrawlVisited.has(link)) {
            linkCrawlUrls.add(link);
            linkQueue.push(link);
          }
        }
      }
      if (linkQueue.length > 0) await new Promise(r => setTimeout(r, 200));
    }
    return linkCrawlUrls;
  })();

  const [sitemapResult, crawledLinks] = await Promise.all([sitemapPromise, linkCrawlPromise]);

  // Combine both sources
  const allUrls = new Set();
  if (normalizedStart) allUrls.add(normalizedStart);
  for (const u of sitemapResult.urls) allUrls.add(u);
  for (const u of crawledLinks) allUrls.add(u);
  // Also add any visited during link crawl that are valid
  for (const u of linkCrawlVisited) {
    if (isAllowedUrl(u, rootDomain)) allUrls.add(u);
  }

  // Cap
  const finalUrls = [...allUrls].slice(0, maxPages);

  return {
    urls: finalUrls,
    sitemapFound: sitemapResult.urls.size > 0,
    sitemapUrl: sitemapResult.sitemapUrl,
    sitemapCount: sitemapResult.urls.size,
    linkCrawlCount: crawledLinks.size,
  };
}

/* ──── LLM Q&A extraction with retries ──── */
const QA_SCHEMA = {
  type: "object",
  properties: {
    qa_pairs: {
      type: "array",
      items: {
        type: "object",
        properties: { frage: { type: "string" }, antwort: { type: "string" } },
        required: ["frage", "antwort"]
      }
    }
  },
  required: ["qa_pairs"]
};

const EXTRACT_PROMPT = `Du bist ein Experte fuer Kundensupport-Wissensdatenbanken. Analysiere den folgenden Webseiten-Inhalt und extrahiere alle kundenrelevanten Informationen als Frage-Antwort-Paare.

REGELN:
1. Die Fragen muessen natuerliche Kundenfragen sein, wie sie wirklich gestellt werden (z.B. "Wie lange dauert der Versand?" statt "Versandzeit")
2. Die Antworten muessen vollstaendig, praezise und freundlich formuliert sein — so wie ein Mitarbeiter sie schreiben wuerde
3. KEINE Markdown-Links, KEINE URLs, KEINE Quellenverweise in den Antworten
4. KEINE Fuellwoerter oder Metakommentare ("Wie auf der Seite steht...", "Die Webseite erklaert...")
5. Wenn mehrere Informationen zusammengehoeren, kombiniere sie zu einer Antwort
6. Extrahiere ALLES was fuer Kunden relevant ist: Produktinfos, Versand, Rueckgabe, Zahlung, Garantie, Impressum, Kontakt, Oeffnungszeiten, Lieferlaender, Pflegehinweise, Materialien, Groessen, Preise
7. Formuliere die Antworten in der "Du"-Form, freundlich und hilfsbereit
8. Jede Frage-Antwort-Kombination muss fuer sich allein verstaendlich sein (keine Verweise wie "siehe oben")
9. Extrahiere mindestens alle erkennbaren Fragen aus diesem Text. Wenn der Text FAQ-Inhalte, Versand-Infos, Rueckgabe-Regelungen, Produkt-Details, Kontakt-Infos, AGB, Impressum oder andere kundenrelevante Informationen enthaelt, MUSS jede einzelne Info als Q&A-Paar erfasst werden. Ueberspringe keine relevanten Informationen.

WICHTIG: Qualitaet vor Quantitaet. Lieber 5 exzellente Q&A-Paare als 15 mittelmaessige. ABER: ueberspringe keine wichtigen Infos.

Webseiten-Inhalt:
`;

const RETRY_PROMPT_SUFFIX = `

ACHTUNG: Der Text enthaelt definitiv kundenrelevante Informationen. Analysiere ihn gruendlicher und extrahiere ALLE erkennbaren Frage-Antwort-Paare. Ueberspringe nichts.

Webseiten-Inhalt:
`;

async function extractQaWithRetry(base44, rawText, domain, pageUrl) {
  const text = sanitize(rawText, MAX_CONTENT_LEN);
  if (text.length < 50) return { pairs: [], error: null, qaCount: 0 };

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) await new Promise(r => setTimeout(r, RETRY_DELAYS[attempt]));
    try {
      const prompt = (attempt > 0 && text.length > 500)
        ? EXTRACT_PROMPT.replace('Webseiten-Inhalt:\n', RETRY_PROMPT_SUFFIX) + text
        : EXTRACT_PROMPT + text;

      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: QA_SCHEMA,
      });
      const pairs = result?.qa_pairs || result?.pairs || [];
      if (Array.isArray(pairs)) {
        const valid = pairs.filter(p => p.frage && p.antwort).map(p => ({
          frage: p.frage.trim(), antwort: cleanAnswer(p.antwort), source_domain: domain, is_active: true,
        }));
        // If content-rich page returned 0 QA, retry once with stronger prompt
        if (valid.length === 0 && text.length > 500 && attempt < MAX_RETRIES - 1) {
          continue;
        }
        return { pairs: valid, error: null, qaCount: valid.length };
      }
    } catch (err) {
      console.error(`LLM attempt ${attempt + 1} failed for ${pageUrl}:`, String(err.message || err).substring(0, 150));
      if (attempt === MAX_RETRIES - 1) {
        return {
          pairs: [],
          error: { url: pageUrl, error_type: 'llm_error', timestamp: new Date().toISOString(), detail: String(err.message || err).substring(0, 200) },
          qaCount: 0,
        };
      }
    }
  }
  return { pairs: [], error: null, qaCount: 0 };
}

/* ──── Dedup & stats ──── */
function dedup(pairs) {
  const seen = new Map();
  for (const p of pairs) {
    const k = p.frage.toLowerCase().trim();
    if (!seen.has(k) || p.antwort.length > seen.get(k).antwort.length) seen.set(k, p);
  }
  return [...seen.values()];
}

function buildDomainStats(pages, pairs, mainDomain) {
  const m = {};
  for (const p of pages) { if (!m[p.domain]) m[p.domain] = { page_count: 0, qa_count: 0 }; m[p.domain].page_count++; }
  for (const q of pairs) { if (q.source_domain && m[q.source_domain]) m[q.source_domain].qa_count++; }
  return Object.entries(m).map(([d, v]) => ({ domain: d, page_count: v.page_count, qa_count: v.qa_count, is_main: d === mainDomain }));
}

/* ──── Process a single page: fetch + extract ──── */
async function processPage(base44, pageUrl, rootDomain) {
  const domain = new URL(pageUrl).hostname;

  // Fetch with retry
  const { html, reason } = await fetchPageWithRetry(pageUrl);
  if (!html) {
    return {
      url: pageUrl, domain, text: null, pairs: [],
      status: 'fetch_failed', qaCount: 0,
      error: { url: pageUrl, error_type: 'fetch_error', timestamp: new Date().toISOString(), detail: reason || 'Could not fetch page after 3 attempts' },
    };
  }

  const text = stripHtml(html);
  if (text.length < MIN_TEXT_LEN) {
    return { url: pageUrl, domain, text, pairs: [], status: 'skipped', qaCount: 0, error: null };
  }

  // Extract with retry
  const { pairs, error, qaCount } = await extractQaWithRetry(base44, text, domain, pageUrl);
  return {
    url: pageUrl, domain, text, pairs,
    status: pairs.length > 0 ? 'success' : (error ? 'llm_failed' : 'no_qa'),
    qaCount, error,
  };
}

/* ──── Main handler ──── */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Nicht autorisiert.' }, { status: 401 });

    const body = await req.json();
    const { url, mode, sourceId, retryFailedOnly } = body;
    if (!url) return Response.json({ error: 'Bitte gib eine URL ein.' }, { status: 400 });

    let parsedUrl;
    try { parsedUrl = new URL(url); } catch {
      return Response.json({ error: 'Die eingegebene URL ist ungueltig. Bitte nutze das Format https://example.com' }, { status: 400 });
    }
    const rootDomain = getRootDomain(parsedUrl.hostname);
    const mainDomain = parsedUrl.hostname;

    // ─── RETRY FAILED ONLY ───
    if (retryFailedOnly && sourceId) {
      const existing = await base44.asServiceRole.entities.KnowledgeSource.list('-created_date', 200);
      const src = existing.find(s => s.id === sourceId);
      if (!src) return Response.json({ error: 'Quelle nicht gefunden.' }, { status: 404 });

      const failedUrls = (src.scan_errors || []).map(e => e.url).filter(Boolean);
      if (failedUrls.length === 0) return Response.json({ success: true, qa_pairs: src.qa_pairs || [], page_count: src.page_count || 0, message: 'no_failed_pages' });

      const retryPairs = [];
      const retryErrors = [];
      for (let i = 0; i < failedUrls.length; i += CONCURRENCY) {
        const batch = failedUrls.slice(i, i + CONCURRENCY);
        const results = await Promise.all(batch.map(u => processPage(base44, u, rootDomain)));
        for (const r of results) {
          retryPairs.push(...r.pairs);
          if (r.error) retryErrors.push(r.error);
        }
      }

      const mergedPairs = dedup([...(src.qa_pairs || []), ...retryPairs]);
      const remainingErrors = retryErrors;
      const scannedDomains = buildDomainStats(
        mergedPairs.map(p => ({ domain: p.source_domain })),
        mergedPairs, mainDomain
      );

      await base44.asServiceRole.entities.KnowledgeSource.update(sourceId, {
        qa_pairs: mergedPairs,
        scan_errors: remainingErrors,
        status: 'Aktiv',
        last_scanned_at: new Date().toISOString(),
        error_message: remainingErrors.length > 0
          ? `${failedUrls.length - remainingErrors.length} von ${failedUrls.length} fehlgeschlagenen Seiten konnten jetzt erfolgreich gescannt werden.`
          : '',
        scanned_domains: scannedDomains,
      });

      return Response.json({
        success: true, qa_pairs: mergedPairs, retry_recovered: retryPairs.length,
        remaining_errors: remainingErrors.length,
      });
    }

    // ─── SINGLE PAGE ───
    if (mode === 'single' || mode === 'single_page') {
      const result = await processPage(base44, url, rootDomain);
      if (result.status === 'fetch_failed') {
        return Response.json({ error: 'Die Webseite konnte nicht geladen werden. Bitte pruefe die URL oder versuche es spaeter erneut.', error_type: 'fetch_failed' }, { status: 400 });
      }
      if (result.pairs.length === 0) {
        return Response.json({ error: 'Aus dieser Seite konnten leider keine Fragen extrahiert werden.', error_type: 'no_qa' }, { status: 400 });
      }
      return Response.json({
        success: true, qa_pairs: result.pairs, page_count: 1,
        scanned_domains: [{ domain: mainDomain, page_count: 1, qa_count: result.pairs.length, is_main: true }],
        scan_errors: [], failed_pages: 0, total_pages: 1,
        crawl_stats: { sitemap_found: false, sitemap_url: null, sitemap_count: 0, link_crawl_count: 0, total_urls_discovered: 1, pages_fetched: 1, pages_extracted: 1, pages_skipped: 0, pages_failed: 0, total_qa_pairs: result.pairs.length, avg_qa_per_page: result.pairs.length },
      });
    }

    // ─── FULL CRAWL ───

    // Load previous crawl stats for anti-degradation check
    let previousQaCount = 0;
    if (sourceId) {
      try {
        const existingAll = await base44.asServiceRole.entities.KnowledgeSource.list('-created_date', 200);
        const existingSrc = existingAll.find(s => s.id === sourceId);
        if (existingSrc) previousQaCount = (existingSrc.qa_pairs || []).length;
      } catch {}
    }

    // Phase 1: Discover ALL URLs (sitemap + link crawl in parallel)
    let discovery;
    try {
      discovery = await discoverAllUrls(url, rootDomain, HARD_CAP);
    } catch (err) {
      console.error('Discovery error:', err);
      return Response.json({ error: 'Die Website konnte nicht gescannt werden. Bitte versuche es erneut.', error_type: 'crawl_failed' }, { status: 400 });
    }

    const { urls: allUrls, sitemapFound, sitemapUrl, sitemapCount, linkCrawlCount } = discovery;

    if (allUrls.length === 0) {
      return Response.json({ error: 'Die Website konnte nicht gescannt werden. Bitte versuche es erneut.', error_type: 'no_urls' }, { status: 400 });
    }

    const stats = {
      sitemap_found: sitemapFound,
      sitemap_url: sitemapUrl,
      sitemap_count: sitemapCount,
      link_crawl_count: linkCrawlCount,
      total_urls_discovered: allUrls.length,
      pages_fetched: 0,
      pages_extracted: 0,
      pages_skipped: 0,
      pages_failed: 0,
      pages_no_qa: 0,
      total_qa_pairs: 0,
      avg_qa_per_page: 0,
      previous_qa_count: previousQaCount,
    };

    // Phase 2: Process ALL discovered URLs
    const allPairs = [];
    const scanErrors = [];
    const pageResults = [];

    for (let i = 0; i < allUrls.length; i += CONCURRENCY) {
      const batch = allUrls.slice(i, i + CONCURRENCY);
      const results = await Promise.all(batch.map(u => processPage(base44, u, rootDomain)));

      for (const r of results) {
        pageResults.push(r);
        allPairs.push(...r.pairs);
        if (r.error) { scanErrors.push(r.error); }

        if (r.status === 'success') { stats.pages_fetched++; stats.pages_extracted++; }
        else if (r.status === 'skipped') { stats.pages_fetched++; stats.pages_skipped++; }
        else if (r.status === 'fetch_failed') { stats.pages_failed++; }
        else if (r.status === 'llm_failed') { stats.pages_fetched++; stats.pages_failed++; }
        else if (r.status === 'no_qa') { stats.pages_fetched++; stats.pages_no_qa++; }
      }

      // Progress update every batch
      if (sourceId) {
        try {
          const dedupSoFar = dedup(allPairs);
          stats.total_qa_pairs = dedupSoFar.length;
          stats.avg_qa_per_page = stats.pages_extracted > 0 ? Math.round(dedupSoFar.length / stats.pages_extracted * 10) / 10 : 0;
          const processedPages = pageResults.filter(r => r.domain);
          await base44.asServiceRole.entities.KnowledgeSource.update(sourceId, {
            page_count: processedPages.length,
            scanned_domains: buildDomainStats(processedPages, dedupSoFar, mainDomain),
            qa_pairs: dedupSoFar,
            crawl_stats: stats,
          });
        } catch {}
      }

      if (i + CONCURRENCY < allUrls.length) await new Promise(r => setTimeout(r, DELAY_MS));
    }

    let finalPairs = dedup(allPairs);
    stats.total_qa_pairs = finalPairs.length;
    stats.avg_qa_per_page = stats.pages_extracted > 0 ? Math.round(finalPairs.length / stats.pages_extracted * 10) / 10 : 0;

    // Anti-degradation: if new crawl has significantly fewer QA than previous, re-crawl failed pages
    if (previousQaCount > 0 && finalPairs.length < previousQaCount * DEGRADATION_THRESHOLD && scanErrors.length > 0) {
      console.log(`Anti-degradation: ${finalPairs.length} < ${Math.floor(previousQaCount * DEGRADATION_THRESHOLD)} (80% of ${previousQaCount}). Re-crawling ${scanErrors.length} failed pages...`);
      const retryUrls = scanErrors.map(e => e.url).filter(Boolean);
      const retryErrors = [];
      for (let i = 0; i < retryUrls.length; i += CONCURRENCY) {
        const batch = retryUrls.slice(i, i + CONCURRENCY);
        const results = await Promise.all(batch.map(u => processPage(base44, u, rootDomain)));
        for (const r of results) {
          allPairs.push(...r.pairs);
          if (r.error) retryErrors.push(r.error);
          else if (r.pairs.length > 0) stats.pages_extracted++;
        }
      }
      finalPairs = dedup(allPairs);
      stats.total_qa_pairs = finalPairs.length;
      // Replace scan_errors with only the ones that still failed
      scanErrors.length = 0;
      scanErrors.push(...retryErrors);
    }

    const scannedDomains = buildDomainStats(pageResults.filter(r => r.domain), finalPairs, mainDomain);
    const failedCount = stats.pages_failed;

    if (finalPairs.length === 0) {
      return Response.json({
        error: 'Die Website konnte nicht gescannt werden. Bitte versuche es erneut.',
        error_type: 'no_qa', scan_errors: scanErrors, crawl_stats: stats,
      }, { status: 400 });
    }

    return Response.json({
      success: true,
      qa_pairs: finalPairs,
      page_count: pageResults.filter(r => r.status !== 'fetch_failed').length,
      scanned_domains: scannedDomains,
      scan_errors: scanErrors,
      failed_pages: failedCount,
      total_pages: allUrls.length,
      crawl_stats: stats,
      previous_qa_count: previousQaCount,
    });

  } catch (error) {
    console.error('scanWebsite top-level error:', error);
    return Response.json({ error: 'Die Website konnte nicht gescannt werden. Bitte versuche es erneut.', error_type: 'unknown' }, { status: 500 });
  }
});