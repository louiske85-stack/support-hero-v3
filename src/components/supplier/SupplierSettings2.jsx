import React, { useState } from 'react';

const CARRIERS = [
  { name: 'DHL Germany',       status: 'ok',  statusTxt: 'Aktiv',     cta: { color: '#635BFF', txt: 'Bearbeiten' } },
  { name: 'Hermes',            status: 'ok',  statusTxt: 'Aktiv',     cta: { color: '#635BFF', txt: 'Bearbeiten' } },
  { name: 'DPD',               status: 'ok',  statusTxt: 'Aktiv',     cta: { color: '#635BFF', txt: 'Bearbeiten' } },
  { name: 'WhatsApp Supplier', status: 'ok',  statusTxt: 'Verbunden', cta: { color: '#DF1B41', txt: 'Trennen' } },
  { name: 'Shopify-Sync',      status: 'ok',  statusTxt: 'Aktiv',     cta: { color: '#635BFF', txt: 'Bearbeiten' } },
];

export default function SupplierSettings2() {
  const [sla, setSla]       = useState('12');
  const [pickup, setPickup] = useState('7');
  const [retWarn, setRW]    = useState('3');
  const [eskStd, setEsk]    = useState('48');
  const [togs, setTogs]     = useState({ pickup: true, verspaet: false, return: true, delivered: true });

  const tog = k => setTogs(p => ({ ...p, [k]: !p[k] }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={topbar}>
        <div><div style={h1}>Einstellungen</div><div style={sub}>SLA, Carrier, Automatisierungen</div></div>
        <button style={btnP}>Speichern</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 28, maxWidth: 720 }}>

        {/* SLA */}
        <div style={setCard}>
          <div style={setCardT}>SLA & Lieferzeiten</div>
          {[
            { label: 'Vereinbarte Lieferzeit', desc: 'Standard für alle Orders',   val: sla,    set: setSla,    unit: 'Tage' },
            { label: 'Pickup-Deadline',        desc: 'Ab wann Rücksendungs-Alarm', val: pickup, set: setPickup, unit: 'Tage' },
            { label: 'Return-Warnung',         desc: 'Vorwarnung vor Deadline',    val: retWarn, set: setRW,    unit: 'Tage vorher' },
            { label: 'Eskalation Supplier',    desc: 'Keine Antwort → Alert',      val: eskStd,  set: setEsk,   unit: 'Stunden', last: true },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderBottom: r.last ? 'none' : '1px solid #EDEDEB' }}>
              <div><div style={srT}>{r.label}</div><div style={srD}>{r.desc}</div></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="number" value={r.val} onChange={e => r.set(e.target.value)} style={nInput} />
                <span style={{ fontSize: 13, color: '#697386' }}>{r.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Automatisierungen */}
        <div style={setCard}>
          <div style={setCardT}>Automatisierungen</div>
          {[
            { key: 'pickup',    label: 'Pickup-Erinnerung auto',    desc: 'Email bei pickup_required sofort' },
            { key: 'verspaet',  label: 'Verspätungs-Hinweis auto',  desc: 'Email bei SLA-Überschreitung' },
            { key: 'return',    label: 'Return-Warnung auto',       desc: 'Email X Tage vor Deadline' },
            { key: 'delivered', label: 'Zustellungsbestätigung auto', desc: 'Email bei delivered', last: true },
          ].map(r => (
            <div key={r.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderBottom: r.last ? 'none' : '1px solid #EDEDEB' }}>
              <div><div style={srT}>{r.label}</div><div style={srD}>{r.desc}</div></div>
              <Toggle on={togs[r.key]} onToggle={() => tog(r.key)} />
            </div>
          ))}
        </div>

        {/* Carrier */}
        <div style={setCard}>
          <div style={setCardT}>Carrier & Anbindungen</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Carrier','Status',''].map(h => <th key={h} style={{ padding: '8px 12px', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '.05em', background: '#F6F8FA', borderBottom: '1px solid #EDEDEB', textAlign: 'left' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {CARRIERS.map((c, i) => (
                <tr key={c.name}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, borderBottom: i < CARRIERS.length - 1 ? '1px solid #EDEDEB' : 'none', color: '#0A2540' }}>{c.name}</td>
                  <td style={{ padding: '10px 12px', borderBottom: i < CARRIERS.length - 1 ? '1px solid #EDEDEB' : 'none' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, background: '#EEFBF4', color: '#0CBF64', fontSize: 11, fontWeight: 500 }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0CBF64' }} />
                      {c.statusTxt}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', borderBottom: i < CARRIERS.length - 1 ? '1px solid #EDEDEB' : 'none' }}>
                    <a style={{ color: c.cta.color, fontSize: 13, cursor: 'pointer', textDecoration: 'none' }}>{c.cta.txt}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Toggle({ on, onToggle }) {
  return (
    <label style={{ position: 'relative', width: 38, height: 22, flexShrink: 0, cursor: 'pointer', display: 'block' }}>
      <input type="checkbox" checked={on} onChange={onToggle} style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }} />
      <span style={{ position: 'absolute', inset: 0, background: on ? '#635BFF' : '#E3E3E0', borderRadius: 11, transition: 'background .2s', cursor: 'pointer' }}>
        <span style={{ position: 'absolute', left: on ? 19 : 3, top: 3, width: 16, height: 16, background: '#fff', borderRadius: '50%', transition: 'left .2s' }} />
      </span>
    </label>
  );
}

const topbar  = { height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 };
const h1      = { fontSize: 16, fontWeight: 600, color: '#0A2540' };
const sub     = { fontSize: 12, color: '#697386', marginTop: 1 };
const btnP    = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };
const setCard = { border: '1px solid #E3E3E0', borderRadius: 8, padding: 20, marginBottom: 16 };
const setCardT = { fontSize: 14, fontWeight: 600, color: '#0A2540', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #EDEDEB' };
const srT     = { fontSize: 13, fontWeight: 600, color: '#0A2540' };
const srD     = { fontSize: 12, color: '#697386', marginTop: 2 };
const nInput  = { height: 34, border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 10px', fontSize: 13, color: '#0A2540', background: '#fff', outline: 'none', width: 60, textAlign: 'center', fontFamily: 'inherit' };