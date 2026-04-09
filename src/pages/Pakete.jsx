import React, { useState } from 'react';
import { Search, ArrowUpDown, Columns, X } from 'lucide-react';
import PaketeDrawer from '../components/supplier/PaketeDrawer';

const C = {
  ok:   { bg: '#EEFBF4', color: '#0CBF64', dot: '#0CBF64' },
  warn: { bg: '#FEF7EC', color: '#E5993E', dot: '#E5993E' },
  err:  { bg: '#FDF0F2', color: '#DF1B41', dot: '#DF1B41' },
  info: { bg: '#EFF4FE', color: '#367CED', dot: '#367CED' },
  neu:  { bg: '#F6F8FA', color: '#8898AA', dot: '#8898AA' },
};

const STATUS_MAP = {
  'Pickup Required': C.warn,
  'SLA-Verstoß':     C.err,
  'Adressproblem':   C.warn,
  'Return-Risiko':   C.warn,
  'Defekt offen':    C.err,
  'In Transit':      C.info,
  'Zugestellt':      C.ok,
  'Info erhalten':   C.neu,
};

const TABS = [
  { key: 'all',       label: 'Alle',             count: 400, cs: null },
  { key: 'sla',       label: 'SLA-Verstoß',       count: 9,   cs: C.err },
  { key: 'pickup',    label: 'Pickup Required',   count: 3,   cs: C.err },
  { key: 'adresse',   label: 'Adressproblem',     count: 4,   cs: C.warn },
  { key: 'return',    label: 'Return-Risiko',     count: 2,   cs: C.warn },
  { key: 'transit',   label: 'In Transit',        count: 243, cs: null },
  { key: 'notfound',  label: 'Nicht gefunden',    count: 0,   cs: null },
  { key: 'undelivered', label: 'Nicht zugestellt', count: 8,  cs: null },
  { key: 'delivered', label: 'Zugestellt',        count: 123, cs: null },
];

const ROWS = [
  { tracking: '00340434663114799682', order: '#DE-1070', customer: 'Javier Rubio',    shop: 'Klair Shop',     status: 'Pickup Required', evDate: '05.04. 09:14', evText: 'Package arrived at DHL station', transit: 12, sla: '+0',     deadline: 'heute',  carrier: 'DHL',    kundeInfo: 'Nein',      suppInfo: 'Ja',     cta: 'Benachrichtigen', tabKey: 'pickup',  problem: 'Paket liegt bei DHL-Station Hannover. Frist läuft — Abholung nötig.' },
  { tracking: '00340434663114799681', order: '#DE-1069', customer: 'Hans Sauerwein',  shop: 'Shower Store',   status: 'SLA-Verstoß',     evDate: '04.04. 18:29', evText: 'Hand over to airline',           transit: 16, sla: '+4 Tage', deadline: '—',      carrier: 'DHL',    kundeInfo: 'Ja',        suppInfo: 'Nein',   cta: 'Eskalieren',      tabKey: 'sla',     problem: 'In Transit seit 16 Tagen. Vereinbarte Zeit: 12 Tage.' },
  { tracking: '00340435061906087709', order: '#DE-1055', customer: 'Annik Burgdorfer',shop: 'Shower Store',   status: 'Defekt offen',    evDate: '31.10. 14:22', evText: 'Delivered signed',               transit: 14, sla: '—',       deadline: '—',      carrier: 'DHL',    kundeInfo: 'Ja',        suppInfo: 'Nein',   cta: 'An Supplier',     tabKey: 'sla',     problem: 'Halterung gebrochen. Foto liegt vor. Wartet auf Freigabe.' },
  { tracking: '00340434663115866192', order: '#DE-1044', customer: 'Manfred Traber',  shop: 'Heimwert',       status: 'Adressproblem',   evDate: '25.03. 11:00', evText: 'Delivery failed address',        transit: 18, sla: '+6 Tage', deadline: '4 Tage', carrier: 'Hermes', kundeInfo: 'Ja',        suppInfo: 'Wartet', cta: 'Nachfassen',      tabKey: 'adresse', problem: 'Zustellung fehlgeschlagen. Korrigierte Adresse benötigt.' },
  { tracking: 'YT2526300702044616',   order: '#DE-1052', customer: 'Claudia Lauen',   shop: 'Klair Shop',     status: 'SLA-Verstoß',     evDate: '29.03. 08:00', evText: 'In transit no updates',          transit: 14, sla: '+7 Tage', deadline: '—',      carrier: 'Hermes', kundeInfo: 'Nein',      suppInfo: 'Nein',   cta: 'Eskalieren',      tabKey: 'sla',     problem: 'Kein Tracking-Update seit 7 Tagen. Verlustmeldung empfohlen.' },
  { tracking: '4PX3002045832032CN',   order: '#DE-1022', customer: 'Reinhard Johnson',shop: 'Heimwert',       status: 'Return-Risiko',   evDate: '31.03. 10:04', evText: 'Not collected return risk',      transit: 18, sla: '—',       deadline: '3 Tage', carrier: 'DPD',    kundeInfo: 'Nein',      suppInfo: 'Ja',     cta: 'Re-Delivery',     tabKey: 'return',  problem: 'Return-Deadline in 3 Tagen. Re-Delivery beauftragen.' },
  { tracking: '00340435061917787049', order: '#DE-1382', customer: 'Andrea Loibl',    shop: 'Blood Pressure', status: 'In Transit',      evDate: '05.04. 18:29', evText: 'Hand over to airline',           transit: 2,  sla: 'Pünktlich',deadline: '—',     carrier: 'DHL',    kundeInfo: '—',         suppInfo: '—',      cta: '—',               tabKey: 'transit', problem: '' },
  { tracking: '00340435061903702421', order: '#DE-1071', customer: 'Marc Pompetzki',  shop: 'Klair Shop',     status: 'Zugestellt',      evDate: '04.04. 14:30', evText: 'Delivered signed',               transit: 12, sla: 'Pünktlich',deadline: '—',     carrier: 'DHL',    kundeInfo: 'Ja',        suppInfo: '—',      cta: '—',               tabKey: 'delivered', problem: '' },
];

function Pill({ status }) {
  const s = STATUS_MAP[status] || C.neu;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, background: s.bg, color: s.color, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}

function InfoPill({ val }) {
  if (val === 'Ja')       return <span style={{ display:'inline-flex',alignItems:'center',gap:4,padding:'2px 8px',borderRadius:4,background:'#EEFBF4',color:'#0CBF64',fontSize:12,fontWeight:500 }}><span style={{width:5,height:5,borderRadius:'50%',background:'#0CBF64'}}/>Ja</span>;
  if (val === 'Nein')     return <span style={{ display:'inline-flex',alignItems:'center',gap:4,padding:'2px 8px',borderRadius:4,background:'#F6F8FA',color:'#8898AA',fontSize:12,fontWeight:500 }}><span style={{width:5,height:5,borderRadius:'50%',background:'#8898AA'}}/>Nein</span>;
  if (val === 'Wartet')   return <span style={{ display:'inline-flex',alignItems:'center',gap:4,padding:'2px 8px',borderRadius:4,background:'#FEF7EC',color:'#E5993E',fontSize:12,fontWeight:500 }}><span style={{width:5,height:5,borderRadius:'50%',background:'#E5993E'}}/>Wartet</span>;
  if (val === 'Ausstehend') return <span style={{ display:'inline-flex',alignItems:'center',gap:4,padding:'2px 8px',borderRadius:4,background:'#FEF7EC',color:'#E5993E',fontSize:12,fontWeight:500 }}><span style={{width:5,height:5,borderRadius:'50%',background:'#E5993E'}}/>Ausstehend</span>;
  return <span style={{color:'#D1D5DB',fontSize:12}}>—</span>;
}

function transitColor(d) {
  if (d > 14) return '#DF1B41';
  if (d >= 11) return '#E5993E';
  return '#425466';
}

function slaColor(s) {
  if (!s || s === '—') return { color: '#8898AA', fontWeight: 400 };
  if (s === 'Pünktlich') return { color: '#0CBF64', fontWeight: 600 };
  return { color: '#DF1B41', fontWeight: 700 };
}

function deadlineStyle(d) {
  if (!d || d === '—') return { color: '#8898AA' };
  if (d === 'heute') return { color: '#DF1B41', fontWeight: 600 };
  return { color: '#E5993E', fontWeight: 600 };
}

