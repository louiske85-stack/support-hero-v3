import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function CustomPersonalityUpload({ onAnalysisComplete }) {
  const [files, setFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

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

  const removeFile = (idx) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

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

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          style_summary: { type: 'string', description: 'Kurze Beschreibung des erkannten Stils' },
          preview: { type: 'string', description: 'Beispiel-Antwort im erkannten Stil' },
        },
        required: ['style_summary', 'preview'],
      },
    });

    setAnalyzing(false);
    onAnalysisComplete(result);
  };

  return (
    <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>E-Mails hochladen</div>
      <div style={{ fontSize: 13, color: '#64748B', marginBottom: 12 }}>
        Lade deine gesendeten E-Mails hoch, und wir analysieren deinen Schreibstil um eine passende Antwortpersönlichkeit zu erstellen.
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!analyzing) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { if (!analyzing) handleDrop(e); else e.preventDefault(); }}
        onClick={() => { if (!analyzing) inputRef.current?.click(); }}
        style={{
          border: `2px dashed ${dragOver ? '#645CFF' : '#CBD5E1'}`,
          borderRadius: 8,
          padding: '28px 16px',
          textAlign: 'center',
          cursor: analyzing ? 'default' : 'pointer',
          background: dragOver ? '#F5F3FF' : '#FAFAFA',
          opacity: analyzing ? 0.5 : 1,
          transition: 'border-color 0.15s, background 0.15s, opacity 0.15s',
        }}
      >
        <Upload size={24} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
        <div style={{ fontSize: 14, color: '#64748B' }}>E-Mails hierher ziehen oder klicken zum Hochladen</div>
        <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>.eml, .txt, .csv Dateien</div>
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
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {files.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 10px', background: '#F8FAFC', borderRadius: 6, border: '1px solid #E2E8F0',
            }}>
              <FileText size={14} color="#64748B" />
              <span style={{ flex: 1, fontSize: 13, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
              <button onClick={(e) => { e.stopPropagation(); removeFile(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                <X size={14} color="#94A3B8" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Analyze button */}
      <Button
        onClick={handleAnalyze}
        disabled={files.length === 0 || analyzing}
        variant="outline"
        style={{ marginTop: 12, background: '#FFF', border: '1px solid #D1D5DB', color: '#334155' }}
      >
        {analyzing ? (
          <><Loader2 size={16} className="animate-spin mr-2" /> Persönlichkeit wird analysiert...</>
        ) : (
          'Persönlichkeit analysieren und erstellen'
        )}
      </Button>

    </div>
  );
}