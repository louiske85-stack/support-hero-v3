import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/api/apiClient';
import { apiTry } from '@/api/apiTry';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

function GhostBtn({ children, onClick, disabled }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
        fontSize: 13, fontWeight: 500, color: disabled ? '#CBD5E1' : '#64748B',
        background: disabled ? '#F8FAFC' : (h ? '#F8FAFC' : '#FFF'),
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

function PrimaryBtn({ children, onClick, disabled }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: 'none', borderRadius: 8, padding: '8px 16px',
        fontSize: 13, fontWeight: 500, color: '#FFF',
        background: disabled ? '#CBD5E1' : (h ? '#5B54E6' : '#645CFF'),
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

function formatWhen(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const h = Math.floor(diffMs / 3600000);
  if (h < 1) return 'Gerade eben';
  if (h < 24) return `vor ${h} Std.`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'Gestern';
  if (days < 7) return `vor ${days} Tagen`;
  return d.toLocaleDateString('de-DE');
}

export default function WissenVorschlaege() {
  const [suggestions, setSuggestions] = useState(null);  // null=loading, []=empty

  const load = async () => {
    const list = await apiTry(
      () => api.entities.KnowledgeSuggestion.filter({ status: 'open' }, '-created_date', 50),
      { silent: true, fallback: [], context: 'Vorschläge' }
    );
    setSuggestions(Array.isArray(list.data) ? list.data : []);
  };

  useEffect(() => { load(); }, []);

  const accept = async (s) => {
    const { error } = await apiTry(
      () => api.entities.KnowledgeSuggestion.update(s.id, { status: 'accepted' }),
      { context: 'Vorschlag übernehmen' }
    );
    if (!error) {
      toast.success('Übernommen');
      await load();
    }
  };
  const discard = async (s) => {
    const { error } = await apiTry(
      () => api.entities.KnowledgeSuggestion.update(s.id, { status: 'discarded' }),
      { context: 'Vorschlag verwerfen' }
    );
    if (!error) {
      toast.message('Verworfen');
      await load();
    }
  };

  if (suggestions === null) {
    return (
      <div style={{ ...card, padding: 32, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
        Wird geladen …
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div style={{ ...card, padding: 40, textAlign: 'center' }}>
        <Sparkles size={28} color="#CBD5E1" style={{ margin: '0 auto 12px' }} />
        <div style={{ fontSize: 15, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
          Keine offenen Vorschläge
        </div>
        <div style={{ fontSize: 13, color: '#94A3B8', maxWidth: 420, margin: '0 auto', lineHeight: 1.5 }}>
          Sobald der Agent häufige Fragen erkennt, die deine Wissensdatenbank noch nicht abdeckt,
          erscheinen sie hier als Vorschläge.
        </div>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 16px' }}>
        Beantworte vorgeschlagene Fragen, um dem Agent zu helfen, ähnliche Anfragen in Zukunft zu lösen.
      </p>

      <div style={{ ...card, background: '#F8FAFC', padding: '14px 18px', marginBottom: 20 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>
          {suggestions.length} {suggestions.length === 1 ? 'Vorschlag wartet' : 'Vorschläge warten'} auf Überprüfung
        </span>
      </div>

      {suggestions.map((s) => (
        <div key={s.id} style={{ ...card, padding: 24, marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>„{s.question}"</div>
          <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>
            Häufigkeit: {s.frequency ?? 1}× • Letztes Auftreten: {formatWhen(s.last_seen_at || s.updated_date || s.created_date)}
          </div>

          {s.suggested_answer && (
            <>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 16 }}>
                Vorgeschlagene Antwort:
              </div>
              <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.5, marginTop: 8, background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
                {s.suggested_answer}
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <GhostBtn onClick={() => discard(s)}>Verwerfen</GhostBtn>
            <GhostBtn onClick={() => accept(s)}>Bearbeiten</GhostBtn>
            <PrimaryBtn onClick={() => accept(s)}>Übernehmen ✓</PrimaryBtn>
          </div>
        </div>
      ))}
    </div>
  );
}
