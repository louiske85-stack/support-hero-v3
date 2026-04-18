import React, { useState } from 'react';

const card = { background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' };

const suggestions = [
  {
    question: 'Kann ich meine Bestellung nachträglich ändern?',
    freq: 8, lastSeen: 'Gestern',
    answer: 'Ja, du kannst deine Bestellung innerhalb von 30 Minuten nach Aufgabe noch ändern. Gehe dazu in deinen Bestellverlauf und klicke auf „Bearbeiten". Nach Ablauf der 30 Minuten wende dich bitte an unseren Support.',
  },
  {
    question: 'Liefert ihr auch in die Schweiz?',
    freq: 5, lastSeen: 'Heute',
    answer: 'Ja, wir liefern auch in die Schweiz. Bitte beachte, dass ein Versandzuschlag von 4,90 € anfällt und die Lieferzeit 5–7 Werktage beträgt. Zollgebühren können je nach Warenwert zusätzlich anfallen.',
  },
  {
    question: 'Wie kann ich mein Passwort zurücksetzen?',
    freq: 3, lastSeen: '05.04.2026',
    answer: 'Klicke auf der Login-Seite auf „Passwort vergessen?" und gib deine E-Mail-Adresse ein. Du erhältst innerhalb weniger Minuten einen Link zum Zurücksetzen. Prüfe auch deinen Spam-Ordner.',
  },
];

function GhostBtn({ children, onClick }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: '1px solid #E2E8F0', borderRadius: 6, padding: '6px 12px',
        fontSize: 13, fontWeight: 500, color: '#64748B',
        background: h ? '#F8FAFC' : '#FFF', cursor: 'pointer', transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

function PrimaryBtn({ children, onClick }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        border: 'none', borderRadius: 8, padding: '8px 16px',
        fontSize: 13, fontWeight: 500, color: '#FFF',
        background: h ? '#5B54E6' : '#645CFF', cursor: 'pointer', transition: 'background 100ms',
      }}>
      {children}
    </button>
  );
}

export default function WissenVorschlaege() {
  return (
    <div>
      <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 16px' }}>
        Beantworte vorgeschlagene Fragen, um dem Agent zu helfen, ähnliche Anfragen in Zukunft zu lösen.
      </p>

      {/* Info banner */}
      <div style={{ ...card, background: '#F8FAFC', padding: '14px 18px', marginBottom: 20 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>
          3 Vorschläge warten auf Überprüfung
        </span>
      </div>

      {/* Suggestion cards */}
      {suggestions.map((s, i) => (
        <div key={i} style={{ ...card, padding: 24, marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1E293B' }}>„{s.question}"</div>
          <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>
            Häufigkeit: {s.freq}× • Letztes Auftreten: {s.lastSeen}
          </div>

          <div style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 16 }}>
            Vorgeschlagene Antwort:
          </div>
          <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.5, marginTop: 8, background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
            {s.answer}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <GhostBtn>Verwerfen</GhostBtn>
            <GhostBtn>Bearbeiten</GhostBtn>
            <PrimaryBtn>Übernehmen ✓</PrimaryBtn>
          </div>
        </div>
      ))}
    </div>
  );
}