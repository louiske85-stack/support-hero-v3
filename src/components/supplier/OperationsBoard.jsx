import React, { useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import CaseDrawer from './CaseDrawer';

const ALL_CASES = [
  { id: '#DE-1070', shop: 'Klair Shop', desc: 'Pickup erforderlich — DHL Hannover', status: 'Pickup Required', statusDot: '#E5993E', statusBg: '#FEF7EC', statusColor: '#E5993E', sla: '+0 Tage', slaLate: false, carrier: 'DHL', lastActivity: 'vor 2h', cta: 'Kunden benachrichtigen →', type: 'exception', dot: '#E5993E', typLabel: 'Exception', customer: 'Anna Schmidt', email: 'anna.schmidt@email.de', tracking: '987123456789', deliveryDate: '02.04.2026', detail: 'Paket liegt bei DHL-Station Hannover. Frist: 2–4 Tage. Danach Rücksendung ans Warehouse. Kunden müssen selbst abholen.' },
  { id: '#DE-1069', shop: 'Shower Store', desc: 'In Transit seit 16 Tagen', status: 'SLA-Verstoß', statusDot: '#DF1B41', statusBg: '#FDF0F2', statusColor: '#DF1B41', sla: '+4 Tage', slaLate: true, carrier: 'DHL', lastActivity: 'vor 5h', cta: 'Details →', type: 'order', dot: '#D1D5DB', typLabel: 'Order', customer: 'Max Müller', email: 'max.mueller@email.de', tracking: '003404512345', deliveryDate: 'Ausstehend', detail: 'Order seit 16 Tagen unterwegs. Vereinbarte Lieferzeit: 12 Tage. Aktuell: DHL In Transit.' },
  { id: '#DE-1055', shop: 'Shower Store', desc: 'Halterung gebrochen — Foto vorhanden', status: 'Defekt offen', statusDot: '#DF1B41', statusBg: '#FDF0F2', statusColor: '#DF1B41', sla: '—', slaLate: false, carrier: 'DHL', lastActivity: 'vor 1 Tag', cta: 'An WhatsApp →', type: 'claim', dot: '#DF1B41', typLabel: 'Claim', customer: 'Julia Braun', email: 'julia.braun@email.de', tracking: '112233445566', deliveryDate: '01.04.2026', detail: 'Halterung des Duschkopfes bei Lieferung gebrochen. 2 Fotos angehängt. Wartet auf Supplier-Freigabe.' },
  { id: '#DE-1044', shop: 'Heimwert', desc: 'Falsche Adresse — wartet auf Korrektur', status: 'Adressproblem', statusDot: '#E5993E', statusBg: '#FEF7EC', statusColor: '#E5993E', sla: '+1 Tag', slaLate: true, carrier: 'Hermes', lastActivity: 'vor 3h', cta: 'Nachfassen →', type: 'exception', dot: '#E5993E', typLabel: 'Exception', customer: 'Peter Koch', email: 'peter.koch@email.de', tracking: '556677889900', deliveryDate: 'Ausstehend', detail: 'Zustellung fehlgeschlagen. Hermes wartet auf korrigierte Adresse + Telefonnummer.' },
  { id: '#DE-1052', shop: 'Klair Shop', desc: 'Kein Tracking-Update seit 7 Tagen', status: 'SLA-Verstoß', statusDot: '#DF1B41', statusBg: '#FDF0F2', statusColor: '#DF1B41', sla: '+7 Tage', slaLate: true, carrier: 'Hermes', lastActivity: 'vor 2 Tagen', cta: 'Eskalieren →', type: 'order', dot: '#D1D5DB', typLabel: 'Order', customer: 'Lisa Weber', email: 'lisa.weber@email.de', tracking: '998877665544', deliveryDate: 'Ausstehend', detail: 'Letzte Tracking-Aktivität vor 7 Tagen. Hermes gibt keine Auskunft. Verlustmeldung empfohlen.' },
  { id: '#DE-1048', shop: 'Blood Pressure', desc: 'Fehlercode E3 — Supplier antwortet', status: 'Claim in Bearbeitung', statusDot: '#367CED', statusBg: '#EFF4FE', statusColor: '#367CED', sla: '—', slaLate: false, carrier: 'DHL', lastActivity: 'vor 4h', cta: 'Draft Order →', type: 'claim', dot: '#DF1B41', typLabel: 'Claim', customer: 'Tom Fischer', email: 'tom.fischer@email.de', tracking: '223344556677', deliveryDate: '28.03.2026', detail: 'Blutdruckmessgerät zeigt Fehlercode E3 beim Start. Supplier hat Ersatz genehmigt.' },
  { id: '#DE-1022', shop: 'Heimwert', desc: 'Rücksendungs-Deadline in 3 Tagen', status: 'Return-Risiko', statusDot: '#367CED', statusBg: '#EFF4FE', statusColor: '#367CED', sla: '—', slaLate: false, carrier: 'DPD', lastActivity: 'vor 6h', cta: 'Re-Delivery →', type: 'exception', dot: '#E5993E', typLabel: 'Exception', customer: 'Sandra Lange', email: 'sandra.lange@email.de', tracking: '334455667788', deliveryDate: 'Ausstehend', detail: 'Paket im lokalen DPD-Warehouse. Deadline für Re-Delivery: 3 Tage. Sonst: Vernichtung.' },
  { id: '#DE-1071', shop: 'Klair Shop', desc: 'Zugestellt', status: 'Gelöst', statusDot: '#0CBF64', statusBg: '#EEFBF4', statusColor: '#0CBF64', sla: 'Pünktlich', slaLate: false, carrier: 'DHL', lastActivity: 'vor 1 Tag', cta: null, type: 'order', dot: '#D1D5DB', typLabel: 'Order', customer: 'Klaus Bauer', email: 'klaus.bauer@email.de', tracking: '445566778899', deliveryDate: '04.04.2026', detail: 'Order wurde pünktlich zugestellt. Keine offenen Aktionen.' },
];

const TYPE_OPTS   = ['Alle Typen', 'Order', 'Exception', 'Claim'];
const STATUS_OPTS = ['Alle Status', 'Pickup Required', 'SLA-Verstoß', 'Adressproblem', 'Defekt offen', 'Claim in Bearbeitung', 'Return-Risiko', 'Gelöst'];
const SHOP_OPTS   = ['Alle Shops', 'Shower Store', 'Klair Shop', 'Heimwert', 'Blood Pressure'];
const SLA_OPTS    = ['Alle SLA', 'Überfällig', 'Pünktlich'];

export default function OperationsBoard() {
  const [search, setSearch]       = useState('');
  const [typeF, setTypeF]         = useState('Alle Typen');
  const [statusF, setStatusF]     = useState('Alle Status');
  const [shopF, setShopF]         = useState('Alle Shops');
  const [slaF, setSlaF]           = useState('Alle SLA');
  const [drawer, setDrawer]       = useState(null);

  const filtered = ALL_CASES.filter(c => {
    const q = search.toLowerCase();
    if (q && !c.id.toLowerCase().includes(q) && !c.desc.toLowerCase().includes(q) && !c.shop.toLowerCase().includes(q)) return false;
    if (typeF !== 'Alle Typen' && c.typLabel !== typeF) return false;
    if (statusF !== 'Alle Status' && c.status !== statusF) return false;
    if (shopF !== 'Alle Shops' && c.shop !== shopF) return false;
    if (slaF === 'Überfällig' && !c.slaLate) return false;
    if (slaF === 'Pünktlich' && c.slaLate) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* KPI Bar */}
        <div style={{ display: 'flex', gap: 28, padding: '14px 28px', borderBottom: '1px solid #E3E3E0', alignItems: 'center', flexWrap: 'wrap' }}>
          <KPI value="142" label="Aktive Orders" color="#0A2540" />
          <Divider />
          <KPI value="9" label="SLA-Verstöße" color="#DF1B41" />
          <Divider />
          <KPI value="7" label="Offene Ausnahmen" color="#E5993E" />
          <Divider />
          <KPI value="3" label="Offene Claims" color="#DF1B41" />
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: 8, padding: '12px 28px', borderBottom: '1px solid #E3E3E0', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
            <Search size={13} strokeWidth={1.5} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#8898AA', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suche…" style={{ width: '100%', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 10px 7px 28px', fontSize: 13, color: '#425466', outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <Dropdown value={typeF}   options={TYPE_OPTS}   onChange={setTypeF} />
          <Dropdown value={statusF} options={STATUS_OPTS} onChange={setStatusF} />
          <Dropdown value={shopF}   options={SHOP_OPTS}   onChange={setShopF} />
          <Dropdown value={slaF}    options={SLA_OPTS}    onChange={setSlaF} />
          <div style={{ flex: 1 }} />
          <button style={btnPrimary}>+ Neuer Case</button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
            <thead>
              <tr style={{ background: '#F6F8FA' }}>
                {['', 'Case-ID', 'Shop', 'Beschreibung', 'Status', 'SLA', 'Carrier', 'Letzte Aktivität', 'Aktion'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} onClick={() => setDrawer(c)} style={{ borderBottom: '1px solid #F0F0EE', cursor: 'pointer', background: '#fff' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F6F8FA'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                  <td style={{ ...tdStyle, width: 28, textAlign: 'center' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot, margin: '0 auto' }} />
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#0A2540', whiteSpace: 'nowrap' }}>{c.id}</td>
                  <td style={{ ...tdStyle }}>{c.shop}</td>
                  <td style={{ ...tdStyle, maxWidth: 240, color: '#425466' }}>{c.desc}</td>
                  <td style={tdStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: c.statusBg, color: c.statusColor, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.statusDot, flexShrink: 0 }} />
                      {c.status}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, color: c.slaLate ? '#DF1B41' : '#8898AA', fontWeight: c.slaLate ? 600 : 400, whiteSpace: 'nowrap' }}>{c.sla}</td>
                  <td style={{ ...tdStyle, color: '#697386' }}>{c.carrier}</td>
                  <td style={{ ...tdStyle, color: '#8898AA', whiteSpace: 'nowrap' }}>{c.lastActivity}</td>
                  <td style={tdStyle} onClick={e => e.stopPropagation()}>
                    {c.cta ? <button style={ctaBtn}>{c.cta}</button> : <span style={{ color: '#D1D5DB' }}>—</span>}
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

      {drawer && <CaseDrawer case_={drawer} onClose={() => setDrawer(null)} />}
    </div>
  );
}

function KPI({ value, label, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
      <span style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 12, color: '#8898AA' }}>{label}</span>
    </div>
  );
}

function Divider() {
  return <div style={{ width: 1, height: 26, background: '#E3E3E0', flexShrink: 0 }} />;
}

function Dropdown({ value, options, onChange }) {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <select value={value} onChange={e => onChange(e.target.value)} style={{ appearance: 'none', border: '1px solid #E3E3E0', borderRadius: 6, padding: '7px 26px 7px 10px', fontSize: 13, color: '#425466', background: '#fff', cursor: 'pointer', outline: 'none' }}>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={12} strokeWidth={1.5} style={{ position: 'absolute', right: 8, pointerEvents: 'none', color: '#8898AA' }} />
    </div>
  );
}

const btnPrimary = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' };
const thStyle = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '10px 14px', borderBottom: '1px solid #E3E3E0' };
const tdStyle = { padding: '11px 14px', fontSize: 13, color: '#425466', verticalAlign: 'middle' };
const ctaBtn  = { background: 'none', border: 'none', color: '#635BFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' };