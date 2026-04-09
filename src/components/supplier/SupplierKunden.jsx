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

function KCard({ card, urgent, warning, children }) {
  const border = urgent ? '3px solid #DF1B41' : warning ? '3px solid #E5993E' : undefined;
  return (
    <div style={{ background: '#fff', border: '1px solid #E3E3E0', borderLeft: border || '1px solid #E3E3E0', borderRadius: 8, padding: 14, cursor: 'pointer', opacity: card?.done ? 0.6 : 1 }}>
      {children}
    </div>
  );
}

const COLS = [
  {
    title: 'Zu senden', count: '2', countStyle: {},
    addBtn: 'Nachricht erstellen',
    cards: [
      { id: '#DE-1070', badge: { t: 'neu', l: 'Neu' },   shop: 'Klair Shop · Javier Rubio',   desc: 'Pickup-Erinnerung — DHL Hannover, Frist läuft', pill: { t: 'warn', l: 'Pickup Required' }, cta: { p: true, l: 'Senden' }, urgent: true },
      { id: '#DE-1022', badge: { t: 'neu', l: 'Neu' },   shop: 'Heimwert · Reinhard Johnson', desc: 'Return-Warnung — Deadline 08.04., bitte Adresse bestätigen', pill: { t: 'warn', l: 'Return-Risiko' }, cta: { p: true, l: 'Senden' }, warning: true },
    ],
  },
  {
    title: 'Email gesendet', count: '2', countStyle: {},
    cards: [
      { id: '#DE-1304', badge: { t: 'neu', l: 'heute' },    shop: 'Blood Pressure · Andreas Hilbig', desc: 'Versandbestätigung gesendet — 5 fehlende Filter werden nachgeschickt', pill: { t: 'info', l: 'Auto-Mail' }, right: '05.04. 09:14' },
      { id: '#DE-1282', badge: { t: 'neu', l: 'gestern' },  shop: 'Shower Store · Ute Laun',         desc: 'Ersatz unterwegs — Tracking 00340435061917726451',                   pill: { t: 'ok',   l: 'Ersatz'    }, right: '04.04. 11:30' },
    ],
  },
  {
    title: 'Wartet auf Antwort', count: '3', countStyle: { background: '#FEF7EC', color: '#E5993E' },
    cards: [
      { id: '#DE-1044', badge: { t: 'err',  l: '3 Tage' }, shop: 'Heimwert · Manfred Traber',       desc: 'Adresskorrektur angefragt — noch keine Antwort',  pill: { t: 'err',  l: 'Überfällig' }, cta: { p: false, l: 'Erinnern' }, urgent: true },
      { id: '#DE-1048', badge: { t: 'warn', l: '2 Tage' }, shop: 'Blood Pressure · Ulrich Demberger', desc: 'Video-Beweis angefordert (Fehlercode E3)',        pill: { t: 'warn', l: 'Warte'      }, cta: { p: false, l: 'Erinnern' }, warning: true },
      { id: '#DE-1441', badge: { t: 'neu',  l: '1 Tag'  }, shop: 'Heimwert · SD-Karte defekt',      desc: 'Ersatz oder Teilerstattung — Kundenwunsch offen', pill: { t: 'info', l: 'Entscheidung' } },
    ],
  },
  {
    title: 'Antwort erhalten', count: '2', countStyle: { background: '#EFF4FE', color: '#367CED' },
    cards: [
      { id: '#DE-1485', badge: { t: 'neu', l: 'heute' },   shop: 'Blood Pressure · Antwort erhalten', desc: 'Kunde hat fehlende Teile bestätigt — Nachsendung kann beauftragt werden', pill: { t: 'ok', l: 'Bereit' }, cta: { p: true, l: 'Weiter →' } },
      { id: '#DE-1553', badge: { t: 'neu', l: 'gestern' }, shop: 'Klair Shop · Neue Adresse',         desc: 'Kunde hat korrekte Adresse gesendet — an Supplier weitergeben',            pill: { t: 'ok', l: 'Bereit' }, cta: { p: true, l: 'Weiter →' } },
    ],
  },
  {
    title: 'Erledigt', count: '8', countStyle: {},
    cards: [
      { id: '#DE-1296', badge: { t: 'neu', l: 'heute' },   shop: 'Klair Shop · Claudia Lauen',  desc: 'Ersatz-Bestätigung gesendet',         pill: { t: 'ok', l: 'Erledigt' }, done: true },
      { id: '#DE-1461', badge: { t: 'neu', l: 'gestern' }, shop: 'Heimwert · Brigitta Wimmer', desc: 'Refund bestätigt und kommuniziert',    pill: { t: 'ok', l: 'Erledigt' }, done: true },
    ],
  },
];

export default function SupplierKunden() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={topbar}>
        <div><div style={h1}>Kunden Nachrichten</div><div style={sub}>Kommunikation mit Kunden — was wartet, was ist offen</div></div>
        <button style={btnP}>+ Neue Nachricht</button>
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