export default function Pakete() {
  const [tab, setTab]         = useState('all');
  const [search, setSearch]   = useState('');
  const [selected, setSelected] = useState(new Set());
  const [drawer, setDrawer]   = useState(null);
  const [page, setPage]       = useState(1);
  const [hoveredTracking, setHoveredTracking] = useState(null);

  const filtered = ROWS.filter(r => {
    if (tab !== 'all' && r.tabKey !== tab) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.order.toLowerCase().includes(q) && !r.tracking.toLowerCase().includes(q) && !r.customer.toLowerCase().includes(q) && !r.shop.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(r => r.tracking)));
  };

  const toggleRow = (tracking) => {
    const s = new Set(selected);
    s.has(tracking) ? s.delete(tracking) : s.add(tracking);
    setSelected(s);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', background: '#F6F8FA' }}>

      {/* Topbar */}
      <div style={{ height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#0A2540' }}>Pakete</span>
          <span style={{ fontSize: 13, color: '#697386' }}>· 400 Sendungen</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={btnS}>Exportieren</button>
          <button style={btnP}>Synchronisieren</button>
        </div>
      </div>

      {/* Status Tabs */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', gap: 0, overflowX: 'auto', flexShrink: 0 }}>
        {TABS.map(t => {
          const on = tab === t.key;
          return (
            <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: '12px 14px', background: 'none', border: 'none', borderBottom: on ? '2px solid #635BFF' : '2px solid transparent', color: on ? '#0A2540' : '#697386', fontWeight: on ? 600 : 400, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', fontFamily: 'inherit', marginBottom: -1 }}>
              {t.label}
              {t.cs
                ? <span style={{ background: t.cs.bg, color: t.cs.color, fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 10 }}>{t.count}</span>
                : <span style={{ background: '#F6F8FA', color: '#697386', fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 10 }}>{t.count}</span>
              }
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E3E3E0', padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 360 }}>
          <Search size={13} strokeWidth={1.5} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#8898AA', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Order, Tracking-Nr., Kunde, Shop..." style={{ width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 10px 7px 30px', fontSize: 13, color: '#0A2540', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        {['Alle Shops', 'Alle Carrier', 'Herkunft: Alle', 'Ziel: Alle', 'SLA: Alle'].map(label => (
          <select key={label} style={selStyle}><option>{label}</option></select>
        ))}
        <div style={{ flex: 1 }} />
        <button style={iconBtn} title="Sortieren"><ArrowUpDown size={14} strokeWidth={1.5} color="#697386" /></button>
        <button style={iconBtn} title="Spalten"><Columns size={14} strokeWidth={1.5} color="#697386" /></button>
      </div>

      {/* Table + Drawer wrapper */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', position: 'relative' }}>
        {/* Table */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fff', margin: '0', borderTop: 'none' }}>
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 1200 }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                <tr style={{ background: '#F6F8FA', height: 38 }}>
                  <th style={{ ...th, width: 36, paddingLeft: 20 }}>
                    <input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleAll} style={{ cursor: 'pointer', accentColor: '#635BFF' }} />
                  </th>
                  {['Tracking-Nr.','Order','Kunde / Shop','Status','Letztes Ereignis','Transit','SLA','Deadline','Carrier','Informiert?','Supplier?','Aktion'].map(h => (
                    <th key={h} style={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.tracking} onClick={() => setDrawer(r)}
                    style={{ height: 56, borderBottom: '1px solid #EDEDEB', cursor: 'pointer', background: selected.has(r.tracking) ? '#FAFAFE' : '#fff' }}
                    onMouseEnter={e => { if (!selected.has(r.tracking)) e.currentTarget.style.background = '#F6F8FA'; }}
                    onMouseLeave={e => { if (!selected.has(r.tracking)) e.currentTarget.style.background = '#fff'; }}>
                    <td style={{ ...td, paddingLeft: 20 }} onClick={e => { e.stopPropagation(); toggleRow(r.tracking); }}>
                      <input type="checkbox" checked={selected.has(r.tracking)} onChange={() => toggleRow(r.tracking)} style={{ cursor: 'pointer', accentColor: '#635BFF' }} />
                    </td>
                    {/* Tracking */}
                    <td style={td} onMouseEnter={() => setHoveredTracking(r.tracking)} onMouseLeave={() => setHoveredTracking(null)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#425466' }}>
                          {r.tracking.length > 18 ? r.tracking.slice(0, 18) + '…' : r.tracking}
                        </span>
                        {hoveredTracking === r.tracking && (
                          <span onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(r.tracking); }} style={{ cursor: 'pointer', color: '#8898AA', fontSize: 11 }} title="Kopieren">⧉</span>
                        )}
                      </div>
                    </td>
                    {/* Order */}
                    <td style={{ ...td, color: '#635BFF', fontWeight: 600 }}>{r.order}</td>
                    {/* Kunde/Shop */}
                    <td style={td}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#0A2540', lineHeight: 1.2 }}>{r.customer}</div>
                      <div style={{ fontSize: 11, color: '#8898AA', marginTop: 2 }}>{r.shop}</div>
                    </td>
                    {/* Status */}
                    <td style={td}><Pill status={r.status} /></td>
                    {/* Letztes Ereignis */}
                    <td style={td}>
                      <div style={{ fontSize: 11, color: '#8898AA', lineHeight: 1.2 }}>{r.evDate}</div>
                      <div style={{ fontSize: 12, color: '#425466', marginTop: 2, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.evText}</div>
                    </td>
                    {/* Transit */}
                    <td style={{ ...td, fontWeight: 600, color: transitColor(r.transit) }}>{r.transit}d</td>
                    {/* SLA */}
                    <td style={{ ...td, ...slaColor(r.sla), fontSize: 13 }}>{r.sla || '—'}</td>
                    {/* Deadline */}
                    <td style={{ ...td, ...deadlineStyle(r.deadline) }}>{r.deadline}</td>
                    {/* Carrier */}
                    <td style={td}>
                      <span style={{ background: '#F6F8FA', color: '#697386', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4, border: '1px solid #E3E3E0' }}>{r.carrier}</span>
                    </td>
                    {/* Kunde informiert */}
                    <td style={td}><InfoPill val={r.kundeInfo} /></td>
                    {/* Supplier */}
                    <td style={td}><InfoPill val={r.suppInfo} /></td>
                    {/* Aktion */}
                    <td style={td} onClick={e => e.stopPropagation()}>
                      {r.cta !== '—' ? <a style={{ color: '#635BFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', textDecoration: 'none', whiteSpace: 'nowrap' }} onMouseEnter={e => e.target.style.textDecoration='underline'} onMouseLeave={e => e.target.style.textDecoration='none'}>{r.cta} →</a> : <span style={{ color: '#D1D5DB' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ borderTop: '1px solid #E3E3E0', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, background: '#fff' }}>
            <span style={{ fontSize: 12, color: '#697386' }}>Seite {page} von 40 · 400 Einträge</span>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <button onClick={() => setPage(p => Math.max(1, p-1))} style={pageBtn(false)}>‹</button>
              {[1,2,3,4,5].map(n => <button key={n} onClick={() => setPage(n)} style={pageBtn(page === n)}>{n}</button>)}
              <span style={{ fontSize: 12, color: '#8898AA', padding: '0 4px' }}>…</span>
              <button style={pageBtn(false)}>40</button>
              <button onClick={() => setPage(p => Math.min(40, p+1))} style={pageBtn(false)}>›</button>
            </div>
          </div>
        </div>

        {/* Drawer */}
        {drawer && <PaketeDrawer row={drawer} onClose={() => setDrawer(null)} />}
      </div>

      {/* Bulk Actions Bar */}
      {selected.size > 0 && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: '#0A2540', borderRadius: 8, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, zIndex: 100, boxShadow: '0 4px 20px rgba(10,37,64,0.3)' }}>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 500, marginRight: 4 }}>{selected.size} ausgewählt</span>
          <button style={{ background: '#fff', color: '#0A2540', border: 'none', borderRadius: 5, padding: '5px 12px', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>Email senden</button>
          <button style={{ background: 'transparent', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 5, padding: '5px 12px', fontSize: 12, cursor: 'pointer' }}>Status aktualisieren</button>
          <button style={{ background: 'transparent', color: 'rgba(255,255,255,0.8)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 5, padding: '5px 12px', fontSize: 12, cursor: 'pointer' }}>Export</button>
          <button style={{ background: 'transparent', color: '#FF7875', border: '1px solid rgba(255,120,117,0.4)', borderRadius: 5, padding: '5px 12px', fontSize: 12, cursor: 'pointer' }}>Archivieren</button>
          <button onClick={() => setSelected(new Set())} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', padding: 2 }}><X size={14} strokeWidth={1.5} /></button>
        </div>
      )}
    </div>
  );
}

const btnP    = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };
const btnS    = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' };
const selStyle = { height: 34, border: '1px solid #E3E3E0', borderRadius: 6, padding: '0 10px', fontSize: 13, color: '#425466', background: '#fff', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' };
const iconBtn  = { width: 34, height: 34, border: '1px solid #E3E3E0', borderRadius: 6, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const th       = { padding: '0 12px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '.05em', borderBottom: '1px solid #E3E3E0', whiteSpace: 'nowrap', background: '#F6F8FA' };
const td       = { padding: '0 12px', verticalAlign: 'middle' };
const pageBtn  = (on) => ({ width: 30, height: 30, border: `1px solid ${on ? '#635BFF' : '#E3E3E0'}`, borderRadius: 6, background: on ? '#635BFF' : '#fff', color: on ? '#fff' : '#425466', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center' });