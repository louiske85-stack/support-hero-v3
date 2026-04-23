import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database, Wrench, Activity, CheckCircle2, Clock, Mail, Zap,
  AlertTriangle, ChevronDown, ChevronRight, MousePointerClick, ExternalLink,
} from 'lucide-react';
import { createPageUrl } from '@/utils';

const STATUS_CONFIG = {
  auto_send: {
    label: 'Auto-Send',
    text: '#065F46', bg: '#ECFDF5', border: '#A7F3D0',
    icon: CheckCircle2,
    desc: 'Antwort wird ohne Prüfung gesendet.',
  },
  draft: {
    label: 'Entwurf',
    text: '#92400E', bg: '#FFFBEB', border: '#FDE68A',
    icon: Mail,
    desc: 'Wartet auf Team-Freigabe.',
  },
  escalated: {
    label: 'Eskaliert',
    text: '#9F1239', bg: '#FFF1F2', border: '#FECDD3',
    icon: Clock,
    desc: 'An menschliches Team übergeben.',
  },
};

// Accordion — identisches Pattern wie Posteingang/sidebar/AccordionSection
function AccordionSection({ title, icon: Icon, count, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid #E2E8F0' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 6,
          padding: '10px 16px',
          background: 'none', border: 'none', cursor: 'pointer',
        }}
      >
        {Icon && <Icon size={14} color="#64748B" strokeWidth={1.8} />}
        <span style={{
          fontSize: 11, fontWeight: 600, textTransform: 'uppercase',
          letterSpacing: '0.05em', color: '#64748B',
          flex: 1, textAlign: 'left',
        }}>
          {title}
        </span>
        {typeof count === 'number' && (
          <span style={{
            fontSize: 10, fontWeight: 600, color: '#64748B',
            background: '#F1F5F9',
            padding: '1px 7px',
            borderRadius: 10,
            minWidth: 18, textAlign: 'center',
          }}>
            {count}
          </span>
        )}
        <ChevronDown
          size={14} color="#94A3B8" strokeWidth={1.8}
          style={{
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            flexShrink: 0,
          }}
        />
      </button>
      <div style={{
        overflow: 'hidden',
        maxHeight: open ? 800 : 0,
        transition: 'max-height 250ms ease',
      }}>
        <div style={{ padding: '0 16px 12px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function StatusCard({ status, hint }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  const Icon = cfg.icon;
  return (
    <div style={{ padding: '12px 16px' }}>
      <div style={{
        padding: 12,
        borderRadius: 10,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        display: 'flex', gap: 10, alignItems: 'flex-start',
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
          background: '#FFFFFF',
          border: `1px solid ${cfg.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={13} color={cfg.text} strokeWidth={2.2} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 10.5, fontWeight: 700, color: cfg.text,
            textTransform: 'uppercase', letterSpacing: '0.06em',
            marginBottom: 2,
          }}>
            {cfg.label}
          </div>
          <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
            {hint || cfg.desc}
          </div>
        </div>
      </div>
    </div>
  );
}

function Timeline({ steps }) {
  if (!steps?.length) {
    return (
      <div style={{
        fontSize: 11.5, color: '#94A3B8', fontStyle: 'italic',
        padding: '6px 0',
      }}>
        Kein Entscheidungspfad erfasst.
      </div>
    );
  }
  return (
    <div style={{ position: 'relative', paddingLeft: 18, paddingTop: 2 }}>
      <div style={{
        position: 'absolute',
        left: 5, top: 10, bottom: 10,
        width: 1.5, background: '#E2E8F0',
      }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {steps.map((s, i) => {
          const isDone = s.done !== false;
          return (
            <div key={i} style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', left: -18, top: 3,
                width: 11, height: 11, borderRadius: '50%',
                background: isDone ? '#6366F1' : '#FFFFFF',
                border: `2px solid ${isDone ? '#6366F1' : '#CBD5E1'}`,
                boxShadow: isDone ? '0 0 0 3px rgba(99,102,241,0.12)' : 'none',
              }} />
              <div style={{
                fontSize: 12.5, color: '#1E293B', fontWeight: 500,
                lineHeight: 1.35,
              }}>
                {s.label}
              </div>
              {s.meta && (
                <div style={{
                  fontSize: 11, color: '#94A3B8',
                  marginTop: 2, lineHeight: 1.45,
                }}>
                  {s.meta}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SourceRow({ title, source, snippet, sourceId, sourceData, qaIndex, onOpenSource }) {
  const [hover, setHover] = useState(false);
  const clickable = Boolean(sourceId);
  return (
    <div
      onClick={clickable ? () => onOpenSource(sourceId, qaIndex, sourceData) : undefined}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      title={clickable ? 'Wissensquelle öffnen & bearbeiten' : undefined}
      style={{
        padding: 10,
        borderRadius: 8,
        background: '#FFFFFF',
        border: `1px solid ${hover && clickable ? '#C7D2FE' : '#E2E8F0'}`,
        cursor: clickable ? 'pointer' : 'default',
        transition: 'border-color 120ms, background 120ms, box-shadow 120ms',
        boxShadow: hover && clickable ? '0 1px 2px rgba(99,102,241,0.15)' : 'none',
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        marginBottom: snippet ? 4 : 0,
      }}>
        <div style={{
          width: 5, height: 5, borderRadius: '50%',
          background: '#6366F1', flexShrink: 0,
        }} />
        <div style={{
          fontSize: 12, fontWeight: 600,
          color: hover && clickable ? '#4338CA' : '#0F172A',
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          transition: 'color 120ms',
        }}>
          {title}
        </div>
        {source && (
          <div style={{
            fontSize: 10, color: '#64748B',
            flexShrink: 0,
            background: '#F1F5F9',
            padding: '1px 6px',
            borderRadius: 4,
          }}>
            {source}
          </div>
        )}
        {clickable && (
          <ChevronRight
            size={12}
            color={hover ? '#6366F1' : '#CBD5E1'}
            strokeWidth={2}
            style={{ flexShrink: 0, transition: 'color 120ms' }}
          />
        )}
      </div>
      {snippet && (
        <div style={{
          fontSize: 11.5, color: '#64748B',
          lineHeight: 1.45, paddingLeft: 11,
        }}>
          {snippet}
        </div>
      )}
    </div>
  );
}

function FunctionRow({ name, source, durationMs }) {
  return (
    <div style={{
      padding: 10,
      borderRadius: 8,
      background: '#FFFFFF',
      border: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{
        width: 26, height: 26, borderRadius: 7, flexShrink: 0,
        background: '#EEF2FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Zap size={12} color="#6366F1" strokeWidth={2.4} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>
          {name}
        </div>
        {source && (
          <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 1 }}>
            {source}
          </div>
        )}
      </div>
      {typeof durationMs === 'number' && (
        <div style={{
          fontSize: 10, fontWeight: 600, color: '#047857',
          background: '#ECFDF5',
          padding: '2px 7px', borderRadius: 4,
          flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {durationMs}ms
        </div>
      )}
    </div>
  );
}

function EmptyRow({ icon: Icon, text }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7,
      padding: '9px 11px',
      background: '#F8FAFC',
      border: '1px dashed #E2E8F0',
      borderRadius: 8,
      fontSize: 11.5, color: '#64748B',
    }}>
      {Icon && <Icon size={12} color="#94A3B8" />}
      <span>{text}</span>
    </div>
  );
}

function NoKnowledgeBanner({ onOpenSources }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 28, textAlign: 'center', gap: 12,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 11,
        background: '#FFFBEB',
        border: '1px solid #FDE68A',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <AlertTriangle size={20} color="#B45309" strokeWidth={2} />
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginBottom: 4 }}>
          Keine Wissensdatenbank
        </div>
        <div style={{
          fontSize: 12, color: '#64748B',
          lineHeight: 1.55, maxWidth: 240,
        }}>
          Ohne Quellen kann der Agent nichts beantworten.
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenSources}
        style={{
          padding: '7px 13px', fontSize: 12, fontWeight: 500,
          background: '#6366F1', color: '#FFFFFF',
          borderRadius: 7, border: 'none',
          cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 5,
          boxShadow: '0 1px 2px rgba(99,102,241,0.3)',
        }}
      >
        Wissen hinzufügen <ExternalLink size={12} />
      </button>
    </div>
  );
}

function EmptyInspector() {
  return (
    <div style={{
      flex: 1,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 24, gap: 10, textAlign: 'center',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <MousePointerClick size={18} color="#CBD5E1" strokeWidth={1.8} />
      </div>
      <div style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.5, maxWidth: 220 }}>
        Klick auf eine Agent-Antwort im Chat, um den Entscheidungsweg zu sehen.
      </div>
    </div>
  );
}

export default function TestInspectorPanel({
  selected, hasKnowledge = true, knowledgeLoaded = true,
  width,
}) {
  const navigate = useNavigate();

  const openSource = (sourceId, qaIndex, sourceData) => {
    const base = createPageUrl('AIAgentPage');
    if (!sourceId) {
      navigate(`${base}?wissenTab=sources`);
      return;
    }
    // Direkter Hand-off der Quelle via sessionStorage — unabhängig vom Backend.
    if (sourceData) {
      try {
        sessionStorage.setItem('ai_agent_open_source', JSON.stringify({
          id: sourceId,
          source: sourceData,
          qaIndex: Number.isInteger(qaIndex) ? qaIndex : null,
        }));
      } catch {}
    }
    const qaPart = Number.isInteger(qaIndex) ? `&qa=${qaIndex}` : '';
    navigate(`${base}?wissenTab=sources&source=${encodeURIComponent(sourceId)}${qaPart}`);
  };

  return (
    <div style={{
      width: width || 340,
      flexShrink: 0,
      display: 'flex', flexDirection: 'column', height: '100%',
      background: '#F8FAFC',
      borderLeft: '1px solid #E2E8F0',
      minWidth: 280,
    }}>
      {/* Header — identisch zur Posteingang-Sidebar */}
      <div style={{
        height: 52, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px',
        borderBottom: '1px solid #E2E8F0',
        background: '#FFFFFF',
      }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>
          Antwort-Details
        </span>
        {selected && (
          <span style={{
            fontSize: 10.5, fontWeight: 600,
            color: '#64748B',
            background: '#F1F5F9',
            padding: '2px 7px',
            borderRadius: 4,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}>
            Ausgewählt
          </span>
        )}
      </div>

      {/* Body */}
      {knowledgeLoaded && !hasKnowledge && !selected ? (
        <NoKnowledgeBanner onOpenSources={() => openSource()} />
      ) : selected ? (
        <div
          className="sidebar-scroll"
          style={{ flex: 1, overflowY: 'auto' }}
        >
          <style>{`
            .sidebar-scroll::-webkit-scrollbar { width: 4px; }
            .sidebar-scroll::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 9999px; }
            .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
            .sidebar-scroll { scrollbar-width: thin; scrollbar-color: #CBD5E1 transparent; }
          `}</style>

          <StatusCard status={selected.status || 'draft'} hint={selected.statusHint} />

          <AccordionSection title="Entscheidungspfad" icon={Activity} defaultOpen>
            <Timeline steps={selected.steps || []} />
          </AccordionSection>

          <AccordionSection
            title="Wissens-Quellen"
            icon={Database}
            count={selected.sources?.length || 0}
            defaultOpen
          >
            {selected.sources?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.sources.map((s, i) => (
                  <SourceRow key={i} {...s} onOpenSource={openSource} />
                ))}
                <div style={{
                  fontSize: 10.5, color: '#94A3B8',
                  marginTop: 2, paddingLeft: 2,
                  lineHeight: 1.4,
                }}>
                  Klick auf eine Quelle → direkt bearbeiten
                </div>
              </div>
            ) : (
              <EmptyRow icon={Database} text="Keine Wissens-Einträge verwendet." />
            )}
          </AccordionSection>

          <AccordionSection
            title="Aufgerufene Funktionen"
            icon={Wrench}
            count={selected.functions?.length || 0}
            defaultOpen={false}
          >
            {selected.functions?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.functions.map((f, i) => <FunctionRow key={i} {...f} />)}
              </div>
            ) : (
              <EmptyRow icon={Wrench} text="Keine Funktionen aufgerufen." />
            )}
          </AccordionSection>
        </div>
      ) : (
        <EmptyInspector />
      )}
    </div>
  );
}
