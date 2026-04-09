import React, { useState } from 'react';

export default function SupplierSettings() {
  const [sla, setSla] = useState('12');
  const [pickup, setPickup] = useState('5');
  const [escalation, setEscalation] = useState(true);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 580 }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540' }}>Supplier-Einstellungen</div>

      {/* SLA */}
      <div style={card}>
        <label style={labelStyle}>Vereinbarte Lieferzeit (Tage)</label>
        <div style={{ fontSize: 12, color: '#697386', marginBottom: 10 }}>SLA-Basis für alle Orders dieses Suppliers</div>
        <input type="number" value={sla} onChange={e => setSla(e.target.value)} style={inputStyle} />
      </div>

      {/* Pickup */}
      <div style={card}>
        <label style={labelStyle}>Pickup-Deadline (Tage)</label>
        <div style={{ fontSize: 12, color: '#697386', marginBottom: 10 }}>Nach wie vielen Tagen Rücksendungs-Alarm</div>
        <input type="number" value={pickup} onChange={e => setPickup(e.target.value)} style={inputStyle} />
      </div>

      {/* WhatsApp */}
      <div style={card}>
        <label style={labelStyle}>WhatsApp-Gruppe verbunden</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#25D36622', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>💬</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>Supplier CN Gruppe · +86 189 ****</div>
            <div style={{ fontSize: 12, color: '#0CBF64', marginTop: 2 }}>● Aktiv</div>
          </div>
        </div>
      </div>

      {/* Escalation */}
      <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={labelStyle}>Automatische Eskalation</div>
          <div style={{ fontSize: 12, color: '#697386', marginTop: 2 }}>Keine Antwort nach 48h → Alert ins Dashboard</div>
        </div>
        <div
          onClick={() => setEscalation(e => !e)}
          style={{ width: 44, height: 24, borderRadius: 12, background: escalation ? '#635BFF' : '#D1D5DB', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}
        >
          <div style={{ position: 'absolute', top: 3, left: escalation ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
        </div>
      </div>

      <button style={{ background: '#635BFF', color: '#fff', border: 'none', borderRadius: 8, padding: '11px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', alignSelf: 'flex-start' }}>
        Einstellungen speichern
      </button>
    </div>
  );
}

const card = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '18px 24px' };
const labelStyle = { fontSize: 14, fontWeight: 600, color: '#0A2540', display: 'block' };
const inputStyle = { border: '1px solid #E3E3E0', borderRadius: 8, padding: '8px 14px', fontSize: 14, width: '100%', outline: 'none', marginTop: 4 };