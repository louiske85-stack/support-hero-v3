import React, { useState } from 'react';
import { Plus, RotateCw } from 'lucide-react';
import CustomPersonalityUpload from './CustomPersonalityUpload';

const STANDARD_OPTIONS = [
  { key: 'friendly', label: 'Freundlich & Locker', desc: 'Duzt die Kunden, entspannt und nahbar', preview: 'Hey! Danke für deine Nachricht. Lass mich kurz schauen, was ich für dich tun kann...' },
  { key: 'professional', label: 'Professionell & Höflich', desc: 'Siezt die Kunden, sachlich und formell', preview: 'Vielen Dank für Ihre Anfrage. Ich werde Ihr Anliegen umgehend prüfen...' },
  { key: 'empathetic', label: 'Empathisch & Warm', desc: 'Einfühlsam, geht auf Emotionen ein', preview: 'Das verstehe ich total, das ist wirklich ärgerlich. Ich kümmere mich sofort darum...' },
  { key: 'direct', label: 'Direkt & Effizient', desc: 'Kurz, lösungsorientiert, auf den Punkt', preview: 'Bestellung #1234 wurde storniert. Erstattung erfolgt in 3-5 Werktagen.' },
];

export function RadioDot({ selected }) {
  return (
    <span style={{
      width: 15, height: 15, borderRadius: '50%',
      border: selected ? '4px solid #6366F1' : '1.5px solid #CBD5E1',
      background: '#FFFFFF', flexShrink: 0, transition: 'border 120ms',
      boxSizing: 'border-box',
    }} />
  );
}

function Row({ label, desc, preview, selected, onClick, isLast }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, width: '100%', textAlign: 'left',
        padding: '12px 16px',
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        background: selected ? '#F8FAFC' : (hov ? '#FAFBFC' : '#FFFFFF'),
        cursor: 'pointer', border: 'none',
        transition: 'background 120ms',
      }}>
      <RadioDot selected={selected} />
      <div style={{ minWidth: 0, flex: '0 0 auto', width: 240 }}>
        <div style={{ fontSize: 13, fontWeight: selected ? 600 : 500, color: '#1E293B', lineHeight: 1.4 }}>{label}</div>
        <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2, lineHeight: 1.45 }}>{desc}</div>
      </div>
      {selected && preview && (
        <div style={{
          flex: 1, minWidth: 0, fontSize: 12.5, color: '#475569',
          paddingLeft: 14, borderLeft: '1px solid #F1F5F9',
          overflow: 'hidden', textOverflow: 'ellipsis',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          whiteSpace: 'normal', lineHeight: 1.55,
        }}>
          {preview}
        </div>
      )}
    </button>
  );
}

export default function PersonalitySection({ value, onChange }) {
  const selected = value || 'friendly';
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showUpload, setShowUpload] = useState(false);

  const hasCustom = !!analysisResult;
  const isCustomSelected = selected === 'custom';
  const current = STANDARD_OPTIONS.find(o => o.key === selected);
  const previewText = isCustomSelected ? analysisResult?.preview : current?.preview;

  const handleAnalysisComplete = (result) => {
    setAnalysisResult(result);
    setShowUpload(false);
    onChange('custom');
  };

  return (
    <div>
      <div>
        {STANDARD_OPTIONS.map((opt, i) => (
          <Row key={opt.key} label={opt.label} desc={opt.desc} preview={opt.preview}
            selected={selected === opt.key}
            isLast={i === STANDARD_OPTIONS.length - 1 && !hasCustom}
            onClick={() => { setShowUpload(false); onChange(opt.key); }} />
        ))}
        {hasCustom && (
          <Row label="Benutzerdefiniert" desc={analysisResult.style_summary} preview={analysisResult.preview}
            selected={isCustomSelected} isLast
            onClick={() => { setShowUpload(false); onChange('custom'); }} />
        )}

        <div style={{ padding: '10px 14px', background: '#FFF', borderTop: '1px solid #F1F5F9' }}>
          <button
            type="button"
            onClick={() => setShowUpload(s => !s)}
            style={{
              padding: '6px 10px', fontSize: 13, fontWeight: 500,
              color: '#475569', background: 'none', border: 'none',
              display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer',
              borderRadius: 6,
            }}
          >
            {hasCustom ? <><RotateCw size={13} />Persönlichkeit neu erstellen</> : <><Plus size={13} />Eigene Persönlichkeit erstellen</>}
          </button>
        </div>
      </div>

      {showUpload && (
        <div style={{ marginTop: 12, padding: 14, border: '1px solid #E2E8F0', borderRadius: 10, background: '#FAFBFC' }}>
          <CustomPersonalityUpload onAnalysisComplete={handleAnalysisComplete} />
        </div>
      )}
    </div>
  );
}
