import React, { useEffect, useState } from 'react';
import TestChatPanel from './TestChatPanel';
import TestInspectorPanel from './TestInspectorPanel';
import api from '@/api/apiClient';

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
    const res = await api.integrations.Core.InvokeLLM({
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
      sourceId: match.source?.id,
      sourceData: match.source,
      qaIndex: Number(String(match.id || '').split('-')[1] || 0),
      qaQuestion: match.frage,
      snippet: (match.antwort || '').slice(0, 200) + ((match.antwort || '').length > 200 ? '…' : ''),
    }],
    functions: [],
  };
}

const DEMO_QA_PAIRS = [
  {
    frage: 'Wie kann ich eine Retoure anmelden?',
    antwort: 'Du kannst deine Retoure direkt über unser Retourenportal anmelden. Dort gibst du einfach deine Bestellnummer und E-Mail ein, wählst die Artikel aus und bekommst sofort ein vorausgefülltes Rücksendeetikett per E-Mail. Das Retourenfenster beträgt standardmäßig 14 Tage ab Zustelldatum.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'Wo ist mein Paket? Tracking zeigt keine Updates.',
    antwort: 'Keine Sorge — bei ausbleibenden Tracking-Updates kann es sich um eine Verzögerung beim Versanddienstleister handeln. Wenn sich 5 Werktage nach Versandbestätigung nichts tut, prüfen wir den Status direkt beim Carrier und melden uns mit einer Lösung: entweder Neuversand oder volle Rückerstattung.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'Wann bekomme ich meine Rückerstattung?',
    antwort: 'Sobald deine Retoure bei uns eingegangen ist, prüfen wir sie innerhalb von 1–3 Werktagen. Die Rückerstattung erfolgt anschließend auf dein ursprüngliches Zahlungsmittel. Je nach Bank/PayPal dauert die Gutschrift dann weitere 2–5 Werktage. Insgesamt also meist innerhalb von 7 Werktagen nach Retoureneingang.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'Kann ich einen Artikel umtauschen?',
    antwort: 'Ja, ein Umtausch ist direkt über unser Retourenportal möglich. Dort wählst du im Retourenvorgang statt „Geld zurück" die Option „Umtausch" und kannst eine andere Größe, Farbe oder Variante auswählen. Die neue Bestellung wird versendet, sobald deine Rücksendung bei uns eintrifft — Preisdifferenzen werden im Checkout verrechnet.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'In meiner Bestellung fehlen Artikel.',
    antwort: 'Das tut uns leid! Schick uns bitte ein Foto vom Paketinhalt und vom Versandkarton (innen) über das Kontaktformular oder direkt als Antwort auf deine Versandbestätigung. Wir prüfen das sofort mit dem Lager ab und versenden fehlende Artikel kostenlos nach oder erstatten den Betrag — je nachdem was du bevorzugst.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'Ich habe den falschen Artikel bekommen.',
    antwort: 'Das ärgert uns sehr. Bitte sende uns ein Foto des erhaltenen Artikels mit der Bestellnummer. Wir organisieren dann eine kostenlose Abholung der falschen Ware und versenden den richtigen Artikel sofort — oder erstatten dir den Kaufpreis in voller Höhe, falls der richtige Artikel nicht mehr verfügbar ist.',
    source_domain: 'Demo',
    is_active: true,
  },
  {
    frage: 'Wie lang ist das Retourenfenster?',
    antwort: 'Du hast 14 Tage Zeit, deine Retoure anzumelden — gerechnet ab dem Zustelldatum deiner Bestellung. Für defekte Artikel gilt die gesetzliche Gewährleistung von 2 Jahren. Anmeldung erfolgt bequem über unser Retourenportal, dort siehst du auch genau bis wann du für jede Bestellung Zeit hast.',
    source_domain: 'Demo',
    is_active: true,
  },
];

const HISTORY_KEY = 'ai_agent_test_history';

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {}
}

function makeTestTitle(messages) {
  const firstUser = messages.find(m => m.role === 'user');
  const raw = firstUser?.text || 'Leerer Test';
  return raw.length > 60 ? raw.slice(0, 57) + '…' : raw;
}

