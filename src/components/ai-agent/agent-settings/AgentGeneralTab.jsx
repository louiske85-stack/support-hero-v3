import React from 'react';
import PersonalitySection from './general/PersonalitySection';
import BusinessHoursSection from './general/BusinessHoursSection';
import ResponseDelaySection from './general/ResponseDelaySection';

export default function AgentGeneralTab({ config, onChange }) {
  const c = config || {};
  const update = (key, val) => onChange({ ...c, [key]: val });

  const card = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
  };
  const cardPad = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
  };
  const Header = ({ title, desc }) => (
    <div style={{ marginBottom: 12, paddingLeft: 2 }}>
      <div style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.01em' }}>{title}</div>
      {desc && <div style={{ fontSize: 13, fontWeight: 400, color: '#64748B', marginTop: 3, lineHeight: 1.5 }}>{desc}</div>}
    </div>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <section>
        <Header title="Antwortpersönlichkeit" desc="Wie dein Agent mit Kunden spricht — Tonalität und Stil." />
        <div style={card}>
          <PersonalitySection value={c.personality || 'friendly'} onChange={v => update('personality', v)} />
        </div>
      </section>
      <section>
        <Header title="Antwortzeit-Verzögerung" desc="Zeit bis der Agent auf neue Nachrichten antwortet." />
        <div style={cardPad}>
          <ResponseDelaySection value={c.responseDelay || '15min'} onChange={v => update('responseDelay', v)} />
        </div>
      </section>
      <section>
        <Header title="Geschäftszeiten" desc="Wann der Agent aktiv auf Anfragen reagieren soll." />
        <div style={card}>
          <BusinessHoursSection config={c} onChange={onChange} />
        </div>
      </section>
    </div>
  );
}