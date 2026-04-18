import React, { useEffect, useState } from 'react';
import TestChatPanel from './TestChatPanel';
import TestInspectorPanel from './TestInspectorPanel';
import { base44 } from '@/api/base44Client';

let idCounter = 1;
const nextId = () => `m-${idCounter++}`;
const now = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// Flatten all Q&A pairs across sources into a single indexed list.
function flattenQAs(sources) {
  const list = [];
  sources.forEach((src, si) => {
    (src.qa_pairs || []).forEach((qa, qi) => {
      if (qa.is_active === false) return;
      if (!qa.frage || !qa.antwort) return;
      list.push({
        id: `${si}-${qi}`,
        frage: qa.frage.trim(),
        antwort: qa.antwort.trim(),
        source: src,
      });
    });
  });
  return list;
}

async function semanticMatch(userMessage, qaList) {
  // Ask the LLM to pick the best-matching Q&A (or none) — semantic, not token-based.
  const catalog = qaList.map(q => `[${q.id}] ${q.frage}`).join('\n');

  const prompt = `Du bist ein Routing-Agent für einen Kundensupport. Wähle aus dem Wissenskatalog die Frage aus, die der Kundennachricht am besten entspricht. Wenn KEINE Frage wirklich passt, gib "none" zurück.

Wichtige Regeln:
- Es muss THEMATISCH wirklich passen. Bei Versand/Tracking darfst du keine Rückgabe-Frage wählen. Bei Rückgabe keine Versand-Frage.
- Lieber "none" ausgeben als falsch zuordnen.
- Gib zusätzlich eine Confidence 0–100 zurück (wie sicher die Zuordnung ist).

Kundennachricht:
"""${userMessage}"""

Wissenskatalog (ID + Frage):
${catalog}

Antwort im JSON-Format:
{
  "best_id": "<id aus Katalog oder 'none'>",
  "confidence": <0-100>,
  "reason": "<kurz, warum>"
}`;

  try {
    const res = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          best_id: { type: 'string' },
          confidence: { type: 'number' },
          reason: { type: 'string' },
        },
        required: ['best_id', 'confidence'],
      },
    });
    return res?.output || res || null;
  } catch (e) {
    console.warn('InvokeLLM failed, fallback to token match', e);
    return null;
  }
}

// Token fallback if LLM is unavailable
const STOPWORDS = new Set(['der','die','das','ein','eine','und','oder','ist','war','habe','hat','ich','du','sie','mein','meine','kein','keine','wie','wo','was','noch','auch','nicht','aber','für','mit','von','bei','an','in','auf','zu','ab','am','um','seit','drei','zeigt']);
function tokenize(t) {
  return (t || '').toLowerCase().replace(/[^\wäöüß\s-]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOPWORDS.has(w));
}
function fallbackMatch(query, qaList) {
  const tokens = tokenize(query);
  if (!tokens.length) return null;
  let best = null;
  qaList.forEach(q => {
    const text = `${q.frage} ${q.antwort}`.toLowerCase();
    let score = 0;
    tokens.forEach(t => { if (text.includes(t)) score++; });
    if (score >= 2 && (!best || score > best.score)) best = { ...q, score };
  });
  return best;
}