export default function TestTabNew() {
  const [messages, setMessages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [typing, setTyping] = useState(false);
  const [sources, setSources] = useState([]);
  const [sourcesLoaded, setSourcesLoaded] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [history, setHistory] = useState(() => loadHistory());
  const [currentTestId, setCurrentTestId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.entities.KnowledgeSource.list('-created_date', 200);
        setSources(Array.isArray(data) ? data : []);
      } catch (e) {
        setSources([]);
      } finally {
        setSourcesLoaded(true);
      }
    })();
  }, []);

  // Auto-Save: bei jeder Änderung an messages die aktuelle Test-Session in localStorage updaten
  useEffect(() => {
    if (messages.length === 0) return;
    setHistory(prev => {
      const now = new Date().toISOString();
      const existingIdx = currentTestId ? prev.findIndex(t => t.id === currentTestId) : -1;
      let next;
      if (existingIdx >= 0) {
        next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          updatedAt: now,
          title: makeTestTitle(messages),
          messages,
        };
      } else {
        const id = `test-${Date.now()}`;
        setCurrentTestId(id);
        next = [
          { id, createdAt: now, updatedAt: now, title: makeTestTitle(messages), messages },
          ...prev,
        ];
      }
      // Nach updatedAt sortieren, damit die neueste Session oben ist
      next.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      saveHistory(next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const handleLoadTest = (id) => {
    const test = history.find(t => t.id === id);
    if (!test) return;
    const msgs = test.messages || [];
    setMessages(msgs);
    setCurrentTestId(id);
    // Letzte Agent-Antwort automatisch auswählen, damit der Inspector-Panel
    // (Antwort-Details) direkt wieder etwas zeigt und nicht im Empty-State hängt.
    const lastAgent = [...msgs].reverse().find(m => m.role === 'assistant');
    setSelectedId(lastAgent?.id || null);
  };

  const handleDeleteTest = (id) => {
    setHistory(prev => {
      const next = prev.filter(t => t.id !== id);
      saveHistory(next);
      return next;
    });
    if (currentTestId === id) {
      setCurrentTestId(null);
      setMessages([]);
      setSelectedId(null);
    }
  };

  const handleSeedDemo = async () => {
    if (seeding) return;
    setSeeding(true);

    // Client-Fallback, der auch ohne Backend sofort funktioniert:
    // Wir legen eine lokale Quelle direkt in den State und nutzen sie
    // für Tests. Zusätzlich versuchen wir den Backend-Sync im Hintergrund,
    // damit die Quelle persistiert wird, wenn ein Backend verfügbar ist.
    const localSource = {
      id: `local-demo-${Date.now()}`,
      type: 'qna',
      name: 'Demo-Wissen · Standardfragen',
      status: 'Aktiv',
      qa_pairs: DEMO_QA_PAIRS,
      created_date: new Date().toISOString(),
      _local: true,
    };
    setSources(prev => {
      // Bestehendes Demo-Set ersetzen, sonst neu anhängen.
      const withoutDemo = prev.filter(s => s.name !== 'Demo-Wissen · Standardfragen');
      return [localSource, ...withoutDemo];
    });

    // Backend-Sync best-effort
    try {
      const existing = await api.entities.KnowledgeSource.filter(
        { type: 'qna', name: 'Demo-Wissen · Standardfragen' },
        '-created_date',
        1,
      );
      let created;
      if (existing.length > 0) {
        created = await api.entities.KnowledgeSource.update(existing[0].id, {
          qa_pairs: DEMO_QA_PAIRS,
          status: 'Aktiv',
        });
      } else {
        created = await api.entities.KnowledgeSource.create({
          type: 'qna',
          name: 'Demo-Wissen · Standardfragen',
          status: 'Aktiv',
          qa_pairs: DEMO_QA_PAIRS,
        });
      }
      const fresh = await api.entities.KnowledgeSource.list('-created_date', 200);
      if (Array.isArray(fresh) && fresh.length > 0) {
        setSources(fresh);
      } else if (created) {
        setSources(prev => {
          const withoutLocal = prev.filter(s => !s._local);
          return [created, ...withoutLocal];
        });
      }
    } catch (e) {
      // Backend nicht erreichbar — local source bleibt in State, Tests laufen weiter.
      console.warn('[TestTab] Backend-Seed übersprungen, local-only Demo aktiv:', e?.message || e);
    } finally {
      setSeeding(false);
    }
  };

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
    // Alte Session bleibt in der Historie — nur aktuelle leeren und neue Session beim nächsten Send starten.
    setMessages([]);
    setSelectedId(null);
    setCurrentTestId(null);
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
        onSeedDemo={handleSeedDemo}
        seeding={seeding}
        history={history}
        currentTestId={currentTestId}
        onLoadTest={handleLoadTest}
        onDeleteTest={handleDeleteTest}
      />
      <TestInspectorPanel
        selected={selected}
        hasKnowledge={hasKnowledge}
        knowledgeLoaded={sourcesLoaded}
      />
    </div>
  );
}
