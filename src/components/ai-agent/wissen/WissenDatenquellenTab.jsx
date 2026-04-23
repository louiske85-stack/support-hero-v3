import React, { useState, useEffect } from 'react';
import DatenquellenTable from './DatenquellenTable';
import DatenquellenDetailView from './DatenquellenDetailView';
import api from '@/api/apiClient';

const HANDOFF_KEY = 'ai_agent_open_source';

function consumeHandoff(expectedId) {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    sessionStorage.removeItem(HANDOFF_KEY);
    if (!parsed || !parsed.source) return null;
    if (expectedId && parsed.id !== expectedId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function WissenDatenquellenTab({ onAdd, refreshKey, initialSourceId, initialQaIndex }) {
  // Sofort-Übergabe aus sessionStorage (vom Test-Tab) — umgeht den Backend-Fetch.
  const handoff = initialSourceId ? consumeHandoff(initialSourceId) : null;
  const [selected, setSelected] = useState(handoff?.source || null);
  const [highlightQaIndex, setHighlightQaIndex] = useState(
    handoff && Number.isInteger(handoff.qaIndex)
      ? handoff.qaIndex
      : Number.isFinite(initialQaIndex) ? initialQaIndex : null
  );

  // Fallback: Wenn keine Handoff-Daten vorhanden sind, versuchen wir's per API-Fetch.
  useEffect(() => {
    if (!initialSourceId || selected) return;
    let cancelled = false;
    (async () => {
      try {
        const all = await api.entities.KnowledgeSource.list('-created_date', 200);
        if (cancelled) return;
        const found = Array.isArray(all) ? all.find(s => s.id === initialSourceId) : null;
        if (found) setSelected(found);
      } catch (e) {
        console.warn('[WissenDatenquellenTab] Quelle konnte nicht geladen werden:', e?.message || e);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSourceId]);

  if (selected) {
    return (
      <DatenquellenDetailView
        source={selected}
        onBack={() => { setSelected(null); setHighlightQaIndex(null); }}
        highlightQaIndex={highlightQaIndex}
        onHighlightConsumed={() => setHighlightQaIndex(null)}
      />
    );
  }

  return <DatenquellenTable onSelect={setSelected} onAdd={onAdd} refreshKey={refreshKey} />;
}
