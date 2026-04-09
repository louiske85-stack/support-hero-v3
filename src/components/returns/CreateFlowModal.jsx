import React, { useState, useEffect, useRef } from 'react';
import {
  Zap, X, Settings, FileText, Star, Rocket, Crown,
  ChevronUp, ChevronDown, Layers, Mail, Clock, Percent,
  Plus, Trash2, ArrowRight, AlertTriangle,
} from 'lucide-react';

/* ─── Colors ─── */
const ACCENT = '#7c3aed';
const ACCENT_HOVER = '#6d28d9';
const ACCENT_BG = '#ede9fe';
const ACCENT_SURFACE = '#f5f3ff';
const ACCENT_BORDER = '#c4b5fd';
const GRAY_50 = '#f9fafb';
const GRAY_100 = '#f3f4f6';
const GRAY_200 = '#e5e7eb';
const GRAY_300 = '#d1d5db';
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const GRAY_900 = '#111827';
const WARN_BG = '#fffbeb';
const WARN_BORDER = '#fde68a';
const WARN_TEXT = '#92400e';

/* ─── Templates ─── */
const TEMPLATES = [
  { id: 'empty', icon: FileText, title: 'Leerer Flow', sub: 'Starte von Grund auf', stufen: [{ prozent: 20, tage: 2 }] },
  { id: 'standard', icon: Star, title: 'Standard 3-Stufen', sub: '20% → 30% → 50%', stufen: [{ prozent: 20, tage: 2 }, { prozent: 30, tage: 2 }, { prozent: 50, tage: 3 }] },
  { id: 'aggressive', icon: Rocket, title: 'Aggressive Staffelung', sub: '15% → 25% → 40% → 60%', stufen: [{ prozent: 15, tage: 1 }, { prozent: 25, tage: 2 }, { prozent: 40, tage: 2 }, { prozent: 60, tage: 3 }] },
  { id: 'premium', icon: Crown, title: 'Premium Kunden', sub: '30% → 50% für VIPs', stufen: [{ prozent: 30, tage: 2 }, { prozent: 50, tage: 3 }] },
];

