import React from 'react';
import { Database, Wrench, Activity, CheckCircle2, Clock, Mail, Zap, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  auto_send: { label: 'Auto-Send', color: '#0F766E', bg: '#F0FDFA', border: '#CCFBF1', icon: CheckCircle2, desc: 'Antwort wird ohne Prüfung gesendet.' },
  draft:     { label: 'Entwurf',   color: '#92400E', bg: '#FFFBEB', border: '#FEF3C7', icon: Mail, desc: 'Entwurf wartet auf Team-Freigabe.' },
  escalated: { label: 'Eskaliert', color: '#9F1239', bg: '#FFF1F2', border: '#FFE4E6', icon: Clock, desc: 'An menschliches Team übergeben.' },
};

function StatusCard({ status, hint }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  const Icon = cfg.icon;
  return (
    <div style={{
      padding: 14, borderRadius: 10,
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      display: 'flex', gap: 12, alignItems: 'flex-start',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0,
        background: '#FFF', border: `1px solid ${cfg.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={14} color={cfg.color} strokeWidth={2.2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: cfg.color, marginBottom: 2 }}>{cfg.label}</div>
        <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>{hint || cfg.desc}</div>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, count }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      <Icon size={13} color="#64748B" strokeWidth={2} />
      <span style={{ fontSize: 11, fontWeight: 600, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</span>
      {typeof count === 'number' && (
        <span style={{
          fontSize: 10, fontWeight: 600, color: '#64748B',
          background: '#F1F5F9', padding: '1px 6px', borderRadius: 10,
        }}>{count}</span>
      )}
    </div>
  );
}

function Timeline({ steps }) {
  return (
    <div style={{ position: 'relative', paddingLeft: 18 }}>
      <div style={{ position: 'absolute', left: 5, top: 6, bottom: 6, width: 1, background: '#E2E8F0' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', left: -18, top: 4,
              width: 11, height: 11, borderRadius: '50%',
              background: '#FFF',
              border: `2px solid ${s.done ? '#6366F1' : '#CBD5E1'}`,
              boxShadow: s.done ? '0 0 0 2px rgba(99,102,241,0.10)' : 'none',
            }} />
            <div style={{ fontSize: 13, color: '#0F172A', fontWeight: 500, lineHeight: 1.4 }}>{s.label}</div>
            {s.meta && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{s.meta}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SourceRow({ title, source, snippet }) {
  return (
    <div style={{
      padding: 10, borderRadius: 8,
      background: '#FFF', border: '1px solid #E2E8F0',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: snippet ? 4 : 0 }}>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#6366F1', flexShrink: 0 }} />
        <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0 }}>{source}</div>
      </div>
      {snippet && <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.45, paddingLeft: 11 }}>{snippet}</div>}
    </div>
  );
}

function FunctionRow({ name, source, durationMs }) {
  return (
    <div style={{
      padding: 10, borderRadius: 8,
      background: '#FFF', border: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <div style={{
        width: 24, height: 24, borderRadius: 6, flexShrink: 0,
        background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Zap size={11} color="#6366F1" strokeWidth={2.4} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>{name}</div>
        <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 1 }}>{source}</div>
      </div>
      <div style={{
        fontSize: 10, fontWeight: 600, color: '#0F766E',
        background: '#F0FDFA', padding: '2px 7px', borderRadius: 4,
        flexShrink: 0,
      }}>{durationMs}ms</div>
    </div>
  );
}

function StatTile({ label, value }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      padding: '10px 12px', borderRadius: 8,
      background: '#F8FAFC', border: '1px solid #F1F5F9',
    }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  );
}

function NoKnowledgeBanner() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 28, textAlign: 'center', gap: 14 }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: '#FFFBEB', border: '1px solid #FEF3C7',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <AlertTriangle size={22} color="#B45309" strokeWidth={2} />
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Keine Wissensdatenbank</div>
        <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.55, maxWidth: 260 }}>
          Der Agent kann noch nichts beantworten. Füge zuerst Quellen wie Website, FAQ oder Q&A hinzu.
        </div>
      </div>
      <Link to="/AIAgent?tab=knowledge" style={{
        padding: '8px 14px', fontSize: 12, fontWeight: 600,
        background: '#6366F1', color: '#FFF', borderRadius: 7,
        textDecoration: 'none',
      }}>
        Wissen hinzufügen
      </Link>
    </div>
  );
}

export default function TestInspectorPanel({ selected, hasKnowledge = true, knowledgeLoaded = true }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden',
    }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>Antwort-Details</div>
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
          {selected ? 'Wie der Agent zu dieser Antwort kam' : 'Wähle eine Agent-Nachricht für Details.'}
        </div>
      </div>

      {knowledgeLoaded && !hasKnowledge && !selected ? (
        <NoKnowledgeBanner />
      ) : selected ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <StatusCard status={selected.status || 'draft'} hint={selected.statusHint} />

          <div style={{ display: 'flex', gap: 8 }}>
            {selected.responseMs && <StatTile label="Antwortzeit" value={`${(selected.responseMs / 1000).toFixed(1)}s`} />}
            {selected.confidence && <StatTile label="Konfidenz" value={`${selected.confidence}%`} />}
            {selected.model && <StatTile label="Modell" value={selected.model} />}
          </div>

          <div>
            <SectionHeader icon={Activity} title="Entscheidungspfad" />
            <Timeline steps={selected.steps || []} />
          </div>

          <div>
            <SectionHeader icon={Database} title="Wissens-Quellen" count={selected.sources?.length || 0} />
            {selected.sources?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.sources.map((s, i) => <SourceRow key={i} {...s} />)}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic', padding: '8px 0' }}>
                Keine Wissens-Einträge genutzt
              </div>
            )}
          </div>

          <div>
            <SectionHeader icon={Wrench} title="Aufgerufene Funktionen" count={selected.functions?.length || 0} />
            {selected.functions?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.functions.map((f, i) => <FunctionRow key={i} {...f} />)}
              </div>
            ) : (
              <div style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic', padding: '8px 0' }}>
                Keine Funktionen genutzt
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, color: '#94A3B8', fontSize: 13, textAlign: 'center', gap: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Activity size={18} color="#CBD5E1" />
          </div>
          <div>Klicke eine Agent-Antwort im Chat<br />um Details zu sehen.</div>
        </div>
      )}
    </div>
  );
}
