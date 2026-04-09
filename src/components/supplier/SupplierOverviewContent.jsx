import React from 'react';
import { TrendingUp, AlertTriangle, Clock, CheckCircle, Package, MessageSquare, Truck } from 'lucide-react';

const card = {
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};
const innerCard = {
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10,
};

function SectionHeader({ title, linkText, onLinkClick }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{title}</span>
      {linkText && (
        <button onClick={onLinkClick} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#645CFF', fontWeight: 400, padding: 0 }}>
          {linkText}
        </button>
      )}
    </div>
  );
}

function KpiCard({ label, value, color, sub }) {
  return (
    <div style={{ ...innerCard, padding: '16px 20px', flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: color || '#1E293B', lineHeight: 1, marginBottom: sub ? 4 : 0 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#94A3B8' }}>{sub}</div>}
    </div>
  );
}

function ExceptionRow({ icon, title, desc, badge, badgeColor, btnLabel, onBtn }) {
  return (
    <div style={{ ...innerCard, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{title}</div>
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{desc}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {badge && (
          <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 6, background: badgeColor + '18', color: badgeColor }}>
            {badge}
          </span>
        )}
        {btnLabel && (
          <button onClick={onBtn} style={{ border: '1px solid #E2E8F0', borderRadius: 8, background: '#fff', color: '#475569', fontSize: 12, fontWeight: 500, padding: '5px 12px', cursor: 'pointer' }}>
            {btnLabel}
          </button>
        )}
      </div>
    </div>
  );
}

const RECENT = [
  { order: '#DE-1070', subject: 'Pickup Required — DHL Hannover',    status: 'Offen',     statusColor: '#EF4444', time: 'vor 1h' },
  { order: '#DE-1304', subject: 'Versandbestätigung — 5 Filter',     status: 'Auto-Mail', statusColor: '#22C55E', time: 'vor 2h' },
  { order: '#DE-1044', subject: 'Adresskorrektur angefragt',         status: 'Wartet',    statusColor: '#F59E0B', time: 'vor 4h' },
  { order: '#DE-1282', subject: 'Ersatz unterwegs — Tracking OK',    status: 'Erledigt',  statusColor: '#94A3B8', time: 'gestern' },
  { order: '#DE-1048', subject: 'Video-Beweis angefordert (E3)',      status: 'Wartet',    statusColor: '#F59E0B', time: 'gestern' },
];

export default function SupplierOverviewContent({ onNavigate }) {
  return (
    <div style={{ fontFamily: 'inherit', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: 0 }}>Supplier Übersicht</h1>
          <p style={{ fontSize: 12, color: '#64748B', margin: '4px 0 0' }}>Lieferstatus, Ausnahmen und Kommunikation auf einen Blick.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
          <span style={{ fontSize: 12, color: '#64748B' }}>Aktiv</span>
        </div>
      </div>

      {/* Leistung */}
      <div style={{ ...card, padding: '20px 24px', marginBottom: 16 }}>
        <SectionHeader title="Leistung" linkText="Analysen anschauen" onLinkClick={() => {}} />
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          <KpiCard label="Aktive Orders"      value="142"       color="#1E293B" />
          <KpiCard label="SLA-Verstöße"       value="9"         color="#EF4444" />
          <KpiCard label="Ø Lieferzeit"       value="14.2 T"    color="#1E293B" />
          <KpiCard label="Pünktlichkeit"      value="80%"       color="#22C55E" sub="diese Woche" />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ ...innerCard, padding: '10px 16px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: '#334155' }}>Offene Ausnahmen: <span style={{ fontWeight: 700, color: '#EF4444' }}>7</span></span>
            <button onClick={() => onNavigate('pakete')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#645CFF', padding: 0 }}>Ansehen</button>
          </div>
          <div style={{ ...innerCard, padding: '10px 16px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: '#334155' }}>Wartet auf Supplier: <span style={{ fontWeight: 700, color: '#F59E0B' }}>4</span></span>
            <button onClick={() => onNavigate('komm')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#645CFF', padding: 0 }}>Schreiben</button>
          </div>
        </div>
      </div>

      {/* Ausnahmen */}
      <div style={{ ...card, padding: '20px 24px', marginBottom: 16 }}>
        <SectionHeader title="Ausnahmen — sofortige Aktion" linkText="Alle Pakete ansehen" onLinkClick={() => onNavigate('pakete')} />
        <ExceptionRow
          icon={<AlertTriangle size={16} color="#EF4444" strokeWidth={1.5} />}
          title="Pickup Required"
          desc="3 Pakete warten auf Abholung — Frist läuft"
          badge="3 offen"
          badgeColor="#EF4444"
          btnLabel="Kunden benachrichtigen"
          onBtn={() => onNavigate('komm')}
        />
        <ExceptionRow
          icon={<Package size={16} color="#F59E0B" strokeWidth={1.5} />}
          title="Return-Risiko"
          desc="2 Pakete drohen zurückgesendet zu werden"
          badge="2 offen"
          badgeColor="#F59E0B"
          btnLabel="Deadlines ansehen"
          onBtn={() => onNavigate('pakete')}
        />
        <ExceptionRow
          icon={<MessageSquare size={16} color="#645CFF" strokeWidth={1.5} />}
          title="Wartet auf Supplier-Antwort"
          desc="4 offene Anfragen · 1 über 48h ohne Antwort"
          badge="1 überfällig"
          badgeColor="#EF4444"
          btnLabel="WhatsApp"
          onBtn={() => onNavigate('komm')}
        />
        <ExceptionRow
          icon={<Truck size={16} color="#64748B" strokeWidth={1.5} />}
          title="Defekte & Claims"
          desc="3 offene Claims · 5 in Bearbeitung · Ø 2.3 Tage Lösungszeit"
          badge="8 gesamt"
          badgeColor="#64748B"
          btnLabel="Ansehen"
          onBtn={() => onNavigate('pakete')}
        />
      </div>

      {/* Letzte Fälle */}
      <div style={{ ...card, padding: '20px 24px' }}>
        <SectionHeader title="Letzte Fälle" linkText="Alle anzeigen" onLinkClick={() => onNavigate('pakete')} />
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
              {['Order', 'Betreff', 'Status', 'Zeit'].map(h => (
                <th key={h} style={{ padding: '0 0 10px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RECENT.map((r, i) => (
              <tr key={i} style={{ borderBottom: i < RECENT.length - 1 ? '1px solid #F8FAFC' : 'none' }}>
                <td style={{ padding: '11px 0', fontWeight: 600, color: '#645CFF' }}>{r.order}</td>
                <td style={{ padding: '11px 12px 11px 0', color: '#334155' }}>{r.subject}</td>
                <td style={{ padding: '11px 12px 11px 0' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 9px', borderRadius: 6, background: r.statusColor + '18', color: r.statusColor, fontSize: 12, fontWeight: 500 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: r.statusColor }} />
                    {r.status}
                  </span>
                </td>
                <td style={{ padding: '11px 0', fontSize: 12, color: '#94A3B8' }}>{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}