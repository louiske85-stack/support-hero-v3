import React, { useState } from 'react';
import WissenSection from './WissenSection';

/* ── Tiny link ── */
function TextLink({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        fontSize: 12, color: '#645CFF', fontWeight: 400,
      }}
    >
      {children}
    </button>
  );
}

/* ── Section header ── */
function SectionHeader({ title, linkText, onLinkClick }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{title}</span>
      {linkText && <TextLink onClick={onLinkClick}>{linkText}</TextLink>}
    </div>
  );
}

/* ── Stat ── */
function Stat({ label, value, color }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600, color: color || '#1E293B', lineHeight: 1 }}>{value}</div>
    </div>
  );
}

/* ── Card styles ── */
const insel = {
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};
const innerCard = {
  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10,
};

/* ── Help tooltip ── */
function HelpIcon({ tooltipItems }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <span
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        style={{
          width: 16, height: 16, borderRadius: '50%',
          border: `1px solid ${show ? '#94A3B8' : '#CBD5E1'}`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, color: '#94A3B8', cursor: 'pointer',
          transition: 'border-color 150ms',
          flexShrink: 0,
        }}
      >
        ?
      </span>
      {show && (
        <div style={{
          position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)',
          marginTop: 8, padding: 12, borderRadius: 8,
          background: '#FFFFFF', border: '1px solid #E2E8F0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxWidth: 280, width: 'max-content',
          zIndex: 50, animation: 'fadeIn 120ms ease-out',
        }}>
          <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(2px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }`}</style>
          {tooltipItems.map((item, i) => (
            <div key={i} style={{ marginBottom: i < tooltipItems.length - 1 ? 8 : 0 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{item.label}: </span>
              <span style={{ fontSize: 13, fontWeight: 400, color: '#334155' }}>{item.description}</span>
            </div>
          ))}
        </div>
      )}
    </span>
  );
}

/* ── Channel card ── */
function ChannelCard({ label, helpItems, stats }) {
  return (
    <div style={{ ...innerCard, padding: '16px 20px', flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>{label}</span>
        {helpItems && <HelpIcon tooltipItems={helpItems} />}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {stats.map((s, i) => <Stat key={i} {...s} />)}
      </div>
    </div>
  );
}





/* ── Main ── */
export default function HubOverviewContent({ onNavigate }) {
  return (
    <div style={{ fontFamily: 'inherit', width: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', margin: 0 }}>KI-Autopilot</h1>
          <p style={{ fontSize: 12, color: '#64748B', margin: '4px 0 0' }}>Dein Agent ist aktiv und bearbeitet Kundenanfragen.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
          <span style={{ fontSize: 12, color: '#64748B' }}>Aktiv</span>
        </div>
      </div>

      {/* Leistung */}
      <div style={{ ...insel, padding: '20px 24px' }}>
        <SectionHeader title="Leistung" linkText="Analysen anschauen" />

        <div style={{ display: 'flex', gap: 12 }}>
          <ChannelCard
            label="Live-Chat"
            helpItems={[
              { label: 'Gespräche', description: 'Die Gesamtanzahl an Live-Chat-Gespräche, die der KI-Agent übernommen hat' },
              { label: 'Gelöst', description: 'Der Prozentanteil an Gesprächen, die vom KI-Agent ohne Hilfe durch Agenten gelöst wurde. Letzte 30 Tage' },
              { label: 'Lösungsquote', description: 'Der Prozentanteil aller Gespräche die vollständig automatisiert gelöst wurden. Letzte 30 Tage' },
            ]}
            stats={[
              { label: 'Gespräche', value: '142' },
              { label: 'Gelöst', value: '89%' },
              { label: 'Lösungsquote', value: '94%' },
            ]}
          />
          <ChannelCard
            label="E-Mail"
            helpItems={[
              { label: 'Alle E-Mails', description: 'Die Gesamtanzahl an E-Mails, die der KI-Agent übernommen hat' },
              { label: 'Gelöst', description: 'Der Prozentanteil an E-Mail-Tickets, der vom KI-Agent ohne Hilfe durch Agenten gelöst wurde. Letzte 30 Tage' },
              { label: 'Erstantwort', description: 'Die durchschnittliche Zeit bis zur ersten Antwort auf eingehende E-Mails' },
            ]}
            stats={[
              { label: 'E-Mails', value: '58' },
              { label: 'Gelöst', value: '76%' },
              { label: 'Erstantwort', value: '< 3 Min.' },
            ]}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <div style={{ ...innerCard, padding: '10px 16px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: '#334155' }}>Gesprächslimit: <span style={{ fontWeight: 600, color: '#1E293B' }}>847 / 1.000</span></span>
            <TextLink>Upgraden</TextLink>
          </div>
          <div style={{ ...innerCard, padding: '10px 16px', flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, color: '#334155', flexShrink: 0 }}>Agent antwortet auf:</span>
            <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              {[
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/3484a2245_image.png', active: true, bg: '#FFFFFF' },
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/7bec4c3b1_image.png', active: true, bg: '#FFFFFF' },
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/18e608ccf_image.png', active: false },
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/6c88658ea_image.png', active: false },
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/c81bb8194_image.png', active: false },
                { img: 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/1a89be1a5_image.png', active: false },
              ].map((ch, i) => (
                <div key={i} style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: ch.active ? ch.bg : '#F1F5F9',
                  border: '1px solid #E2E8F0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginLeft: i === 0 ? 0 : -6,
                  position: 'relative', zIndex: 6 - i,
                }}>
                  {ch.img
                    ? <img src={ch.img} alt="" style={{ width: 16, height: 16, objectFit: 'contain' }} />
                    : <ch.Icon size={14} color={ch.active ? '#FFFFFF' : '#CBD5E1'} strokeWidth={1.5} />
                  }
                </div>
              ))}
            </div>
            <TextLink>Konfigurieren</TextLink>
          </div>
        </div>
      </div>

      {/* Wissen */}
      <WissenSection onNavigate={onNavigate} />

    </div>
  );
}