/* ═══════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════ */
export default function CreateFlowModal({ open, onClose, onCreate }) {
  const [sections, setSections] = useState({ grundlagen: true, stufen: false, erweitert: false });
  const [flowName, setFlowName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [stufen, setStufen] = useState([
    { id: 1, prozent: 20, tage: 2 },
    { id: 2, prozent: 30, tage: 2 },
    { id: 3, prozent: 50, tage: 3 },
  ]);
  const [fallbackEmail, setFallbackEmail] = useState(false);
  const [timeoutPause, setTimeoutPause] = useState(true);
  const [entering, setEntering] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    if (open) {
      setEntering(true);
      const t = setTimeout(() => setEntering(false), 280);
      return () => clearTimeout(t);
    }
  }, [open]);

  const applyTemplate = (id) => {
    setSelectedTemplate(id);
    const tpl = TEMPLATES.find(t => t.id === id);
    if (tpl) setStufen(tpl.stufen.map((s, i) => ({ id: i + 1, ...s })));
  };

  const addStufe = () => {
    if (stufen.length >= 5) return;
    const last = stufen[stufen.length - 1];
    setStufen([...stufen, { id: Date.now(), prozent: Math.min((last?.prozent || 10) + 10, 100), tage: 2 }]);
  };

  const deleteStufe = (id) => {
    if (stufen.length > 1) setStufen(stufen.filter(s => s.id !== id));
  };

  const updateStufe = (id, patch) => {
    setStufen(stufen.map(s => s.id === id ? { ...s, ...patch } : s));
  };

  const grundlagenCount = (flowName.trim() ? 1 : 0) + (description.trim() ? 1 : 0) + (selectedTemplate ? 1 : 0);
  const erweitertCount = (fallbackEmail ? 1 : 0) + (timeoutPause ? 1 : 0);
  const progressCount = grundlagenCount + stufen.length + erweitertCount;
  const progressTotal = 3 + 5 + 2;
  const isValid = flowName.trim().length > 0;

  const toggle = (key) => setSections(prev => ({ ...prev, [key]: !prev[key] }));

  const handleCreate = () => {
    if (!isValid) return;
    onCreate({
      id: `flow-${Date.now()}`,
      name: flowName,
      beschreibung: description || 'Keine Beschreibung',
      trigger: 'Retoure angemeldet',
      status: 'draft',
      emailCount: stufen.length,
      lastUpdated: new Date().toISOString(),
      stats: { eingespart: 0, annahmerate: 0, gesendet: 0 },
      template: selectedTemplate,
      stufen,
      fallbackEmail,
      timeoutPause,
    });
    // Reset
    setFlowName('');
    setDescription('');
    setSelectedTemplate(null);
    setStufen([{ id: 1, prozent: 20, tage: 2 }, { id: 2, prozent: 30, tage: 2 }, { id: 3, prozent: 50, tage: 3 }]);
    setSections({ grundlagen: true, stufen: false, erweitert: false });
    setFallbackEmail(false);
    setTimeoutPause(true);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 b44-overlay">
      {/* Backdrop */}
      <div
        className="fixed inset-0 b44-overlay"
        style={{ backgroundColor: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(6px)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        className="relative flex flex-col w-full bg-white z-10"
        style={{
          maxWidth: 620,
          maxHeight: '92vh',
          borderRadius: 24,
          boxShadow: '0 25px 60px -12px rgba(0,0,0,0.2)',
          animation: entering ? 'cfmSlideIn 280ms cubic-bezier(0.16,1,0.3,1)' : undefined,
        }}
      >
        <style>{`@keyframes cfmSlideIn{from{opacity:0;transform:scale(.97) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>

        {/* ════════ HEADER ════════ */}
        <div className="flex items-center justify-between px-8 pt-7 pb-5">
          <div className="flex items-center gap-4">
            <div
              className="flex items-center justify-center flex-shrink-0"
              style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: ACCENT_BG }}
            >
              <Zap size={22} style={{ color: ACCENT }} />
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: GRAY_900, lineHeight: 1.2 }}>Neuen Flow erstellen</h2>
              <p style={{ fontSize: 13, color: GRAY_400, marginTop: 4 }}>Erstelle eine neue Partial Refund Automatisierung</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full transition-colors"
            style={{ color: GRAY_400 }}
            onMouseOver={e => { e.currentTarget.style.backgroundColor = GRAY_100; e.currentTarget.style.color = GRAY_500; }}
            onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = GRAY_400; }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ height: 1, backgroundColor: GRAY_200, marginLeft: 32, marginRight: 32 }} />

        {/* ════════ SCROLLABLE BODY ════════ */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-8 py-6" style={{ minHeight: 0 }}>
          <div className="space-y-4">

            {/* ─── SECTION: Grundlagen ─── */}
            <SectionHeader
              icon={Settings}
              title="Grundlagen"
              count={`${grundlagenCount}/3`}
              isOpen={sections.grundlagen}
              hasData={grundlagenCount > 0}
              onClick={() => toggle('grundlagen')}
            />
            {sections.grundlagen && (
              <div className="pl-6 ml-3 space-y-7 pb-2" style={{ borderLeft: `2px solid ${GRAY_200}` }}>
                {/* Step 1: Name */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <StepNumber n={1} filled={!!flowName.trim()} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>
                      Flow Name <span style={{ color: '#ef4444' }}>*</span>
                    </span>
                  </div>
                  <ModalInput
                    value={flowName}
                    onChange={e => setFlowName(e.target.value)}
                    placeholder="z.B. Standard Partial Refund"
                  />
                </div>

                {/* Step 2: Description */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <StepNumber n={2} filled={!!description.trim()} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>
                      Beschreibung <span style={{ fontWeight: 400, color: GRAY_400 }}>(optional)</span>
                    </span>
                  </div>
                  <ModalInput
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="z.B. Für alle Retouren unter €100"
                  />
                </div>

                {/* Step 3: Template */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <StepNumber n={3} filled={!!selectedTemplate} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>Vorlage wählen</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {TEMPLATES.map(t => (
                      <TemplateCard
                        key={t.id}
                        icon={t.icon}
                        title={t.title}
                        subtitle={t.sub}
                        selected={selectedTemplate === t.id}
                        onClick={() => applyTemplate(t.id)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ─── SECTION: Stufen ─── */}
            <SectionHeader
              icon={Layers}
              title="Angebots-Stufen"
              count={`${stufen.length}/5`}
              isOpen={sections.stufen}
              hasData={stufen.length > 0}
              onClick={() => toggle('stufen')}
            />
            {sections.stufen && (
              <div className="pl-6 ml-3 space-y-3 pb-2" style={{ borderLeft: `2px solid ${GRAY_200}` }}>
                {stufen.map((s, i) => (
                  <StufeRow
                    key={s.id}
                    index={i}
                    stufe={s}
                    total={stufen.length}
                    onUpdate={patch => updateStufe(s.id, patch)}
                    onDelete={() => deleteStufe(s.id)}
                  />
                ))}

                {stufen.length < 5 && (
                  <button
                    type="button"
                    onClick={addStufe}
                    className="w-full flex items-center justify-center gap-2 transition-all"
                    style={{
                      padding: '14px 16px',
                      borderRadius: 14,
                      border: `1.5px dashed ${GRAY_300}`,
                      color: GRAY_400,
                      background: 'transparent',
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.borderColor = ACCENT;
                      e.currentTarget.style.color = ACCENT;
                      e.currentTarget.style.background = ACCENT_SURFACE;
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.borderColor = GRAY_300;
                      e.currentTarget.style.color = GRAY_400;
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <Plus size={15} /> Stufe hinzufügen
                  </button>
                )}

                {/* Preview pills */}
                {stufen.length > 0 && (
                  <div
                    className="flex items-center gap-2 mt-4 px-4 py-3"
                    style={{ borderRadius: 12, backgroundColor: ACCENT_SURFACE, border: `1px solid ${ACCENT_BORDER}` }}
                  >
                    <Zap size={14} style={{ color: ACCENT }} className="flex-shrink-0" />
                    {stufen.map((s, i) => (
                      <React.Fragment key={s.id}>
                        <span
                          className="font-bold"
                          style={{
                            fontSize: 12,
                            padding: '3px 10px',
                            borderRadius: 8,
                            backgroundColor: ACCENT,
                            color: '#fff',
                          }}
                        >
                          {s.prozent}%
                        </span>
                        {i < stufen.length - 1 && (
                          <span style={{ fontSize: 12, color: GRAY_400 }}>→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─── SECTION: Erweitert ─── */}
            <SectionHeader
              icon={Settings}
              title="Erweiterte Einstellungen"
              count={`${erweitertCount}/2`}
              isOpen={sections.erweitert}
              hasData={erweitertCount > 0}
              onClick={() => toggle('erweitert')}
            />
            {sections.erweitert && (
              <div className="pl-6 ml-3 space-y-3 pb-2" style={{ borderLeft: `2px solid ${GRAY_200}` }}>
                <ToggleCard
                  icon={Mail}
                  title="Fallback E-Mail"
                  subtitle="Retourenadresse senden wenn alle Stufen abgelehnt"
                  checked={fallbackEmail}
                  onChange={setFallbackEmail}
                />
                <ToggleCard
                  icon={Clock}
                  title="Keine Antwort Timeout"
                  subtitle="Flow pausiert wenn keine Antwort kommt"
                  checked={timeoutPause}
                  onChange={setTimeoutPause}
                />

                {/* Tip box */}
                <div
                  className="flex items-start gap-3 mt-4"
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    border: `1px solid ${WARN_BORDER}`,
                    backgroundColor: WARN_BG,
                  }}
                >
                  <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
                  <p style={{ fontSize: 13, color: WARN_TEXT, lineHeight: 1.6 }}>
                    <span className="font-semibold">Tipp:</span> Wenn der Kunde nicht antwortet, stoppt der Flow automatisch. Keine automatische Eskalation.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ════════ FOOTER ════════ */}
        <div style={{ height: 1, backgroundColor: GRAY_200, marginLeft: 32, marginRight: 32 }} />
        <div className="flex items-center justify-between px-8 py-5" style={{ backgroundColor: GRAY_50, borderRadius: '0 0 24px 24px' }}>
          {/* Progress */}
          <div className="flex items-center gap-3">
            <div style={{ width: 110, height: 6, borderRadius: 999, backgroundColor: GRAY_200, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${(progressCount / progressTotal) * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: ACCENT,
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span style={{ fontSize: 13, color: GRAY_400, fontWeight: 500 }}>{progressCount} von {progressTotal}</span>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="transition-colors"
              style={{
                padding: '11px 22px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 500,
                border: `1px solid ${GRAY_200}`,
                background: '#fff',
                color: GRAY_500,
                cursor: 'pointer',
              }}
              onMouseOver={e => { e.currentTarget.style.background = GRAY_100; }}
              onMouseOut={e => { e.currentTarget.style.background = '#fff'; }}
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={!isValid}
              className="flex items-center gap-2 transition-colors"
              style={{
                padding: '11px 24px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                border: 'none',
                background: isValid ? ACCENT : GRAY_300,
                color: '#fff',
                cursor: isValid ? 'pointer' : 'not-allowed',
              }}
              onMouseOver={e => { if (isValid) e.currentTarget.style.background = ACCENT_HOVER; }}
              onMouseOut={e => { if (isValid) e.currentTarget.style.background = ACCENT; }}
            >
              Flow erstellen
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   SUB-COMPONENTS (inline)
   ═══════════════════════════════════════ */

function SectionHeader({ icon: Icon, title, count, isOpen, hasData, onClick }) {
  return (
    <button type="button" onClick={onClick} className="w-full">
      <div
        className="flex items-center justify-between px-5 py-4 transition-all"
        style={{
          borderRadius: 16,
          border: isOpen ? `1.5px solid ${ACCENT_BORDER}` : `1px solid ${GRAY_200}`,
          background: isOpen ? ACCENT_SURFACE : '#fff',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex-shrink-0"
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: hasData ? ACCENT : GRAY_300,
            }}
          />
          <div
            className="flex items-center justify-center flex-shrink-0"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: isOpen ? ACCENT_BG : GRAY_100,
            }}
          >
            <Icon size={17} style={{ color: isOpen ? ACCENT : GRAY_400 }} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: GRAY_900 }}>{title}</span>
        </div>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: 13, color: GRAY_400, fontWeight: 500 }}>{count}</span>
          {isOpen
            ? <ChevronUp size={17} style={{ color: GRAY_400 }} />
            : <ChevronDown size={17} style={{ color: GRAY_400 }} />}
        </div>
      </div>
    </button>
  );
}

function StepNumber({ n, filled }) {
  return (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor: filled ? ACCENT : GRAY_200,
        color: filled ? '#fff' : GRAY_500,
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {filled ? '✓' : n}
    </div>
  );
}

function ModalInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full"
      style={{
        padding: '12px 16px',
        borderRadius: 12,
        fontSize: 14,
        border: `1px solid ${GRAY_200}`,
        outline: 'none',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        color: GRAY_900,
      }}
      onFocus={e => {
        e.target.style.borderColor = ACCENT;
        e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.08)`;
      }}
      onBlur={e => {
        e.target.style.borderColor = GRAY_200;
        e.target.style.boxShadow = 'none';
      }}
    />
  );
}

