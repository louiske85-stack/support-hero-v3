import React, { useState } from 'react';

const LAST_MAILS = [
  { date: '05.04.2026 · 10:14', customer: 'Anna Schmidt', typ: 'Pickup-Erinnerung', status: 'Gesendet' },
  { date: '04.04.2026 · 08:00', customer: 'Max Müller', typ: 'Verspätungs-Hinweis', status: 'Gesendet' },
  { date: '04.04.2026 · 07:55', customer: 'Klaus Bauer', typ: 'Zustellungs-Bestätigung', status: 'Gesendet' },
  { date: '03.04.2026 · 09:00', customer: 'Lisa Weber', typ: 'Verspätungs-Hinweis', status: 'Gesendet' },
  { date: '02.04.2026 · 14:30', customer: 'Sandra Lange', typ: 'Rücksendungs-Warnung', status: 'Gesendet' },
];

const STATUS_COLORS = { 'Gesendet': { background: '#EFF4FE', color: '#367CED' } };

const TOGGLES_INIT = [
  { key: 'pickup', label: 'Pickup-Erinnerung', desc: 'Automatisch wenn Tracking = pickup_required', on: true, hasInput: false },
  { key: 'versand', label: 'Versandbestätigung', desc: 'Automatisch bei Übergabe an Carrier', on: true, hasInput: false },
  { key: 'verspaet', label: 'Verspätungs-Hinweis ab Tag', desc: '', on: false, hasInput: true, inputVal: '3', inputLabel: 'Tage' },
  { key: 'return', label: 'Rücksendungs-Warnung', desc: '', on: true, hasInput: true, inputVal: '2', inputLabel: 'Tage vor Deadline' },
  { key: 'delivered', label: 'Zustellungs-Bestätigung', desc: 'Automatisch bei Status = delivered', on: true, hasInput: false },
];

export default function SupplierAutoMails() {
  const [toggles, setToggles] = useState(TOGGLES_INIT);

  const toggle = (key) => setToggles(p => p.map(t => t.key === key ? { ...t, on: !t.on } : t));
  const updateInput = (key, val) => setToggles(p => p.map(t => t.key === key ? { ...t, inputVal: val } : t));

  return (
    <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0A2540' }}>Auto-Mails</div>

      {/* Toggle list */}
      <div style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 8, overflow: 'hidden' }}>
        {toggles.map((t, i) => (
          <div key={t.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < toggles.length - 1 ? '1px solid #F0F0EE' : 'none' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#0A2540' }}>{t.label}</span>
                {t.hasInput && (
                  <>
                    <input value={t.inputVal} onChange={e => updateInput(t.key, e.target.value)} style={{ width: 48, border: '1px solid #E3E3E0', borderRadius: 5, padding: '3px 7px', fontSize: 13, textAlign: 'center', outline: 'none' }} />
                    <span style={{ fontSize: 13, color: '#697386' }}>{t.inputLabel}</span>
                  </>
                )}
              </div>
              {t.desc && <div style={{ fontSize: 12, color: '#697386', marginTop: 3 }}>{t.desc}</div>}
            </div>
            <Toggle on={t.on} onToggle={() => toggle(t.key)} />
          </div>
        ))}
      </div>

      {/* Last sent mails */}
      <div style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 8, padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540', marginBottom: 14 }}>Letzte gesendete Mails</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F6F8FA' }}>
              {['Datum', 'Kunde', 'Typ', 'Status'].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {LAST_MAILS.map((m, i) => (
              <tr key={i}>
                <td style={{ ...tdStyle, color: '#8898AA', whiteSpace: 'nowrap' }}>{m.date}</td>
                <td style={{ ...tdStyle, fontWeight: 500, color: '#0A2540' }}>{m.customer}</td>
                <td style={tdStyle}>{m.typ}</td>
                <td style={tdStyle}>
                  <span style={{ ...STATUS_COLORS[m.status], padding: '3px 9px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{m.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Toggle({ on, onToggle }) {
  return (
    <div onClick={onToggle} style={{ width: 40, height: 22, borderRadius: 11, background: on ? '#635BFF' : '#D1D5DB', cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background 0.2s' }}>
      <div style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </div>
  );
}

const thStyle = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '8px 12px', borderBottom: '1px solid #E3E3E0' };
const tdStyle = { padding: '10px 12px', fontSize: 13, color: '#425466', borderBottom: '1px solid #F0F0EE' };