async function buildResponse({ text, sources }) {
  if (!sources.length) {
    return {
      text: null,
      status: 'escalated',
      statusHint: 'Agent hat keine Wissensdatenbank — füge zuerst Quellen in "Wissen" hinzu.',
      noKnowledge: true,
      confidence: 0,
      model: 'gpt-4o-mini',
      steps: [
        { done: true, label: 'Nachricht empfangen' },
        { done: true, label: 'Wissensdatenbank durchsucht', meta: 'Keine Quellen vorhanden' },
        { done: true, label: 'Antwort nicht möglich', meta: 'Fehlendes Wissen → Eskalation' },
      ],
      sources: [],
      functions: [],
    };
  }

  const qaList = flattenQAs(sources);

  const noMatchResp = {
    text: 'Dazu habe ich in meiner Wissensdatenbank keinen passenden Eintrag gefunden. Ich leite die Nachricht an ein Teammitglied weiter.',
    status: 'escalated',
    statusHint: 'Keine passenden Einträge in der Wissensdatenbank — an Team übergeben.',
    confidence: 15,
    model: 'gpt-4o-mini',
    steps: [
      { done: true, label: 'Nachricht empfangen' },
      { done: true, label: 'Wissensdatenbank semantisch durchsucht', meta: `${qaList.length} Einträge geprüft` },
      { done: true, label: 'Kein passender Treffer' },
      { done: true, label: 'An Team übergeben' },
    ],
    sources: [],
    functions: [],
  };

  if (!qaList.length) return noMatchResp;

  const llm = await semanticMatch(text, qaList);
  let match = null;
  let confidence = 0;
  let reason = '';

  if (llm && llm.best_id && llm.best_id !== 'none') {
    match = qaList.find(q => q.id === llm.best_id);
    confidence = Number(llm.confidence) || 0;
    reason = llm.reason || '';
  }

  // If LLM failed, fallback to token match
  if (!match && !llm) {
    const fb = fallbackMatch(text, qaList);
    if (fb) { match = fb; confidence = 55; reason = 'Fallback-Keyword-Match'; }
  }

  if (!match || confidence < 40) return noMatchResp;

  const status = confidence >= 85 ? 'auto_send' : confidence >= 65 ? 'draft' : 'escalated';
  const statusHint = status === 'auto_send'
    ? 'Sehr hohe thematische Übereinstimmung — Agent sendet automatisch.'
    : status === 'draft'
    ? 'Thematisch passend — Entwurf wartet auf Team-Freigabe.'
    : 'Unsicher — Eskalation ans Team.';

  return {
    text: match.antwort,
    status,
    statusHint,
    confidence: Math.round(confidence),
    model: 'gpt-4o-mini',
    steps: [
      { done: true, label: 'Nachricht empfangen' },
      { done: true, label: 'Wissensdatenbank semantisch durchsucht', meta: `${qaList.length} Einträge geprüft` },
      { done: true, label: 'Beste Antwort gewählt', meta: match.source?.name || 'Wissensquelle' },
      { done: true, label: 'Antwort generiert', meta: reason ? reason.slice(0, 80) : undefined },
    ],
    sources: [{
      title: match.frage,
      source: match.source?.name || match.source?.type || 'Quelle',
      snippet: (match.antwort || '').slice(0, 200) + ((match.antwort || '').length > 200 ? '…' : ''),
    }],
    functions: [],
  };
}

export default function TestTabNew() {
  const [messages, setMessages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [typing, setTyping] = useState(false);
  const [sources, setSources] = useState([]);
  const [sourcesLoaded, setSourcesLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.KnowledgeSource.list('-created_date', 200);
        setSources(Array.isArray(data) ? data : []);
      } catch (e) {
        setSources([]);
      } finally {
        setSourcesLoaded(true);
      }
    })();
  }, []);

  const selected = messages.find(m => m.id === selectedId);

  const handleSend = async (text) => {
    const userMsg = { id: nextId(), role: 'user', text, time: now() };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    const start = Date.now();
    const resp = await buildResponse({ text, sources });
    const responseMs = Date.now() - start;

    const aiMsg = {
      id: nextId(),
      role: 'assistant',
      text: resp.text || 'Ich kann diese Frage aktuell nicht beantworten, da in deiner Wissensdatenbank noch keine Inhalte vorhanden sind.',
      time: now(),
      responseMs,
      status: resp.status,
      statusHint: resp.statusHint,
      confidence: resp.confidence,
      model: resp.model,
      steps: resp.steps,
      sources: resp.sources,
      functions: resp.functions,
      noKnowledge: resp.noKnowledge,
    };
    setMessages(prev => [...prev, aiMsg]);
    setSelectedId(aiMsg.id);
    setTyping(false);
  };

  const handleReset = () => {
    setMessages([]);
    setSelectedId(null);
  };

  const hasKnowledge = sourcesLoaded && sources.length > 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, height: 'calc(100vh - 140px)', minHeight: 600 }}>
      <TestChatPanel
        messages={messages}
        typing={typing}
        onSend={handleSend}
        onReset={handleReset}
        onSelectMessage={setSelectedId}
        selectedId={selectedId}
        knowledgeCount={sources.length}
        knowledgeLoaded={sourcesLoaded}
      />
      <TestInspectorPanel
        selected={selected}
        hasKnowledge={hasKnowledge}
        knowledgeLoaded={sourcesLoaded}
      />
    </div>
  );
}
