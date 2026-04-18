import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const CHUNK_SIZE = 8000;

function chunkText(text, size = CHUNK_SIZE) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) chunks.push(text.slice(i, i + size));
  return chunks;
}

async function extractChunk(chunk) {
  const prompt = `Analysiere den folgenden Dokument-Abschnitt und extrahiere alle kundenrelevanten Frage-Antwort-Paare.

REGELN:
- Formuliere natürliche Kundenfragen (wie ein Kunde sie wirklich stellt)
- Antworten vollständig, präzise, freundlich in Du-Form
- Keine Markdown-Links, keine URLs, keine Meta-Kommentare ("Laut dem Dokument...")
- Extrahiere ALLES Relevante: Produktinfos, Versand, Rückgabe, Zahlung, AGB, Kontakt, Features, Preise, Features
- Jedes Q&A-Paar muss für sich verständlich sein
- Qualität vor Quantität — nur was wirklich im Text steht

Antworte als JSON: {"pairs":[{"frage":"...","antwort":"..."}]}.

Abschnitt:
${chunk}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      });
      const parsed = JSON.parse(resp.choices[0].message.content);
      const raw = parsed.pairs || parsed.qa_pairs || [];
      return raw
        .map(p => ({ frage: p.frage || p.question || p.q || '', antwort: p.antwort || p.answer || p.a || '' }))
        .filter(p => p.frage && p.antwort);
    } catch (e) {
      console.error(`Chunk attempt ${attempt + 1} failed:`, e.message);
      if (attempt === 2) return [];
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  return [];
}

function dedupe(pairs) {
  const seen = new Map();
  for (const p of pairs) {
    const k = p.frage.toLowerCase().trim();
    if (!seen.has(k) || p.antwort.length > seen.get(k).antwort.length) seen.set(k, p);
  }
  return [...seen.values()];
}

export async function extractQAFromText(text, { source = '' } = {}) {
  if (!text || text.trim().length < 50) return [];
  if (!openai) {
    const chunks = text.split(/\n\n+/).filter(s => s.trim().length > 40).slice(0, 5);
    return chunks.map((c, i) => ({
      frage: `Was steht in Abschnitt ${i + 1}${source ? ` von ${source}` : ''}?`,
      antwort: c.trim().slice(0, 400),
    }));
  }
  const chunks = chunkText(text);
  const all = [];
  for (const chunk of chunks) {
    const pairs = await extractChunk(chunk);
    all.push(...pairs);
  }
  return dedupe(all);
}
