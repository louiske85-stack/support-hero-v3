import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

const suggestions = [
  {
    question: 'Wie lange dauert die Lieferung nach Österreich?',
    answer: 'Die Standardlieferung nach Österreich dauert in der Regel 3–5 Werktage. Bei Expressversand sind es 1–2 Werktage. Die Versandkosten betragen 4,90 € für Standardversand.',
    freq: 3, lastSeen: 'vor 2 Stunden',
  },
  {
    question: 'Kann ich meine Bestellung nachträglich ändern?',
    answer: 'Ja, Bestellungen können innerhalb von 30 Minuten nach Aufgabe geändert werden. Gehe dafür in deinen Bestellverlauf und klicke auf „Bestellung bearbeiten".',
    freq: 8, lastSeen: 'Gestern',
  },
  {
    question: 'Bietet ihr auch Ratenzahlung an?',
    answer: 'Ja, ab einem Bestellwert von 50 € bieten wir Ratenzahlung über Klarna an. Du kannst in 3, 6 oder 12 Monatsraten zahlen.',
    freq: 5, lastSeen: 'vor 5 Stunden',
  },
];

function GhostBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{
      border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
      fontSize: 12, fontWeight: 500, color: '#64748B',
      background: h ? '#F8FAFC' : '#FFF', cursor: 'pointer', transition: 'background 100ms',
    }}>{children}</button>
  );
}

function PrimaryBtn({ children }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{
      border: 'none', borderRadius: 6, padding: '6px 16px',
      fontSize: 12, fontWeight: 500, color: '#FFF',
      background: h ? '#5B54E6' : '#645CFF', cursor: 'pointer', transition: 'background 100ms',
    }}>{children}</button>
  );
}

export default function WissenVorschlaegePage() {
  return (
    <div>


      {/* Info banner */}
      <div style={{ ...card, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Lightbulb size={16} style={{ color: '#94A3B8', flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: '#64748B' }}>
          Der Agent erkennt häufige Fragen ohne passende Antwort und schlägt automatisch Antworten vor.
        </span>
      </div>

      {/* Suggestion cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {suggestions.map((s, i) => (
          <div key={i} style={{ ...card, padding: '20px 22px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
              Kundenfrage
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B', marginBottom: 16 }}>
              {s.question}
            </div>

            <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
              Vorgeschlagene Antwort
            </div>
            <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.55, marginBottom: 16 }}>
              {s.answer}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, color: '#94A3B8' }}>
                {s.freq}× gefragt · Zuletzt {s.lastSeen}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <GhostBtn>Ablehnen</GhostBtn>
                <PrimaryBtn>Bestätigen</PrimaryBtn>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}