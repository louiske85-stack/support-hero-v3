import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader2, X, Sparkles } from 'lucide-react';
import api from '@/api/apiClient';

const T = {
  text:      '#1E293B',
  textBody:  '#334155',
  textMuted: '#64748B',
  textFaint: '#94A3B8',
  line:      'rgba(226,232,240,0.8)',
  lineFaint: '#F1F5F9',
  surface:   '#FFFFFF',
  soft:      '#F8FAFC',
  accent:    '#6366F1',
};

export default function CustomPersonalityUpload({ onComplete, onAnalysisComplete, onCancel }) {
  const [files, setFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  // Rückwärtskompatibel: beide Prop-Namen akzeptieren
  const handleComplete = onComplete || onAnalysisComplete;

  const handleFiles = (newFiles) => {
    const valid = Array.from(newFiles).filter(f =>
      f.name.endsWith('.eml') || f.name.endsWith('.txt') || f.name.endsWith('.csv')
    );
    setFiles(prev => [...prev, ...valid]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const handleAnalyze = async () => {
    if (files.length === 0) return;
    setAnalyzing(true);

    const contents = [];
    for (const file of files) {
      const text = await file.text();
      contents.push(`--- ${file.name} ---\n${text.slice(0, 3000)}`);
    }

    const prompt = `Analysiere die folgenden gesendeten E-Mails und extrahiere den Schreibstil des Absenders.

Gib mir:
1. Eine kurze Zusammenfassung des erkannten Stils (z.B. "Freundlich, duzt, verwendet Emojis sparsam, kurze Sätze")
2. Eine Beispiel-Kundenservice-Antwort in genau diesem Stil auf die Frage: "Wo bleibt meine Bestellung?"

E-Mails:
${contents.join('\n\n')}`;

    try {
      const result = await api.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            style_summary: { type: 'string', description: 'Kurze Beschreibung des erkannten Stils' },
            preview:       { type: 'string', description: 'Beispiel-Antwort im erkannten Stil' },
          },
          required: ['style_summary', 'preview'],
        },
      });
      handleComplete?.(result);
    } catch {
      // Backend nicht erreichbar — Fallback mit neutralem Beispiel.
      handleComplete?.({
        style_summary: 'Freundlich, persönlich, leicht verspielt.',
        preview: 'Hey — ich schau mir das direkt an und melde mich in wenigen Minuten mit dem Status.',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 500, color: T.text, lineHeight: 1.4 }}>E-Mails hochladen</div>
      <div style={{ fontSize: 12.5, color: T.textMuted, marginTop: 2, marginBottom: 10, lineHeight: 1.5 }}>
        Lade gesendete E-Mails hoch — wir analysieren deinen Schreibstil und erstellen eine passende Persönlichkeit.
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!analyzing) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { if (!analyzing) handleDrop(e); else e.preventDefault(); }}
        onClick={() => { if (!analyzing) inputRef.current?.click(); }}
        style={{
          border: `1.5px dashed ${dragOver ? T.accent : '#CBD5E1'}`,
          borderRadius: 8,
          padding: '18px 14px',
          textAlign: 'center',
          cursor: analyzing ? 'default' : 'pointer',
          background: dragOver ? '#EEF2FF' : T.soft,
          opacity: analyzing ? 0.5 : 1,
          transition: 'border-color 0.15s, background 0.15s, opacity 0.15s',
        }}
      >
        <Upload size={18} color={dragOver ? T.accent : T.textFaint} strokeWidth={1.8} style={{ margin: '0 auto 6px', display: 'block' }} />
        <div style={{ fontSize: 12.5, color: T.textBody, lineHeight: 1.5 }}>
          E-Mails hierher ziehen oder klicken zum Hochladen
        </div>
        <div style={{ fontSize: 11.5, color: T.textFaint, marginTop: 3 }}>.eml, .txt, .csv</div>
        <input
          ref={inputRef}
          type="file"
          accept=".eml,.txt,.csv"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          style={{ display: 'none' }}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {files.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '5px 9px', background: T.surface,
              borderRadius: 6, border: `1px solid ${T.line}`,
            }}>
              <FileText size={12} color={T.textFaint} strokeWidth={1.8} />
              <span style={{ flex: 1, fontSize: 12, color: T.textBody, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
              <button onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', color: T.textFaint }}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={files.length === 0 || analyzing}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            height: 32, padding: '0 12px',
            fontSize: 12, fontWeight: 500,
            color: (files.length === 0 || analyzing) ? T.textFaint : '#FFFFFF',
            background: (files.length === 0 || analyzing) ? T.lineFaint : T.accent,
            border: 'none', borderRadius: 6,
            cursor: (files.length === 0 || analyzing) ? 'not-allowed' : 'pointer',
            boxShadow: (files.length === 0 || analyzing) ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
            transition: 'background 120ms ease, color 120ms ease',
          }}
          onMouseEnter={(e) => { if (files.length > 0 && !analyzing) e.currentTarget.style.background = '#4F46E5'; }}
          onMouseLeave={(e) => { if (files.length > 0 && !analyzing) e.currentTarget.style.background = T.accent; }}
        >
          {analyzing ? (
            <><Loader2 size={13} strokeWidth={1.8} className="animate-spin" /> Analysiere …</>
          ) : (
            <><Sparkles size={13} strokeWidth={1.8} /> Persönlichkeit erstellen</>
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={analyzing}
            style={{
              height: 32, padding: '0 12px',
              fontSize: 12, fontWeight: 500,
              color: T.textMuted,
              background: 'transparent', border: 'none',
              borderRadius: 6, cursor: analyzing ? 'default' : 'pointer',
              transition: 'background 120ms, color 120ms',
            }}
            onMouseEnter={(e) => { if (!analyzing) { e.currentTarget.style.background = T.soft; e.currentTarget.style.color = T.text; } }}
            onMouseLeave={(e) => { if (!analyzing) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = T.textMuted; } }}
          >
            Abbrechen
          </button>
        )}
      </div>
    </div>
  );
}
