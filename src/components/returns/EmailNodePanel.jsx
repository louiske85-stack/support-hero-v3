import React, { useState } from 'react';
import { Mail, Minus, Plus, Zap, ChevronDown } from 'lucide-react';
import UnifiedEmailEditor, { SectionHeader, FieldLabel, PanelShell, PanelHeader, PanelFooter } from './UnifiedEmailEditor';

const ACCENT = '#7c3aed';
const ACCENT_BG = '#ede9fe';
const ACCENT_SURFACE = '#f5f3ff';
const ACCENT_BORDER = '#c4b5fd';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const STATUS_OPTIONS = [
  { value: 'live', label: 'Live', color: '#22c55e' },
  { value: 'paused', label: 'Pausiert', color: '#f59e0b' },
  { value: 'draft', label: 'Entwurf', color: GRAY_400 },
];

export default function EmailNodePanel({ node, onUpdate, onClose, onDelete, width, onResizeStart }) {
  const [statusOpen, setStatusOpen] = useState(false);
  const data = node.data;
  const currentStatus = STATUS_OPTIONS.find(s => s.value === (data.status || 'draft')) || STATUS_OPTIONS[2];

  const update = (patch) => onUpdate(patch);
  const adjustProzent = (delta) => {
    const next = Math.min(100, Math.max(5, (data.prozent || 20) + delta));
    update({ prozent: next });
  };

  return (
    <PanelShell width={width} onResizeStart={onResizeStart}>
      <PanelHeader
        icon={<Mail size={19} style={{ color: ACCENT }} />}
        title="E-Mail Details"
        onClose={onClose}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
        {/* ─── SECTION: Grundlagen ─── */}
        <SectionHeader label="Grundlagen" />

        {/* Name + Status Row */}
        <div className="flex gap-3">
          <div className="flex-1">
            <FieldLabel text="E-Mail Name" />
            <input
              value={data.name || ''}
              onChange={e => update({ name: e.target.value })}
              placeholder="z.B. Erstes Angebot"
              style={inputStyle}
              onFocus={e => focusInput(e)}
              onBlur={e => blurInput(e)}
            />
          </div>

          <div style={{ width: 130, flexShrink: 0 }}>
            <FieldLabel text="Status" />
            <div className="relative">
              <button
                type="button"
                onClick={() => setStatusOpen(!statusOpen)}
                className="w-full flex items-center justify-between transition-colors"
                style={{
                  padding: '10px 14px', borderRadius: 8,
                  border: `1px solid ${statusOpen ? ACCENT : GRAY_200}`,
                  backgroundColor: '#fff',
                  boxShadow: statusOpen ? '0 0 0 3px rgba(124,58,237,0.08)' : 'none',
                }}
              >
                <div className="flex items-center gap-2">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: currentStatus.color }} />
                  <span style={{ fontSize: 14, color: GRAY_900 }}>{currentStatus.label}</span>
                </div>
                <ChevronDown size={14} style={{ color: GRAY_400 }} />
              </button>
              {statusOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white z-30" style={{ borderRadius: 8, border: `1px solid ${GRAY_200}`, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { update({ status: opt.value }); setStatusOpen(false); }}
                      className="w-full flex items-center gap-2 text-left transition-colors"
                      style={{ padding: '10px 14px', fontSize: 14, color: GRAY_900, backgroundColor: data.status === opt.value ? ACCENT_SURFACE : '#fff' }}
                      onMouseOver={e => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
                      onMouseOut={e => { e.currentTarget.style.backgroundColor = data.status === opt.value ? ACCENT_SURFACE : '#fff'; }}
                    >
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: opt.color }} />
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Erstattung */}
        <div>
          <FieldLabel text="Erstattung" />
          <div className="flex items-center justify-center gap-4 py-3">
            <RoundButton icon={Minus} onClick={() => adjustProzent(-5)} disabled={(data.prozent || 20) <= 5} />
            <div className="flex items-baseline gap-1.5">
              <input
                type="number"
                value={data.prozent || 20}
                min={5}
                max={100}
                onChange={e => update({ prozent: Math.min(100, Math.max(5, parseInt(e.target.value) || 5)) })}
                className="text-center font-bold"
                style={{ width: 64, fontSize: 28, border: 'none', outline: 'none', color: GRAY_900, background: 'transparent' }}
              />
              <span style={{ fontSize: 18, color: GRAY_400, fontWeight: 600 }}>%</span>
            </div>
            <RoundButton icon={Plus} onClick={() => adjustProzent(5)} disabled={(data.prozent || 20) >= 100} />
          </div>
          <div className="flex items-center justify-center gap-2 py-2.5 px-4" style={{ borderRadius: 8, backgroundColor: ACCENT_SURFACE, border: `1px solid ${ACCENT_BORDER}` }}>
            <Zap size={13} style={{ color: ACCENT }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: ACCENT }}>Kunde erhält {data.prozent || 20}% zurück</span>
          </div>
        </div>

        {/* ─── UNIFIED EMAIL EDITOR ─── */}
        <UnifiedEmailEditor
          subject={data.betreff || ''}
          onSubjectChange={val => update({ betreff: val })}
          body={data.inhalt || ''}
          onBodyChange={val => update({ inhalt: val })}
          senderName={data.absenderName || ''}
          onSenderNameChange={val => update({ absenderName: val })}
          replyTo={data.replyTo || ''}
          onReplyToChange={val => update({ replyTo: val })}
        />
      </div>

      <PanelFooter onDelete={onDelete} />
    </PanelShell>
  );
}

/* ─── Local helpers ─── */

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 8, fontSize: 14,
  border: '1px solid #e5e7eb', outline: 'none', color: '#111827',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

function focusInput(e) {
  e.target.style.borderColor = '#7c3aed';
  e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)';
}
function blurInput(e) {
  e.target.style.borderColor = '#e5e7eb';
  e.target.style.boxShadow = 'none';
}

function RoundButton({ icon: Icon, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center transition-all"
      style={{
        width: 40, height: 40, borderRadius: '50%',
        border: `1.5px solid ${GRAY_200}`,
        backgroundColor: '#fff',
        color: disabled ? GRAY_300 : GRAY_500,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onMouseOver={e => { if (!disabled) { e.currentTarget.style.borderColor = ACCENT; e.currentTarget.style.color = ACCENT; e.currentTarget.style.backgroundColor = ACCENT_SURFACE; } }}
      onMouseOut={e => { e.currentTarget.style.borderColor = GRAY_200; e.currentTarget.style.color = disabled ? GRAY_300 : GRAY_500; e.currentTarget.style.backgroundColor = '#fff'; }}
    >
      <Icon size={16} />
    </button>
  );
}