import React, { useState } from 'react';
import { Check, Pencil, Trash2, Lightbulb } from 'lucide-react';

const card = { background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', padding: 20 };

function DisabledBtn({ children, variant }) {
  const [showTip, setShowTip] = useState(false);
  const base = { display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: variant === 'primary' ? 8 : 6, padding: variant === 'primary' ? '8px 16px' : '6px 12px', fontSize: 13, fontWeight: 500, cursor: 'default', opacity: 0.45, position: 'relative' };
  const styles = variant === 'primary'
    ? { ...base, background: '#645CFF', border: 'none', color: '#FFF' }
    : variant === 'danger'
      ? { ...base, background: 'transparent', border: '1px solid #E2E8F0', color: '#EF4444' }
      : { ...base, background: 'transparent', border: '1px solid #E2E8F0', color: '#64748B' };

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }} onMouseEnter={() => setShowTip(true)} onMouseLeave={() => setShowTip(false)}>
      <button disabled style={styles}>{children}</button>
      {showTip && (
        <div style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 6, background: '#1E293B', color: '#FFF', fontSize: 12, padding: '5px 10px', borderRadius: 6, whiteSpace: 'nowrap', zIndex: 10, pointerEvents: 'none' }}>
          Das ist nur ein Beispiel
        </div>
      )}
    </div>
  );
}

export default function DemoSuggestionCard() {
  return (
    <div style={card}>
      <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 600, color: '#64748B', background: '#F1F5F9', padding: '3px 10px', borderRadius: 99, marginBottom: 14 }}>
        Beispiel-Vorschlag
      </span>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F0EFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
          <Lightbulb size={16} color="#645CFF" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>„Wie lange dauert der Versand?"</div>
        </div>
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 16 }}>
        Vorgeschlagene Antwort
      </div>
      <div style={{ background: '#F8FAFC', borderRadius: 8, padding: 16, marginTop: 8 }}>
        <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
          Der Versand dauert in der Regel 2–4 Werktage innerhalb Deutschlands. Bei Lieferungen ins Ausland kann es 5–10 Werktage dauern. Du erhältst nach Versand eine Tracking-Nummer per E-Mail.
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 10 }}>
        Quelle: 3 E-Mails im Posteingang ohne passende Antwort
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
        <DisabledBtn variant="ghost"><Pencil size={13} /> Bearbeiten</DisabledBtn>
        <DisabledBtn variant="danger"><Trash2 size={13} /> Verwerfen</DisabledBtn>
        <DisabledBtn variant="primary"><Check size={14} strokeWidth={2.5} /> Übernehmen</DisabledBtn>
      </div>
    </div>
  );
}