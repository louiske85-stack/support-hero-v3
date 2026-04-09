import React, { useState } from 'react';
import {
  Clock, X, Minus, Plus, Check, ChevronDown, ChevronUp,
  Trash2, CalendarOff, Timer, AlertTriangle,
} from 'lucide-react';

const ACCENT = '#7c3aed';
const ACCENT_HOVER = '#6d28d9';
const ACCENT_BG = '#ede9fe';
const ACCENT_SURFACE = '#f5f3ff';
const ACCENT_BORDER = '#c4b5fd';
const GRAY_100 = '#f3f4f6';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';

const TABS = [
  { id: 'tage', label: 'Tage', unit: 'Tage', defaultVal: 2 },
  { id: 'stunden', label: 'Stunden', unit: 'Stunden', defaultVal: 24 },
  { id: 'minuten', label: 'Minuten', unit: 'Minuten', defaultVal: 30 },
];

export default function WaitNodePanel({ node, onUpdate, onClose, onDelete, width, onResizeStart }) {
  const [activeTab, setActiveTab] = useState('tage');
  const [values, setValues] = useState({
    tage: node.data.tage || 2,
    stunden: node.data.stunden || 24,
    minuten: node.data.minuten || 30,
  });
  const [combined, setCombined] = useState(false);
  const [combinedVals, setCombinedVals] = useState({
    tage: node.data.tage || 2,
    stunden: 0,
    minuten: 0,
  });
  const [skipWeekends, setSkipWeekends] = useState(false);
  const [maxWaitEnabled, setMaxWaitEnabled] = useState(false);
  const [maxWaitDays, setMaxWaitDays] = useState(14);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const currentTab = TABS.find(t => t.id === activeTab);
  const currentValue = values[activeTab];

  const setSingleValue = (val) => {
    const clamped = Math.max(0, val);
    setValues(prev => ({ ...prev, [activeTab]: clamped }));
    if (activeTab === 'tage') onUpdate({ tage: clamped });
  };

  const setCombinedField = (field, val) => {
    const clamped = Math.max(0, val);
    const next = { ...combinedVals, [field]: clamped };
    setCombinedVals(next);
    const totalDays = next.tage + next.stunden / 24 + next.minuten / 1440;
    onUpdate({ tage: Math.round(totalDays * 100) / 100 });
  };

  const getSummaryText = () => {
    if (combined) {
      const parts = [];
      if (combinedVals.tage > 0) parts.push(`${combinedVals.tage} Tage`);
      if (combinedVals.stunden > 0) parts.push(`${combinedVals.stunden} Stunden`);
      if (combinedVals.minuten > 0) parts.push(`${combinedVals.minuten} Minuten`);
      return parts.length > 0 ? parts.join(', ') : '0 Minuten';
    }
    return `${currentValue} ${currentTab.unit}`;
  };

  const handleSave = () => {
    onClose();
  };

  return (
    <div
      className="bg-white border-r flex flex-col h-full relative"
      style={{ width: `${width}px`, minWidth: 280, maxWidth: 500, borderColor: GRAY_200 }}
    >
      {/* Resize Handle */}
      <div
        className="absolute top-0 right-0 w-1 h-full cursor-ew-resize hover:bg-violet-400 transition-colors z-10"
        onMouseDown={onResizeStart}
      />

      {/* ═══ HEADER ═══ */}
      <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: `1px solid ${GRAY_200}` }}>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center flex-shrink-0"
            style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: ACCENT_BG }}
          >
            <Clock size={19} style={{ color: ACCENT }} />
          </div>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: GRAY_900 }}>Wartezeit</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full transition-colors"
          style={{ color: GRAY_400 }}
          onMouseOver={e => { e.currentTarget.style.backgroundColor = GRAY_100; }}
          onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <X size={18} />
        </button>
      </div>

      {/* ═══ SCROLLABLE CONTENT ═══ */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

        {/* ─── TIME SELECTION ─── */}
        {!combined && (
          <>
            {/* Tabs */}
            <div className="p-1 rounded-full flex gap-1" style={{ backgroundColor: GRAY_100 }}>
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-1 py-2 text-center text-sm font-medium rounded-full transition-all"
                  style={{
                    backgroundColor: activeTab === tab.id ? ACCENT : 'transparent',
                    color: activeTab === tab.id ? '#fff' : GRAY_500,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Number Picker */}
            <div className="flex items-center justify-center gap-5 py-4">
              <RoundButton icon={Minus} onClick={() => setSingleValue(currentValue - 1)} disabled={currentValue <= 0} />
              <div className="flex items-baseline gap-2">
                <input
                  type="number"
                  value={currentValue}
                  min={0}
                  onChange={e => setSingleValue(parseInt(e.target.value) || 0)}
                  className="text-center font-bold"
                  style={{
                    width: 72,
                    fontSize: 32,
                    border: 'none',
                    outline: 'none',
                    color: GRAY_900,
                    background: 'transparent',
                  }}
                />
                <span style={{ fontSize: 16, color: GRAY_400, fontWeight: 500 }}>{currentTab.unit}</span>
              </div>
              <RoundButton icon={Plus} onClick={() => setSingleValue(currentValue + 1)} />
            </div>

            {/* Summary */}
            <div className="text-center" style={{ fontSize: 13, color: GRAY_400 }}>
              = {currentValue} {currentTab.unit}
            </div>
          </>
        )}

        {/* ─── COMBINED TOGGLE ─── */}
        <div
          className="flex items-center justify-between"
          style={{ padding: '14px 16px', borderRadius: 14, border: `1px solid ${GRAY_200}` }}
        >
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Kombinierte Zeit</p>
            <p style={{ fontSize: 12, color: GRAY_400, marginTop: 2 }}>Tage, Stunden & Minuten zusammen</p>
          </div>
          <ToggleSwitch checked={combined} onChange={setCombined} />
        </div>

        {/* ─── COMBINED FIELDS ─── */}
        {combined && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <SmallField label="T" value={combinedVals.tage} onChange={v => setCombinedField('tage', v)} />
              <SmallField label="Std" value={combinedVals.stunden} onChange={v => setCombinedField('stunden', v)} />
              <SmallField label="Min" value={combinedVals.minuten} onChange={v => setCombinedField('minuten', v)} />
            </div>
            <div className="text-center" style={{ fontSize: 13, color: GRAY_400 }}>
              = {getSummaryText()}
            </div>
          </div>
        )}

        {/* ─── INFO BOXES ─── */}
        <div className="space-y-3">
          {/* Wait info */}
          <div
            className="flex items-start gap-3"
            style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}
          >
            <Clock size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
            <p style={{ fontSize: 13, color: '#92400e', lineHeight: 1.6 }}>
              Der Flow wartet <strong>{getSummaryText()}</strong> bevor der nächste Schritt ausgeführt wird.
            </p>
          </div>

          {/* Acceptance info */}
          <div
            className="flex items-start gap-3"
            style={{ padding: '14px 16px', borderRadius: 14, backgroundColor: ACCENT_SURFACE, border: `1px solid ${GRAY_200}` }}
          >
            <Check size={16} className="flex-shrink-0 mt-0.5" style={{ color: ACCENT }} />
            <p style={{ fontSize: 13, color: GRAY_500, lineHeight: 1.6 }}>
              Wenn der Kunde annimmt, erhält er <strong style={{ color: GRAY_900 }}>{node.data.exitProzent || 0}%</strong> Erstattung und der Flow endet.
            </p>
          </div>
        </div>

        {/* ─── ADVANCED OPTIONS ─── */}
        <div>
          <button
            onClick={() => setAdvancedOpen(!advancedOpen)}
            className="w-full flex items-center justify-between py-3"
          >
            <span style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Erweiterte Optionen</span>
            {advancedOpen
              ? <ChevronUp size={17} style={{ color: GRAY_400 }} />
              : <ChevronDown size={17} style={{ color: GRAY_400 }} />}
          </button>

          {advancedOpen && (
            <div className="space-y-3 pt-1">
              {/* Skip weekends */}
              <div
                className="flex items-start gap-4"
                style={{ padding: '14px 16px', borderRadius: 14, border: `1px solid ${GRAY_200}` }}
              >
                <div
                  className="flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: skipWeekends ? ACCENT_BG : GRAY_100 }}
                >
                  <CalendarOff size={17} style={{ color: skipWeekends ? ACCENT : GRAY_400 }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Wochenenden überspringen</p>
                  <p style={{ fontSize: 12, color: GRAY_400, marginTop: 2 }}>Wartezeit zählt nur Werktage</p>
                </div>
                <ToggleSwitch checked={skipWeekends} onChange={setSkipWeekends} />
              </div>

              {/* Max wait */}
              <div
                className="flex items-start gap-4"
                style={{ padding: '14px 16px', borderRadius: 14, border: `1px solid ${GRAY_200}` }}
              >
                <div
                  className="flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: maxWaitEnabled ? ACCENT_BG : GRAY_100 }}
                >
                  <Timer size={17} style={{ color: maxWaitEnabled ? ACCENT : GRAY_400 }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Maximale Wartezeit</p>
                  <p style={{ fontSize: 12, color: GRAY_400, marginTop: 2 }}>Flow endet automatisch nach X Tagen ohne Antwort</p>
                  {maxWaitEnabled && (
                    <div className="flex items-center gap-2 mt-3">
                      <input
                        type="number"
                        value={maxWaitDays}
                        min={1}
                        onChange={e => setMaxWaitDays(parseInt(e.target.value) || 1)}
                        className="text-center font-semibold"
                        style={{
                          width: 56,
                          padding: '6px 4px',
                          borderRadius: 10,
                          border: `1px solid ${GRAY_200}`,
                          fontSize: 14,
                          outline: 'none',
                          color: GRAY_900,
                        }}
                        onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
                        onBlur={e => { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
                      />
                      <span style={{ fontSize: 13, color: GRAY_400 }}>Tage</span>
                    </div>
                  )}
                </div>
                <ToggleSwitch checked={maxWaitEnabled} onChange={setMaxWaitEnabled} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ FOOTER ═══ */}
      <div className="px-6 py-4 flex items-center" style={{ borderTop: `1px solid ${GRAY_200}` }}>
        <button
          onClick={onDelete}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl transition-colors"
          style={{ color: '#ef4444', fontSize: 14, fontWeight: 500 }}
          onMouseOver={e => { e.currentTarget.style.backgroundColor = '#fef2f2'; }}
          onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <Trash2 size={16} />
          Löschen
        </button>
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function RoundButton({ icon: Icon, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center transition-all"
      style={{
        width: 44,
        height: 44,
        borderRadius: '50%',
        border: `1.5px solid ${GRAY_200}`,
        backgroundColor: '#fff',
        color: disabled ? GRAY_300 : GRAY_500,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onMouseOver={e => {
        if (!disabled) {
          e.currentTarget.style.borderColor = ACCENT;
          e.currentTarget.style.color = ACCENT;
          e.currentTarget.style.backgroundColor = '#f5f3ff';
        }
      }}
      onMouseOut={e => {
        e.currentTarget.style.borderColor = GRAY_200;
        e.currentTarget.style.color = disabled ? GRAY_300 : GRAY_500;
        e.currentTarget.style.backgroundColor = '#fff';
      }}
    >
      <Icon size={18} />
    </button>
  );
}

function SmallField({ label, value, onChange }) {
  return (
    <div>
      <label style={{ fontSize: 11, fontWeight: 600, color: GRAY_400, display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      <input
        type="number"
        min={0}
        value={value}
        onChange={e => onChange(parseInt(e.target.value) || 0)}
        className="w-full text-center font-semibold"
        style={{
          padding: '10px 8px',
          borderRadius: 12,
          border: `1px solid ${GRAY_200}`,
          fontSize: 16,
          outline: 'none',
          color: GRAY_900,
        }}
        onFocus={e => { e.target.style.borderColor = ACCENT; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.08)'; }}
        onBlur={e => { e.target.style.borderColor = GRAY_200; e.target.style.boxShadow = 'none'; }}
      />
    </div>
  );
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex-shrink-0 relative"
      style={{
        width: 44,
        height: 24,
        borderRadius: 999,
        backgroundColor: checked ? ACCENT : GRAY_300,
        transition: 'background-color 0.2s',
        border: 'none',
        cursor: 'pointer',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 2,
          left: checked ? 22 : 2,
          width: 20,
          height: 20,
          borderRadius: '50%',
          backgroundColor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          transition: 'left 0.2s',
        }}
      />
    </button>
  );
}