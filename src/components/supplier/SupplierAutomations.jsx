import React, { useState } from 'react';

const automations = [
  { title: 'Pickup-Erinnerung', desc: 'Automatisch wenn Status = pickup_required', active: true, color: '#635BFF' },
  { title: 'Versandbestätigung', desc: 'Automatisch bei Übergabe an Carrier', active: true, color: '#0CBF64' },
  { title: 'Verspätungs-Hinweis', desc: 'Bei SLA-Überschreitung ab Tag 3', active: true, color: '#E5993E' },
  { title: 'Zustellungs-Bestätigung', desc: 'Automatisch bei Status = delivered', active: false, color: '#367CED' },
];

export default function SupplierAutomations() {
  const [states, setStates] = React.useState(automations.map(a => a.active));

  const toggle = (i) => setStates(prev => prev.map((v, idx) => idx === i ? !v : v));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>Automatische Kunden-Mails</div>
      {automations.map((a, i) => (
        <div key={i} style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: states[i] ? a.color : '#D1D5DB' }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#0A2540' }}>{a.title}</div>
              <div style={{ fontSize: 12, color: '#697386', marginTop: 2 }}>{a.desc}</div>
            </div>
          </div>
          <div
            onClick={() => toggle(i)}
            style={{
              width: 44,
              height: 24,
              borderRadius: 12,
              background: states[i] ? a.color : '#D1D5DB',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background 0.2s',
            }}
          >
            <div style={{
              position: 'absolute',
              top: 3,
              left: states[i] ? 23 : 3,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#fff',
              transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}