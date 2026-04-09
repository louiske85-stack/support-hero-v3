import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Check, RefreshCw } from 'lucide-react';

function Section({ label, children, noBorder }) {
  return (
    <div style={{ padding: '12px 16px', borderBottom: noBorder ? 'none' : '1px solid #F8FAFC' }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#94A3B8', marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}

function buildSummary(conversation) {
  if (!conversation?.messages?.length) {
    return { problem: 'Keine Informationen verfügbar.', expects: 'Nicht erkennbar.', done: [], action: 'Weitere Informationen sammeln.' };
  }

  const subject = conversation.subject || '';
  const customerMsg = conversation.messages.find(m => m.sender === 'customer');
  const aiMsg = conversation.messages.find(m => m.sender === 'ai' || m.isAI);
  const agentMsg = conversation.messages.find(m => m.sender === 'agent');
  const text = customerMsg?.text || '';

  let problem = subject;
  if (text.length > 0) {
    const orderMatch = text.match(/#\d+/);
    const order = orderMatch ? ` Bestellung ${orderMatch[0]}.` : '';
    if (subject.toLowerCase().includes('falsch')) {
      problem = `Falsche Lieferung: ${text.slice(0, 80).replace(/\.$/, '')}.${order}`.trim();
    } else if (subject.toLowerCase().includes('rück') || subject.toLowerCase().includes('retour')) {
      problem = `Rückerstattung ausstehend: ${text.slice(0, 80).replace(/\.$/, '')}.${order}`.trim();
    } else if (subject.toLowerCase().includes('lieferung') || subject.toLowerCase().includes('tracking')) {
      problem = `Lieferverzögerung: ${text.slice(0, 80).replace(/\.$/, '')}.${order}`.trim();
    } else {
      problem = `${subject}: ${text.slice(0, 70).replace(/\.$/, '')}…`;
    }
  }
  if (problem.length > 140) problem = problem.slice(0, 137) + '…';

  const expects = aiMsg
    ? 'Bestätigung der Lösung und schnelle Zustellung'
    : 'Schnelle Antwort und Lösung des Anliegens';

  const done = [];
  if (aiMsg) done.push('KI-Antwort generiert und gesendet');
  if (agentMsg) done.push('Agent hat geantwortet');
  if (done.length === 0) done.push('Ticket erstellt und kategorisiert');

  const action = aiMsg
    ? 'Antwort prüfen und ggf. Follow-up senden'
    : agentMsg
      ? 'Auf Kundenantwort warten oder nachfassen'
      : 'Anliegen prüfen und Antwort verfassen';

  return { problem, expects, done, action };
}

export default function AISummaryDropdown({ conversation, anchorRef, onClose }) {
  const menuRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [regen, setRegen] = useState(false);
  const [hovFooter, setHovFooter] = useState(false);

  const updatePos = useCallback(() => {
    if (!anchorRef?.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: Math.max(8, r.left - 140) });
  }, [anchorRef]);

  useEffect(() => { updatePos(); }, [updatePos]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose, anchorRef]);

  const summary = buildSummary(conversation);

  const handleRegen = () => {
    setRegen(true);
    setTimeout(() => setRegen(false), 1200);
  };

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed', zIndex: 9999,
        top: pos.top, left: pos.left,
        width: 360, background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 8,
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Zusammenfassung</span>
        <span style={{ fontSize: 11, color: '#CBD5E1' }}>vor 2 Min</span>
      </div>

      <Section label="Kernproblem">
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: '#334155' }}>{summary.problem}</p>
      </Section>

      <Section label="Kunde erwartet">
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: '#334155' }}>{summary.expects}</p>
      </Section>

      <Section label="Bereits erledigt">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {summary.done.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, lineHeight: 1.5, color: '#334155' }}>
              <Check size={11} color="#94A3B8" strokeWidth={2.5} style={{ flexShrink: 0 }} />
              {item}
            </div>
          ))}
        </div>
      </Section>

      <Section label="Nächster Schritt" noBorder>
        <div style={{
          background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6,
          padding: '8px 12px', fontSize: 13, lineHeight: 1.5, color: '#334155',
        }}>
          {summary.action}
        </div>
      </Section>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #F1F5F9', padding: '10px 16px', display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handleRegen}
          onMouseEnter={() => setHovFooter(true)}
          onMouseLeave={() => setHovFooter(false)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 11, fontWeight: 500,
            color: hovFooter ? '#334155' : '#94A3B8',
            display: 'inline-flex', alignItems: 'center', gap: 4,
            opacity: regen ? 0.5 : 1,
            transition: 'color 100ms',
          }}
        >
          <RefreshCw size={10} strokeWidth={2} style={{ animation: regen ? 'spin 0.8s linear infinite' : 'none' }} />
          Neu generieren
        </button>
      </div>
    </div>
  );
}