function TemplateCard({ icon: Icon, title, subtitle, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left relative transition-all"
      style={{
        padding: '18px 16px',
        borderRadius: 16,
        border: selected ? `2px solid ${ACCENT}` : `1px solid ${GRAY_200}`,
        background: selected ? ACCENT_SURFACE : '#fff',
      }}
    >
      {selected && (
        <div
          className="absolute flex items-center justify-center"
          style={{
            top: 10,
            right: 10,
            width: 20,
            height: 20,
            borderRadius: '50%',
            backgroundColor: ACCENT,
            color: '#fff',
            fontSize: 11,
          }}
        >
          ✓
        </div>
      )}
      <div className="flex flex-col items-start gap-3">
        <div
          className="flex items-center justify-center"
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: selected ? ACCENT_BG : GRAY_100,
          }}
        >
          <Icon size={18} style={{ color: selected ? ACCENT : GRAY_400 }} />
        </div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>{title}</p>
          <p style={{ fontSize: 12, color: GRAY_400, marginTop: 2 }}>{subtitle}</p>
        </div>
      </div>
    </button>
  );
}

function StufeRow({ index, stufe, total, onUpdate, onDelete }) {
  const focusStyle = (e, on) => {
    e.target.style.borderColor = on ? ACCENT : GRAY_200;
    e.target.style.boxShadow = on ? `0 0 0 3px rgba(124,58,237,0.08)` : 'none';
  };

  return (
    <div
      className="flex items-center gap-4"
      style={{
        padding: '14px 16px',
        borderRadius: 14,
        border: `1px solid ${GRAY_200}`,
        background: '#fff',
      }}
    >
      {/* Number chip */}
      <div
        className="flex items-center justify-center flex-shrink-0"
        style={{
          width: 30,
          height: 30,
          borderRadius: 10,
          backgroundColor: ACCENT_BG,
          color: ACCENT,
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {index + 1}
      </div>

      {/* Percent */}
      <div className="flex items-center gap-1.5">
        <Percent size={14} style={{ color: GRAY_400 }} className="flex-shrink-0" />
        <input
          type="number"
          value={stufe.prozent}
          min={1}
          max={100}
          onChange={e => onUpdate({ prozent: parseInt(e.target.value) || 0 })}
          className="text-center font-semibold"
          style={{
            width: 56,
            padding: '7px 4px',
            borderRadius: 10,
            border: `1px solid ${GRAY_200}`,
            fontSize: 14,
            outline: 'none',
            color: GRAY_900,
          }}
          onFocus={e => focusStyle(e, true)}
          onBlur={e => focusStyle(e, false)}
        />
        <span style={{ color: GRAY_400, fontSize: 14 }}>%</span>
      </div>

      {/* Days */}
      <div className="flex items-center gap-1.5 ml-1">
        <Clock size={14} style={{ color: GRAY_400 }} className="flex-shrink-0" />
        <input
          type="number"
          value={stufe.tage}
          min={0}
          max={30}
          onChange={e => onUpdate({ tage: parseInt(e.target.value) || 0 })}
          className="text-center font-semibold"
          style={{
            width: 56,
            padding: '7px 4px',
            borderRadius: 10,
            border: `1px solid ${GRAY_200}`,
            fontSize: 14,
            outline: 'none',
            color: GRAY_900,
          }}
          onFocus={e => focusStyle(e, true)}
          onBlur={e => focusStyle(e, false)}
        />
        <span style={{ color: GRAY_400, fontSize: 14 }}>Tage</span>
      </div>

      <div className="flex-1" />

      {/* Delete */}
      {total > 1 && (
        <button
          type="button"
          onClick={onDelete}
          className="p-2 rounded-lg transition-colors flex-shrink-0"
          style={{ color: GRAY_300 }}
          onMouseOver={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.backgroundColor = '#fef2f2'; }}
          onMouseOut={e => { e.currentTarget.style.color = GRAY_300; e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}

function ToggleCard({ icon: Icon, title, subtitle, checked, onChange }) {
  return (
    <div
      className="flex items-start gap-4"
      style={{
        padding: '16px 18px',
        borderRadius: 14,
        border: `1px solid ${GRAY_200}`,
        background: '#fff',
      }}
    >
      <div
        className="flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          backgroundColor: checked ? ACCENT_BG : GRAY_100,
        }}
      >
        <Icon size={17} style={{ color: checked ? ACCENT : GRAY_400 }} />
      </div>
      <div className="flex-1 min-w-0">
        <p style={{ fontSize: 14, fontWeight: 600, color: GRAY_900 }}>{title}</p>
        <p style={{ fontSize: 13, color: GRAY_400, marginTop: 2, lineHeight: 1.5 }}>{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="flex-shrink-0 relative mt-1"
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
    </div>
  );
}