import React, { useState, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import CaseDrawer from './CaseDrawer';

export const ALL_CASES = [
  { dot: '#E5993E', id: '#DE-1070', shop: 'Klair Shop',      desc: 'Pickup erforderlich — DHL Hannover',        status: 'Pickup Required',      sDot: '#E5993E', sBg: '#FEF7EC', sColor: '#E5993E', sla: '+0 Tage', slaLate: false, carrier: 'DHL',    last: 'vor 2h',      cta: 'Kunden benachrichtigen', type: 'exception', customer: 'Anna Schmidt',  email: 'anna@email.de',    tracking: '987123456789', delivery: '07.04.2026', problem: 'Paket liegt bei DHL-Station Hannover. Frist: 2–4 Tage.' },
  { dot: '#8898AA', id: '#DE-1069', shop: 'Shower Store',    desc: 'In Transit seit 16 Tagen',                 status: 'SLA-Verstoß',          sDot: '#DF1B41', sBg: '#FDF0F2', sColor: '#DF1B41', sla: '+4 Tage', slaLate: true,  carrier: 'DHL',    last: 'vor 5h',      cta: 'Details',               type: 'sla',       customer: 'Max Müller',    email: 'max@email.de',     tracking: '003404512345', delivery: 'Ausstehend', problem: 'Order seit 16 Tagen unterwegs. Vereinbarte Lieferzeit: 12 Tage.' },
  { dot: '#DF1B41', id: '#DE-1055', shop: 'Shower Store',    desc: 'Halterung gebrochen — Foto vorhanden',     status: 'Defekt offen',         sDot: '#DF1B41', sBg: '#FDF0F2', sColor: '#DF1B41', sla: '—',       slaLate: false, carrier: 'DHL',    last: 'vor 1 Tag',   cta: 'An WhatsApp',           type: 'claim',     customer: 'Julia Braun',   email: 'julia@email.de',   tracking: '112233445566', delivery: '01.04.2026',  problem: 'Halterung bei Lieferung gebrochen. 2 Fotos angehängt. Wartet auf Freigabe.' },
  { dot: '#E5993E', id: '#DE-1044', shop: 'Heimwert',        desc: 'Falsche Adresse — wartet auf Korrektur',   status: 'Adressproblem',        sDot: '#E5993E', sBg: '#FEF7EC', sColor: '#E5993E', sla: '+1 Tag',  slaLate: true,  carrier: 'Hermes', last: 'vor 3h',      cta: 'Nachfassen',            type: 'exception', customer: 'Peter Koch',    email: 'peter@email.de',   tracking: '556677889900', delivery: 'Ausstehend', problem: 'Zustellung fehlgeschlagen. Warte auf korrigierte Adresse + Telefon.' },
  { dot: '#8898AA', id: '#DE-1052', shop: 'Klair Shop',      desc: 'Kein Tracking-Update seit 7 Tagen',        status: 'SLA-Verstoß',          sDot: '#DF1B41', sBg: '#FDF0F2', sColor: '#DF1B41', sla: '+7 Tage', slaLate: true,  carrier: 'Hermes', last: 'vor 2 Tagen', cta: 'Eskalieren',            type: 'sla',       customer: 'Lisa Weber',    email: 'lisa@email.de',    tracking: '998877665544', delivery: 'Ausstehend', problem: 'Letzte Tracking-Aktivität vor 7 Tagen. Verlustmeldung empfohlen.' },
  { dot: '#DF1B41', id: '#DE-1048', shop: 'Blood Pressure',  desc: 'Fehlercode E3 — Supplier antwortet',       status: 'Claim in Bearbeitung', sDot: '#367CED', sBg: '#EFF4FE', sColor: '#367CED', sla: '—',       slaLate: false, carrier: 'DHL',    last: 'vor 4h',      cta: 'Draft Order',           type: 'claim',     customer: 'Tom Fischer',   email: 'tom@email.de',     tracking: '223344556677', delivery: '28.03.2026',  problem: 'Blutdruckmessgerät Fehlercode E3. Supplier hat Ersatz genehmigt.' },
  { dot: '#E5993E', id: '#DE-1022', shop: 'Heimwert',        desc: 'Rücksendungs-Deadline in 3 Tagen',         status: 'Return-Risiko',        sDot: '#E5993E', sBg: '#FEF7EC', sColor: '#E5993E', sla: '—',       slaLate: false, carrier: 'DPD',    last: 'vor 6h',      cta: 'Re-Delivery',           type: 'exception', customer: 'Sandra Lange',  email: 'sandra@email.de',  tracking: '334455667788', delivery: 'Ausstehend', problem: 'Paket im lokalen DPD-Warehouse. Deadline: 3 Tage, sonst Vernichtung.' },
  { dot: '#8898AA', id: '#DE-1071', shop: 'Klair Shop',      desc: 'Zugestellt',                               status: 'Gelöst',               sDot: '#0CBF64', sBg: '#EEFBF4', sColor: '#0CBF64', sla: 'Pünktlich',slaLate: false, carrier: 'DHL',    last: 'vor 1 Tag',   cta: null,                    type: 'order',     customer: 'Klaus Bauer',   email: 'klaus@email.de',   tracking: '445566778899', delivery: '04.04.2026',  problem: 'Zugestellt. Keine offenen Aktionen.' },
];

const TYPE_OPTS   = ['Alle Typen', 'Order', 'Exception', 'Claim', 'SLA'];
const STATUS_OPTS = ['Alle Status', 'Pickup Required', 'SLA-Verstoß', 'Adressproblem', 'Defekt offen', 'Claim in Bearbeitung', 'Return-Risiko', 'Gelöst'];
const SHOP_OPTS   = ['Alle Shops', 'Shower Store', 'Klair Shop', 'Heimwert', 'Blood Pressure'];
const SLA_OPTS    = ['Alle SLA', 'Überfällig', 'Pünktlich'];

const PILLS = [
  { key: null,        label: 'Alle',        count: 142 },
  { key: 'exception', label: 'Exceptions',  count: 7   },
  { key: 'claim',     label: 'Claims',      count: 3   },
  { key: 'sla',       label: 'SLA-Verstoß', count: 9   },
  { key: 'queue',     label: 'Action Queue',count: 12  },
];

export default function SupplierBoard({ quickFilter, setQuickFilter }) {
  const [search, setSearch]   = useState('');
  const [typeF, setTypeF]     = useState('Alle Typen');
  const [statusF, setStatusF] = useState('Alle Status');
  const [shopF, setShopF]     = useState('Alle Shops');
  const [slaF, setSlaF]       = useState('Alle SLA');
  const [activePill, setActivePill] = useState(null);
  const [drawer, setDrawer]   = useState(null);

  useEffect(() => {
    if (quickFilter !== undefined) setActivePill(quickFilter);
  }, [quickFilter]);

  const setPill = (k) => {
    setActivePill(k);
    if (setQuickFilter) setQuickFilter(k);
  };

  const filtered = ALL_CASES.filter(c => {
    const q = search.toLowerCase();
    if (q && !c.id.toLowerCase().includes(q) && !c.desc.toLowerCase().includes(q) && !c.shop.toLowerCase().includes(q)) return false;
    if (typeF !== 'Alle Typen' && c.type !== typeF.toLowerCase()) return false;
    if (statusF !== 'Alle Status' && c.status !== statusF) return false;
    if (shopF !== 'Alle Shops' && c.shop !== shopF) return false;
    if (slaF === 'Überfällig' && !c.slaLate) return false;
    if (slaF === 'Pünktlich' && c.slaLate) return false;
    if (activePill && activePill !== 'queue' && c.type !== activePill) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <div style={{ height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#0A2540' }}>Operations-Board</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={btnSecondary}>Export</button>
            <button style={btnPrimary}>+ Neuer Case</button>
          </div>
        </div>

        {/* KPI Row */}
        <div style={{ padding: '14px 28px', borderBottom: '1px solid #E3E3E0', display: 'flex', alignItems: 'center', gap: 28, flexShrink: 0, flexWrap: 'wrap' }}>
          <KPI n="142" label="Aktive Orders" nc="#0A2540" />
          <Div /><KPI n="9" label="SLA-Verstöße" nc="#DF1B41" />
          <Div /><KPI n="7" label="Offene Ausnahmen" nc="#E5993E" />
          <Div /><KPI n="3" label="Offene Claims" nc="#DF1B41" />
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '12px 28px', borderBottom: '1px solid #E3E3E0', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 180px', maxWidth: 280 }}>
              <Search size={13} strokeWidth={1.5} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#8898AA', pointerEvents: 'none' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Order-ID, Shop, Tracking..." style={{ width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '6px 10px 6px 27px', fontSize: 13, color: '#425466', outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <DD value={typeF}   opts={TYPE_OPTS}   set={setTypeF} />
            <DD value={statusF} opts={STATUS_OPTS} set={setStatusF} />
            <DD value={shopF}   opts={SHOP_OPTS}   set={setShopF} />
            <DD value={slaF}    opts={SLA_OPTS}    set={setSlaF} />
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {PILLS.map(p => {
              const on = activePill === p.key;
              return (
                <button key={String(p.key)} onClick={() => setPill(p.key)} style={{ height: 26, padding: '0 10px', border: `1px solid ${on ? '#635BFF' : '#E3E3E0'}`, borderRadius: 4, background: on ? '#F0EEFF' : '#F6F8FA', color: on ? '#635BFF' : '#697386', fontSize: 12, cursor: 'pointer', fontWeight: on ? 600 : 400 }}>
                  {p.label} {p.count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
              <tr style={{ background: '#F6F8FA' }}>
                {['', 'Case-ID', 'Shop', 'Beschreibung', 'Status', 'SLA', 'Carrier', 'Letzte Aktivität', 'Aktion'].map(h => (
                  <th key={h} style={{ textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 14px', height: 36, borderBottom: '1px solid #E3E3E0', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} onClick={() => setDrawer(c)} style={{ height: 52, borderBottom: '1px solid #EDEDEB', cursor: 'pointer', background: '#fff' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F6F8FA'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ padding: '0 14px', width: 28 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot }} />
                  </td>
                  <td style={{ ...td, fontWeight: 600, color: '#0A2540', whiteSpace: 'nowrap' }}>{c.id}</td>
                  <td style={td}>{c.shop}</td>
                  <td style={{ ...td, maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.desc}</td>
                  <td style={td}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: c.sBg, color: c.sColor, padding: '3px 8px', borderRadius: 4, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.sDot, flexShrink: 0 }} />
                      {c.status}
                    </span>
                  </td>
                  <td style={{ ...td, color: c.slaLate ? '#DF1B41' : '#8898AA', fontWeight: c.slaLate ? 600 : 400, whiteSpace: 'nowrap' }}>{c.sla}</td>
                  <td style={{ ...td, color: '#697386' }}>{c.carrier}</td>
                  <td style={{ ...td, color: '#8898AA', whiteSpace: 'nowrap' }}>{c.last}</td>
                  <td style={td} onClick={e => e.stopPropagation()}>
                    {c.cta ? <button style={{ background: 'none', border: 'none', color: '#635BFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}>{c.cta} →</button>
                      : <span style={{ color: '#D1D5DB' }}>—</span>}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: '#8898AA', fontSize: 13 }}>Keine Cases gefunden</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {drawer && <CaseDrawer c={drawer} onClose={() => setDrawer(null)} />}
    </div>
  );
}

function KPI({ n, label, nc }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
      <span style={{ fontSize: 22, fontWeight: 700, color: nc, lineHeight: 1 }}>{n}</span>
      <span style={{ fontSize: 13, color: '#697386' }}>{label}</span>
    </div>
  );
}
function Div() { return <div style={{ width: 1, height: 24, background: '#E3E3E0', flexShrink: 0 }} />; }
function DD({ value, opts, set }) {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <select value={value} onChange={e => set(e.target.value)} style={{ appearance: 'none', border: '1px solid #E3E3E0', borderRadius: 6, padding: '6px 24px 6px 10px', fontSize: 13, color: '#425466', background: '#fff', cursor: 'pointer', outline: 'none' }}>
        {opts.map(o => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={12} strokeWidth={1.5} style={{ position: 'absolute', right: 7, pointerEvents: 'none', color: '#8898AA' }} />
    </div>
  );
}

const btnPrimary   = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnSecondary = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 14px', fontSize: 13, cursor: 'pointer' };
const td = { padding: '0 14px', fontSize: 13, color: '#425466', verticalAlign: 'middle' };