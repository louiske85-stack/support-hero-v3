import React, { useEffect, useState } from 'react';
import { X, Upload, FileText, Mail, Bot } from 'lucide-react';
import { toast } from 'sonner';

const SOURCES = [
  { id: 'csv',      icon: FileText, title: 'CSV-Datei',    desc: 'Tickets aus einer CSV-Liste einlesen.' },
  { id: 'zendesk',  icon: Bot,      title: 'Zendesk',      desc: 'Historische Tickets aus einem Zendesk-Export migrieren.' },
  { id: 'freshdesk',icon: Bot,      title: 'Freshdesk',    desc: 'Import aus Freshdesk über API-Token.' },
  { id: 'outlook',  icon: Mail,     title: 'Outlook / IMAP',desc: 'Bestehende E-Mail-Threads aus einem Postfach übernehmen.' },
];

export default function InboxImportModal({ onClose }) {
  const [selected, setSelected] = useState(null);

  const handleStart = () => {
    if (!selected) return;
    const src = SOURCES.find(s => s.id === selected);
    toast.info(`${src.title}-Import wird vorbereitet (Backend-Anbindung folgt)`);
    onClose();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && selected) { e.preventDefault(); handleStart(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
     
  }, [selected]);

  return (
    <>
      <div onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }} />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(520px, 92vw)', background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)', zIndex: 81,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 16px', borderBottom: '1px solid #F1F5F9',
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.005em' }}>Tickets importieren</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Wähle eine Quelle aus.</div>
          </div>
          <button onClick={onClose}
            style={{
              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', borderRadius: 6, cursor: 'pointer', color: '#94A3B8',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {SOURCES.map(s => {
            const active = selected === s.id;
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  padding: '12px 14px', borderRadius: 10,
                  background: active ? '#EEF2FF' : '#FFFFFF',
                  border: `1px solid ${active ? 'rgba(99,102,241,0.25)' : '#E2E8F0'}`,
                  cursor: 'pointer', textAlign: 'left',
                  fontFamily: 'inherit',
                  transition: 'background 120ms, border-color 120ms',
                  boxShadow: active ? '0 0 0 1px rgba(99,102,241,0.2), 0 2px 8px rgba(99,102,241,0.08)' : 'none',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = '#FFFFFF'; }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: active ? '#FFFFFF' : '#F8FAFC',
                  border: `1px solid ${active ? 'rgba(99,102,241,0.25)' : '#F1F5F9'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={15} color={active ? '#6366F1' : '#64748B'} strokeWidth={1.7} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 8,
          padding: '12px 16px', borderTop: '1px solid #F1F5F9',
        }}>
          <button onClick={onClose}
            style={{
              height: 32, padding: '0 12px', borderRadius: 7,
              fontSize: 13, fontWeight: 500, color: '#64748B',
              background: '#FFFFFF', border: '1px solid #E2E8F0',
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
            onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
          >
            Abbrechen
          </button>
          <button
            onClick={handleStart}
            disabled={!selected}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 14px', borderRadius: 7,
              fontSize: 13, fontWeight: 600, color: '#FFFFFF',
              background: selected ? '#6366F1' : '#CBD5E1',
              border: 'none', cursor: selected ? 'pointer' : 'default',
              fontFamily: 'inherit', transition: 'background 120ms',
            }}
            onMouseEnter={e => { if (selected) e.currentTarget.style.background = '#4F46E5'; }}
            onMouseLeave={e => { if (selected) e.currentTarget.style.background = '#6366F1'; }}
          >
            <Upload size={13} strokeWidth={2} />
            Import starten
          </button>
        </div>
      </div>
    </>
  );
}
