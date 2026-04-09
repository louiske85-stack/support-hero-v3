import React, { useState } from 'react';
import CaseDrawer from './CaseDrawer';

const ROWS = [
  { dot: '#E5993E', id: '#DE-1070', shop: 'Klair Shop',     kunde: 'Javier Rubio',     desc: 'Pickup erforderlich — DHL Hannover',       status: 'Pickup Required',     st: 'warn', sla: '+0',       slaLate: false, carrier: 'DHL',    last: 'vor 2h',      cta: 'Benachrichtigen', type: 'pickup',  customer: 'Javier Rubio',    email: 'j.rubio@email.de',    tracking: '123456789001', delivery: '07.04.2026', problem: 'Paket liegt bei DHL-Station Hannover. Frist läuft — Abholung nötig.' },
  { dot: '#8898AA', id: '#DE-1069', shop: 'Shower Store',   kunde: 'Hans Sauerwein',    desc: 'In Transit seit 16 Tagen',                 status: 'SLA-Verstoß',         st: 'err',  sla: '+4 Tage',  slaLate: true,  carrier: 'DHL',    last: 'vor 5h',      cta: 'Details',         type: 'sla',     customer: 'Hans Sauerwein',  email: 'h.sauer@email.de',    tracking: '003404512345', delivery: 'Ausstehend', problem: 'In Transit seit 16 Tagen. Vereinbarte Zeit: 12 Tage.' },
  { dot: '#DF1B41', id: '#DE-1055', shop: 'Shower Store',   kunde: 'Annik Burgdorfer',  desc: 'Halterung gebrochen — Foto vorhanden',     status: 'Defekt offen',        st: 'err',  sla: '—',        slaLate: false, carrier: 'DHL',    last: 'vor 1 Tag',   cta: 'An Supplier',     type: 'defekt',  customer: 'Annik Burgdorfer',email: 'a.burg@email.de',     tracking: '112233445566', delivery: '01.04.2026',  problem: 'Halterung gebrochen. Foto liegt vor. Wartet auf Freigabe.' },
  { dot: '#E5993E', id: '#DE-1044', shop: 'Heimwert',       kunde: 'Manfred Traber',    desc: 'Falsche Adresse — wartet auf Korrektur',   status: 'Adressproblem',       st: 'warn', sla: '+1 Tag',   slaLate: true,  carrier: 'Hermes', last: 'vor 3h',      cta: 'Nachfassen',      type: 'adresse', customer: 'Manfred Traber',  email: 'm.traber@email.de',   tracking: '556677889900', delivery: 'Ausstehend', problem: 'Zustellung fehlgeschlagen. Korrigierte Adresse + Telefon benötigt.' },
  { dot: '#8898AA', id: '#DE-1052', shop: 'Klair Shop',     kunde: 'Claudia Lauen',     desc: 'Kein Tracking-Update seit 7 Tagen',        status: 'SLA-Verstoß',         st: 'err',  sla: '+7 Tage',  slaLate: true,  carrier: 'Hermes', last: 'vor 2 Tagen', cta: 'Eskalieren',      type: 'sla',     customer: 'Claudia Lauen',   email: 'c.lauen@email.de',    tracking: '998877665544', delivery: 'Ausstehend', problem: 'Letztes Tracking-Update vor 7 Tagen. Verlustmeldung empfohlen.' },
  { dot: '#DF1B41', id: '#DE-1048', shop: 'Blood Pressure', kunde: 'Ulrich Demberger',  desc: 'Fehlercode E3 — Beweis angefordert',       status: 'Claim in Bearb.',     st: 'info', sla: '—',        slaLate: false, carrier: 'DHL',    last: 'vor 4h',      cta: 'Draft Order',     type: 'defekt',  customer: 'Ulrich Demberger',email: 'u.dem@email.de',      tracking: '223344556677', delivery: '28.03.2026',  problem: 'Fehlercode E3 beim Start. Supplier hat Ersatz genehmigt.' },
  { dot: '#E5993E', id: '#DE-1022', shop: 'Heimwert',       kunde: 'Reinhard Johnson',  desc: 'Return-Deadline in 3 Tagen',               status: 'Return-Risiko',       st: 'warn', sla: '—',        slaLate: false, carrier: 'DPD',    last: 'vor 6h',      cta: 'Re-Delivery',     type: 'return',  customer: 'Reinhard Johnson',email: 'r.johnson@email.de',  tracking: '334455667788', delivery: 'Ausstehend', problem: 'Return-Deadline in 3 Tagen. Re-Delivery beauftragen.' },
  { dot: '#0CBF64', id: '#DE-1071', shop: 'Klair Shop',     kunde: 'Marc Pompetzki',    desc: 'Erfolgreich zugestellt',                   status: 'Gelöst',              st: 'ok',   sla: 'Pünktlich',slaLate: false, carrier: 'DHL',    last: 'vor 1 Tag',   cta: null,              type: 'ok',      customer: 'Marc Pompetzki',  email: 'm.pompe@email.de',    tracking: '445566778899', delivery: '04.04.2026',  problem: 'Erfolgreich zugestellt.' },
];

const STATUS_STYLE = {
  ok:   { bg: '#EEFBF4', color: '#0CBF64' },
  warn: { bg: '#FEF7EC', color: '#E5993E' },
  err:  { bg: '#FDF0F2', color: '#DF1B41' },
  info: { bg: '#EFF4FE', color: '#367CED' },
};

