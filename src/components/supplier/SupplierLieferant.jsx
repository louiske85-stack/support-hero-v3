import React from 'react';

const S = {
  ok:   { bg: '#EEFBF4', color: '#0CBF64' },
  warn: { bg: '#FEF7EC', color: '#E5993E' },
  err:  { bg: '#FDF0F2', color: '#DF1B41' },
  info: { bg: '#EFF4FE', color: '#367CED' },
  neu:  { bg: '#F6F8FA', color: '#697386' },
};

function Pill({ type, children }) {
  const s = S[type];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, background: s.bg, color: s.color, fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
      {children}
    </span>
  );
}

function DaysBadge({ type, children }) {
  const s = S[type] || S.neu;
  return <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 3, background: s.bg, color: s.color }}>{children}</span>;
}

const COLS = [
  {
    title: 'Zu melden', count: '2', countStyle: {},
    addBtn: 'Manuell melden',
    cards: [
      { id: '#DE-1055', badge: { t: 'neu', l: 'Neu' }, shop: 'Shower Store · Defekt',  desc: 'Halterung gebrochen — Foto liegt vor, Ersatz beantragen', pill: { t: 'err',  l: 'Defekt'      }, cta: { p: true,  l: 'Senden' }, urgent: true },
      { id: '#DE-1553', badge: { t: 'neu', l: 'Neu' }, shop: 'Klair Shop · Adresse',   desc: 'Neue Adresse vom Kunden erhalten — an Supplier für Re-Delivery', pill: { t: 'info', l: 'Re-Delivery' }, cta: { p: true,  l: 'Senden' } },
    ],
  },
  {
    title: 'Gesendet', count: '2', countStyle: {},
    cards: [
      { id: '#DE-1070', badge: { t: 'neu', l: 'heute' },   shop: 'Klair Shop · Pickup',  desc: 'Pickup-Status bestätigt — Kunde benachrichtigt',   pill: { t: 'warn', l: 'Pickup'  }, right: '09:16' },
      { id: '#DE-1044', badge: { t: 'neu', l: 'heute' },   shop: 'Heimwert · Adresse',   desc: 'Adresskorrektur angefragt — warten auf Kunden',    pill: { t: 'warn', l: 'Adresse' }, right: '10:25' },
    ],
  },
  {
    title: 'Wartet auf Antwort', count: '3', countStyle: { background: '#FEF7EC', color: '#E5993E' },
    cards: [
      { id: '#DE-1048', badge: { t: 'err',  l: '4 Tage' }, shop: 'Blood Pressure · Defekt', desc: 'Defekt gemeldet — Supplier antwortet nicht. Refund oder Ersatz?', pill: { t: 'err',  l: 'Überfällig'  }, cta: { p: false, l: 'Erinnern' }, urgent: true },
      { id: '#DE-1304', badge: { t: 'warn', l: '2 Tage' }, shop: 'Blood Pressure · Nachsendung', desc: '5 fehlende Filter — Tracking-Nummer ausstehend', pill: { t: 'warn', l: 'Tracking offen' }, cta: { p: false, l: 'Erinnern' }, warning: true },
      { id: '#DE-1052', badge: { t: 'warn', l: '1 Tag'  }, shop: 'Klair Shop · Lost',       desc: 'Kein Tracking-Update — Resend oder Refund?',      pill: { t: 'err',  l: 'Kein Update'  } },
    ],
  },
  {
    title: 'Antwort erhalten', count: '2', countStyle: { background: '#EFF4FE', color: '#367CED' },
    cards: [
      { id: '#DE-1360', badge: { t: 'neu', l: 'heute' },   shop: 'Heimwert · Resend',      desc: 'Tracking erhalten: YT2608900100132482 — Kunde benachrichtigen', pill: { t: 'ok', l: 'Tracking da' }, cta: { p: true, l: 'Weiter →' } },
      { id: '#DE-1296', badge: { t: 'neu', l: 'gestern' }, shop: 'Klair Shop · Nachsendung', desc: 'Tracking: 00340434516172893192 — 5 Filter unterwegs',           pill: { t: 'ok', l: 'Tracking da' }, cta: { p: true, l: 'Weiter →' } },
    ],
  },
  {
    title: 'Abgeschlossen', count: '11', countStyle: {},
    cards: [
      { id: '#DE-1201', badge: { t: 'neu', l: 'gestern' }, shop: 'Klair Shop · Ersatz', desc: 'Duschkopf ersetzt — Tracking 00340435061901707497', pill: { t: 'ok', l: 'Erledigt' }, done: true },
      { id: '#DE-1461', badge: { t: 'neu', l: '30.03.'  }, shop: 'Heimwert · Refund',   desc: 'Refund genehmigt und registriert',                   pill: { t: 'ok', l: 'Erledigt' }, done: true },
    ],
  },
];

export default function SupplierLieferant() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={topbar}>
        <div><div style={h1}>Lieferanten Kontakt</div><div style={sub}>WhatsApp Supplier-Gruppe — was gesendet, was wartet</div></div>
        <button style={btnP}>+ An Supplier senden</button>
      </div>
      <div style={{ flex: 1, overflowX: 'auto', padding: '20px 28px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        {COLS.map(col => (
          <div key={col.title} style={{ width: 260, flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#697386', textTransform: 'uppercase', letterSpacing: '.06em' }}>{col.title}</span>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 7px', borderRadius: 10, background: '#F6F8FA', color: '#697386', ...col.countStyle }}>{col.count}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {col.cards.map(card => (
                <div key={card.id} style={{ background: '#fff', border: `1px solid #E3E3E0`, borderLeft: card.urgent ? '3px solid #DF1B41' : card.warning ? '3px solid #E5993E' : '1px solid #E3E3E0', borderRadius: 8, padding: 14, cursor: 'pointer', opacity: card.done ? 0.6 : 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#0A2540' }}>{card.id}</span>
                    <DaysBadge type={card.badge.t}>{card.badge.l}</DaysBadge>
                  </div>
                  <div style={{ fontSize: 11, color: '#697386', marginTop: 2 }}>{card.shop}</div>
                  <div style={{ fontSize: 12, color: '#425466', lineHeight: 1.5, margin: '6px 0 10px' }}>{card.desc}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Pill type={card.pill.t}>{card.pill.l}</Pill>
                    {card.cta && (
                      <button style={{ height: card.cta.p ? 26 : 24, padding: '0 8px', border: card.cta.p ? 'none' : '1px solid #E3E3E0', borderRadius: 6, background: card.cta.p ? '#635BFF' : '#fff', color: card.cta.p ? '#fff' : '#425466', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>{card.cta.l}</button>
                    )}
                    {card.right && <span style={{ fontSize: 11, color: '#8898AA' }}>{card.right}</span>}
                  </div>
                </div>
              ))}
            </div>
            {col.addBtn && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 12px', borderRadius: 8, border: '1px dashed #E3E3E0', cursor: 'pointer', fontSize: 12, color: '#8898AA', marginTop: 8 }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                {col.addBtn}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const topbar = { height: 64, borderBottom: '1px solid #E3E3E0', padding: '0 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 };
const h1     = { fontSize: 16, fontWeight: 600, color: '#0A2540' };
const sub    = { fontSize: 12, color: '#697386', marginTop: 1 };
const btnP   = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 6, padding: '0 14px', height: 34, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };