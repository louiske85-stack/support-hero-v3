import React, { useState } from 'react';

const card = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

const suggestions = [
  {
    question: 'Kann ich meine Bestellung nachträglich ändern?',
    freq: 8, lastSeen: 'Gestern',
    answer: 'Ja, Bestellungen können innerhalb von 30 Minuten nach Aufgabe geändert werden. Gehe dafür in deinen Bestellverlauf und klicke auf \'Bestellung bearbeiten\'.',
  },
  {
    question: 'Liefert ihr auch in die Schweiz?',
    freq: 5, lastSeen: 'Heute',
    answer: 'Ja, wir liefern in die Schweiz. Der Versand dauert 3–5 Werktage und es fällt ein Aufschlag von 4,90 € an.',
  },
  {
    question: 'Wie kann ich mein Passwort zurücksetzen?',
    freq: 3, lastSeen: '05.04.',
    answer: 'Klicke auf der Login-Seite auf \'Passwort vergessen\'. Du erhältst eine E-Mail mit einem Link zum Zurücksetzen.',
  },
];

function GhostBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
        fontSize: 12, fontWeight: 500, color: '#64748B',
        background: h ? '#F8FAFC' : '#FFF', cursor: 'pointer', transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

function PrimaryBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: 'none', borderRadius: 6, padding: '6px 16px',
        fontSize: 12, fontWeight: 500, color: '#FFF',
        background: h ? '#5B54E6' : '#645CFF', cursor: 'pointer', transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

export default function WissenVorschlaegeSection() {
  return (
    <div style={{ marginTop: 32, marginBottom: 40 }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#1E293B' }}>Offene Vorschläge</span>
        <span style={{
          width: 20, height: 20, borderRadius: '50%', background: '#645CFF',
          color: '#FFF', fontSize: 11, fontWeight: 600,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>3</span>
      </div>
      <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 16px', lineHeight: 1.5 }}>
        Dein Agent hat Fragen gefunden, die er nicht beantworten konnte. Prüfe die vorgeschlagenen Antworten und übernimm sie ins Wissen.
      </p>

      {/* Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {suggestions.map((s, i) => (
          <div key={i} style={{ ...card, padding: '18px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>„{s.question}"</div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 3 }}>
              {s.freq}× gefragt • Zuletzt: {s.lastSeen}
            </div>

            <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 14 }}>
              KI-Antwort:
            </div>
            <div style={{
              fontSize: 13, color: '#334155', lineHeight: 1.5,
              background: '#F8FAFC', padding: 12, borderRadius: 8, marginTop: 8,
            }}>
              {s.answer}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <GhostBtn>Verwerfen</GhostBtn>
              <GhostBtn>Bearbeiten</GhostBtn>
              <PrimaryBtn>Übernehmen ✓</PrimaryBtn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}