const PILLS = [
  { key: null,      label: 'Alle',         count: 142 },
  { key: 'pickup',  label: 'Pickup',       count: 3 },
  { key: 'adresse', label: 'Adressproblem',count: 2 },
  { key: 'return',  label: 'Return-Risiko',count: 2 },
  { key: 'sla',     label: 'SLA-Verstoß',  count: 9 },
  { key: 'defekt',  label: 'Defekte',      count: 3 },
];

export default function SupplierPaket() {
  const [search, setSearch]   = useState('');
  const [shopF, setShopF]     = useState('Alle Shops');
  const [carrierF, setCF]     = useState('Alle Carrier');
  const [statusF, setStatusF] = useState('Alle Status');
  const [pill, setPill]       = useState(null);
  const [drawer, setDrawer]   = useState(null);

  const filtered = ROWS.filter(r => {
    if (search && !r.id.includes(search) && !r.kunde.toLowerCase().includes(search.toLowerCase()) && !r.shop.toLowerCase().includes(search.toLowerCase())) return false;
    if (shopF !== 'Alle Shops' && r.shop !== shopF) return false;
    if (carrierF !== 'Alle Carrier' && r.carrier !== carrierF) return false;
    if (statusF !== 'Alle Status' && r.status !== statusF) return false;
    if (pill && r.type !== pill) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <div style={topbar}>
          <div><div style={h1}>Paket</div><div style={sub}>Alle Sendungen — Status, SLA, Ausnahmen</div></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={btnS}>Export</button>
            <button style={btnP}>+ Neuer Case</button>
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '12px 28px', borderBottom: '1px solid #E3E3E0', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Order-ID, Kunde, Tracking..."
              style={{ flex: 1, maxWidth: 260, height: 34, border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 12px', fontSize: 13, color: '#0A2540', outline: 'none' }} />
            <Sel value={shopF}    opts={['Alle Shops','Shower Store','Klair Shop','Heimwert','Blood Pressure']} set={setShopF} />
            <Sel value={carrierF} opts={['Alle Carrier','DHL','Hermes','DPD','Austria Post']} set={setCF} />
            <Sel value={statusF}  opts={['Alle Status','Pickup Required','Adressproblem','Return-Risiko','SLA-Verstoß','Defekt','Zugestellt']} set={setStatusF} />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PILLS.map(p => {
              const on = pill === p.key;
              return <button key={String(p.key)} onClick={() => setPill(p.key)} style={{ height: 26, padding: '0 10px', border: `1px solid ${on ? '#635BFF' : '#E3E3E0'}`, borderRadius: 4, background: on ? '#F0EEFF' : '#F6F8FA', color: on ? '#635BFF' : '#697386', fontSize: 12, fontWeight: on ? 600 : 500, cursor: 'pointer', fontFamily: 'inherit' }}>{p.label} &nbsp;{p.count}</button>;
            })}
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#F6F8FA', position: 'sticky', top: 0, zIndex: 1 }}>
                <th style={{ ...th, width: 16 }}></th>
                {['Order','Shop','Kunde','Problem','Status','SLA','Carrier','Aktivität','Aktion'].map(h => <th key={h} style={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const ss = STATUS_STYLE[r.st];
                return (
                  <tr key={r.id} onClick={() => setDrawer(r)} style={{ borderBottom: '1px solid #EDEDEB', cursor: 'pointer', background: '#fff' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#F6F8FA'}
                    onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                    <td style={{ padding: '0 14px', height: 52, verticalAlign: 'middle' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: r.dot, display: 'inline-block' }} />
                    </td>
                    <td style={{ ...td, fontWeight: 600, color: '#0A2540' }}>{r.id}</td>
                    <td style={td}>{r.shop}</td>
                    <td style={td}>{r.kunde}</td>
                    <td style={{ ...td, maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.desc}</td>
                    <td style={td}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, background: ss.bg, color: ss.color, fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }}>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: ss.color }} />
                        {r.status}
                      </span>
                    </td>
                    <td style={{ ...td, color: r.slaLate ? '#DF1B41' : '#8898AA', fontWeight: r.slaLate ? 600 : 400, fontSize: 12 }}>{r.sla}</td>
                    <td style={td}>{r.carrier}</td>
                    <td style={{ ...td, fontSize: 12, color: '#697386' }}>{r.last}</td>
                    <td style={td} onClick={e => e.stopPropagation()}>
                      {r.cta ? <a style={{ color: '#635BFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', textDecoration: 'none' }}>{r.cta} →</a> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {drawer && <CaseDrawer c={drawer} onClose={() => setDrawer(null)} />}
    </div>
  );
}

function Sel({ value, opts, set }) {
  return (
    <select value={value} onChange={e => set(e.target.value)} style={{ height: 34, border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 10px', fontSize: 13, color: '#425466', background: '#fff', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
      {opts.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

const topbar = { height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 };
const h1     = { fontSize: 16, fontWeight: 600, color: '#0A2540' };
const sub    = { fontSize: 12, color: '#697386', marginTop: 1 };
const btnP   = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };
const btnS   = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };
const th     = { padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '.05em', borderBottom: '1px solid #E3E3E0', whiteSpace: 'nowrap' };
const td     = { padding: '0 14px', height: 52, color: '#425466', verticalAlign: 'middle' };