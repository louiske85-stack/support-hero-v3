import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';

function confColor(c) {
  const n = parseInt(c);
  if (n >= 85) return '#0CBF64';
  if (n >= 60) return '#E5993E';
  return '#DF1B41';
}

const STATUS_STYLE = {
  'Auto-Send': { bg: '#EEFBF4', color: '#0CBF64' },
  'Entwurf':   { bg: '#FEF7EC', color: '#E5993E' },
  'Eskaliert': { bg: '#FDF0F2', color: '#DF1B41' },
};

const TICKETS = [
  { order: '#1070', subject: 'Wo ist mein Paket?',       status: 'Auto-Send', conf: '94%', time: 'vor 2h' },
  { order: '#1055', subject: 'Defektes Produkt',         status: 'Entwurf',   conf: '71%', time: 'vor 3h' },
  { order: '#1044', subject: 'Adresse ändern',           status: 'Eskaliert', conf: '48%', time: 'vor 4h' },
  { order: '#1071', subject: 'Danke Nachricht',          status: 'Auto-Send', conf: '98%', time: 'gestern' },
  { order: '#1052', subject: 'Rückerstattung anfragen',  status: 'Entwurf',   conf: '65%', time: 'gestern' },
];

export default function SupplierOverview({ onNavigate }) {
  const [banner, setBanner] = useState(true);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', color: '#425466', fontSize: 14 }}>
      {/* BANNER */}
      {banner && (
        <div style={{ background: '#FEF3CD', border: '1px solid #F6D860', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
          <span style={{ fontSize: 14, color: '#6B4C00', flex: 1 }}>
            7 offene Ausnahmen erfordern sofortige Aktion.
            <a href="#" style={{ color: '#635BFF', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', marginLeft: 4 }}>Jetzt ansehen →</a>
          </span>
          <button onClick={() => setBanner(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8898AA', fontSize: 18, lineHeight: 1, padding: '0 4px' }}>×</button>
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        {/* TITLE */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0A2540', margin: 0 }}>Supplier Übersicht</h1>
        </div>

        {/* SECTION: LEISTUNG */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={sTitle}>Leistung</span>
            <a href="#" style={sLink}><TrendingUp size={14} strokeWidth={1.5} />Analysen anzeigen</a>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div style={perfCard}>
              <div style={{ fontSize: 13, color: '#697386', marginBottom: 16 }}>Pakete &amp; Lieferung</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)' }}>
                {[['Aktive Orders', '142', '#0A2540'], ['SLA-Verstöße', '9', '#DF1B41'], ['Ø Lieferzeit', '14.2 Tage', '#0A2540']].map(([lbl, val, clr]) => (
                  <div key={lbl} style={{ paddingRight: 24 }}>
                    <div style={{ fontSize: 12, color: '#697386', marginBottom: 8 }}>{lbl}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: clr, lineHeight: 1 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={perfCard}>
              <div style={{ fontSize: 13, color: '#697386', marginBottom: 16 }}>Offene Fälle</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)' }}>
                {[['Ausnahmen', '7', '#E5993E'], ['Wartet auf Kunden', '5', '#E5993E'], ['Wartet auf Supplier', '4', '#635BFF']].map(([lbl, val, clr]) => (
                  <div key={lbl} style={{ paddingRight: 24 }}>
                    <div style={{ fontSize: 12, color: '#697386', marginBottom: 8 }}>{lbl}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: clr, lineHeight: 1 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={perfSmall}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#697386', marginBottom: 6 }}>Pickup Required</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: '#DF1B41' }}>3</span>
                  <span style={{ fontSize: 12, color: '#697386' }}>Pakete warten auf Abholung — Frist läuft</span>
                </div>
              </div>
              <a href="#" style={aLink}>Kunden benachrichtigen →</a>
            </div>
            <div style={perfSmall}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#697386', marginBottom: 6 }}>Return-Risiko</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: '#E5993E' }}>2</span>
                  <span style={{ fontSize: 12, color: '#697386' }}>Pakete drohen zurückgesendet zu werden</span>
                </div>
              </div>
              <a href="#" style={aLink}>Deadlines ansehen →</a>
            </div>
          </div>
        </div>

        {/* SECTION: SUPPLIER-STATUS */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={sTitle}>Supplier-Status</span>
            <a onClick={() => onNavigate('paket')} style={{ ...sLink, cursor: 'pointer' }}>Alle Pakete ansehen →</a>
          </div>

          <div style={{ background: '#F6F8FA', borderRadius: 12, padding: '28px', display: 'flex', alignItems: 'center', gap: 28, marginBottom: 12 }}>
            <div style={{ flexShrink: 0 }}>
              <svg width="110" height="70" viewBox="0 0 110 70">
                <path d="M12 62 A43 43 0 0 1 98 62" fill="none" stroke="#E3E3E0" strokeWidth="9" strokeLinecap="round"/>
                <path d="M12 62 A43 43 0 0 1 98 62" fill="none" stroke="#0CBF64" strokeWidth="9" strokeLinecap="round"
                  strokeDasharray="134.9" strokeDashoffset="27.0"/>
                <text x="55" y="52" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0A2540" fontFamily="-apple-system,sans-serif">80%</text>
                <text x="55" y="64" textAnchor="middle" fontSize="9" fill="#697386" fontFamily="-apple-system,sans-serif">pünktlich</text>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#0A2540', marginBottom: 6 }}>Lieferpünktlichkeit diese Woche</div>
              <div style={{ fontSize: 13, color: '#697386', lineHeight: 1.6, maxWidth: 420 }}>80% aller Sendungen wurden innerhalb der vereinbarten Lieferzeit zugestellt. 9 Orders überschreiten aktuell die SLA.</div>
            </div>
            <button onClick={() => onNavigate('paket')} style={btnAdd}>Pakete ansehen</button>
          </div>

          {[
            { icon: '⚠', title: 'Ausnahmen — sofortige Aktion', desc: '3 Pickup Required · 2 Adressproblem · 2 Return-Risiko', right: <span style={{ fontSize: 12, fontWeight: 600, color: '#E5993E' }}>7 offen</span>, btn: 'Ansehen', nav: 'paket' },
            { icon: '💬', title: 'Wartet auf Supplier-Antwort', desc: '4 offene Anfragen · 1 über 48h ohne Antwort', right: <span style={{ fontSize: 12, fontWeight: 600, color: '#DF1B41' }}>1 überfällig</span>, btn: 'WhatsApp', nav: 'lieferant' },
            { icon: '❤', title: 'Defekte & Claims', desc: '3 offene Claims · 5 in Bearbeitung · Ø 2.3 Tage Lösungszeit', right: <span style={{ fontSize: 12, color: '#697386' }}>8 gesamt</span>, btn: 'Ansehen', nav: 'paket' },
          ].map((row, i) => (
            <div key={i} style={{ background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#F6F8FA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{row.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>{row.title}</div>
                <div style={{ fontSize: 12, color: '#697386', marginTop: 2 }}>{row.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                {row.right}
                <button onClick={() => onNavigate(row.nav)} style={btnManage}>{row.btn}</button>
              </div>
            </div>
          ))}
        </div>

        {/* SECTION: LETZTE TICKETS */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={sTitle}>Letzte Tickets</span>
            <a href="#" style={sLink}>Alle anzeigen →</a>
          </div>
          <div style={{ border: '1px solid #E3E3E0', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#F6F8FA', borderBottom: '1px solid #E3E3E0' }}>
                  {['Order', 'Betreff', 'KI-Entscheidung', 'Confidence', 'Zeit'].map(h => (
                    <th key={h} style={{ padding: '11px 18px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TICKETS.map((t, i) => {
                  const ss = STATUS_STYLE[t.status] || { bg: '#F6F8FA', color: '#8898AA' };
                  return (
                    <tr key={i} style={{ borderBottom: i < TICKETS.length - 1 ? '1px solid #EDEDEB' : 'none', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#F6F8FA'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                      <td style={{ padding: '0 18px', height: 54, verticalAlign: 'middle', fontWeight: 600, color: '#635BFF' }}>{t.order}</td>
                      <td style={{ padding: '0 18px', height: 54, verticalAlign: 'middle', color: '#0A2540' }}>{t.subject}</td>
                      <td style={{ padding: '0 18px', height: 54, verticalAlign: 'middle' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 4, background: ss.bg, color: ss.color, fontSize: 12, fontWeight: 500 }}>
                          <span style={{ width: 5, height: 5, borderRadius: '50%', background: ss.color }} />
                          {t.status}
                        </span>
                      </td>
                      <td style={{ padding: '0 18px', height: 54, verticalAlign: 'middle', fontWeight: 600, color: confColor(t.conf) }}>{t.conf}</td>
                      <td style={{ padding: '0 18px', height: 54, verticalAlign: 'middle', fontSize: 12, color: '#8898AA' }}>{t.time}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const sTitle    = { fontSize: 18, fontWeight: 700, color: '#0A2540' };
const sLink     = { fontSize: 13, color: '#635BFF', fontWeight: 500, cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 };
const aLink     = { color: '#635BFF', fontSize: 12, fontWeight: 500, cursor: 'pointer', flexShrink: 0, textDecoration: 'none' };
const perfCard  = { background: '#F6F8FA', borderRadius: 12, padding: '20px 24px' };
const perfSmall = { background: '#F6F8FA', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 };
const btnAdd    = { background: '#635BFF', color: '#fff', border: 'none', borderRadius: 8, padding: '0 20px', height: 38, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 };
const btnManage = { background: '#fff', color: '#425466', border: '1px solid #E3E3E0', borderRadius: 8, padding: '0 14px', height: 32, fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' };