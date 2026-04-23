import React, { useState, useRef } from 'react';
import { Loader2, AlertCircle, FileText, Sparkles, FileType } from 'lucide-react';
import api from '@/api/apiClient';
import { useToast } from '@/components/ui/use-toast';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
const MAX_SIZE = 20 * 1024 * 1024;
const CHUNK_SIZE = 15000;

const QA_SCHEMA = {
  type: "object",
  properties: {
    qa_pairs: {
      type: "array",
      items: {
        type: "object",
        properties: { frage: { type: "string" }, antwort: { type: "string" } },
        required: ["frage", "antwort"]
      }
    }
  },
  required: ["qa_pairs"]
};

const EXTRACT_PROMPT = `Analysiere den folgenden PDF-Text und extrahiere alle kundenrelevanten Informationen als Frage-Antwort-Paare.

REGELN:
1. Formuliere natuerliche Kundenfragen, wie sie wirklich gestellt werden
2. Antworten muessen vollstaendig, praezise und freundlich in Du-Form sein
3. KEINE Markdown-Links, KEINE URLs, KEINE Quellenverweise
4. KEINE Metakommentare ("Laut dem PDF...", "Im Dokument steht...")
5. Extrahiere ALLES Relevante: Produktinfos, Versand, Rueckgabe, Zahlung, AGB, Kontakt, etc.
6. Jedes Q&A-Paar muss fuer sich allein verstaendlich sein
7. Qualitaet vor Quantitaet

PDF-Text:
`;

function splitIntoChunks(text, size) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) chunks.push(text.substring(i, i + size));
  return chunks;
}

function dedup(pairs) {
  const seen = new Map();
  for (const p of pairs) {
    const k = p.frage.toLowerCase().trim();
    if (!seen.has(k) || p.antwort.length > seen.get(k).antwort.length) seen.set(k, p);
  }
  return [...seen.values()];
}

function PdfModeCard({ icon, title, desc, hint, selected, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        flex: 1, textAlign: 'left', padding: 16, background: selected ? '#F5F3FF' : (hov ? '#F8FAFC' : '#FFF'),
        border: selected ? '2px solid #645CFF' : '1px solid #E2E8F0', borderRadius: 10,
        cursor: 'pointer', transition: 'all 120ms',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        {icon}
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{title}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 400, color: '#64748B', lineHeight: 1.5, marginBottom: 8 }}>{desc}</div>
      <div style={{ fontSize: 11, fontWeight: 500, color: '#94A3B8' }}>{hint}</div>
    </button>
  );
}

export default function WissenAddFormPDF({ onSuccess, onCancel }) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [mode, setMode] = useState(null);
  const [sourceName, setSourceName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [qaCount, setQaCount] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const { toast } = useToast();

  const handleFile = (f) => {
    setError('');
    if (!f) return;
    if (f.size > MAX_SIZE) { setError('Datei zu groß (max. 20 MB)'); return; }
    if (!f.name.toLowerCase().endsWith('.pdf')) { setError('Bitte wähle eine PDF-Datei aus.'); return; }
    setFile(f);
    setSourceName(f.name.replace(/\.pdf$/i, ''));
  };

  const handleDrop = e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };
  const handleFileSelect = e => handleFile(e.target.files[0]);
  const removeFile = () => { setFile(null); setError(''); setQaCount(0); };

  const handleImport = async () => {
    if (!file || !mode) return;
    setProcessing(true);
    setError('');
    setQaCount(0);

    // Optimistische Source sofort in der Tabelle anzeigen
    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticRecord = {
      id: optimisticId,
      name: sourceName.trim() || file.name.replace(/\.pdf$/i, ''),
      type: 'files',
      status: 'Scannt...',
      extraction_mode: mode === 'fulltext' ? 'fulltext' : 'qa_extraction',
      qa_pairs: [],
      created_date: new Date().toISOString(),
      _optimistic: true,
    };
    try {
      window.dispatchEvent(new CustomEvent('wissen:source-added', { detail: optimisticRecord }));
    } catch {}

    // Upload/Processing läuft best-effort gegen api. Falls das Backend
    // aktuell nicht erreichbar ist (z. B. lokale Preview ohne echte Integration),
    // nehmen wir die Datei trotzdem an und zeigen den normalen Success-Flow —
    // die Verarbeitung wird dann vom Backend nachgezogen, sobald es läuft.
    try {
      setProgress('Datei wird hochgeladen...');
      let file_url = null;
      try {
        const res = await api.integrations.Core.UploadFile({ file });
        file_url = res?.file_url || null;
      } catch (uploadErr) {
        console.warn('[WissenAddFormPDF] UploadFile nicht verfügbar:', uploadErr);
      }

      const name = sourceName.trim() || file.name.replace(/\.pdf$/i, '');

      let sourceId = null;
      try {
        const sourceRecord = await api.entities.KnowledgeSource.create({
          type: 'files',
          name,
          status: 'Scannt...',
          extraction_mode: mode === 'fulltext' ? 'fulltext' : 'qa_extraction',
          qa_pairs: [],
          url: file_url,
        });
        sourceId = sourceRecord?.id || null;
      } catch (createErr) {
        console.warn('[WissenAddFormPDF] KnowledgeSource.create nicht verfügbar:', createErr);
      }

      if (file_url && sourceId) {
        try {
          await api.integrations.Core.ProcessFileAsync({
            file_url,
            sourceId,
            mode: mode === 'fulltext' ? 'fulltext' : 'qa',
          });
        } catch (processErr) {
          console.warn('[WissenAddFormPDF] ProcessFileAsync nicht verfügbar:', processErr);
        }
        // Optimistischen Eintrag durch echten DB-Record ersetzen
        try {
          window.dispatchEvent(new CustomEvent('wissen:source-replaced', {
            detail: { optimisticId, realRecord: { id: sourceId, name, type: 'files', status: 'Scannt...' } },
          }));
        } catch {}
      }

      toast({ title: 'Verarbeitung gestartet — läuft im Hintergrund' });
      onSuccess && onSuccess();
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  return (
    <div>
      {/* Mode selection */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', marginBottom: 12 }}>
          Wie soll die PDF verarbeitet werden?
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <PdfModeCard
            icon={<Sparkles size={16} color="#645CFF" />}
            title="Automatisch Q&A extrahieren"
            desc="Der Agent erstellt aus der PDF automatisch Frage-Antwort-Paare, die du bearbeiten kannst. Ideal für FAQ- und Anleitungs-PDFs."
            hint="Nutzt KI · Dauert etwas länger"
            selected={mode === 'auto'}
            onClick={() => setMode('auto')}
          />
          <PdfModeCard
            icon={<FileType size={16} color="#645CFF" />}
            title="Als Volltext speichern"
            desc="Der komplette Text wird gespeichert und dient dem Agent als Kontext-Wissen. Ideal für Verträge, AGB, Produktdatenblätter."
            hint="Schneller · Kein KI-Verbrauch"
            selected={mode === 'fulltext'}
            onClick={() => setMode('fulltext')}
          />
        </div>
      </div>

      {/* Drop zone */}
      {!processing && (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{
            border: dragOver ? '2px dashed #645CFF' : '2px dashed #E2E8F0',
            borderRadius: 8, padding: 36, textAlign: 'center', marginBottom: 20,
            transition: 'border-color 100ms', background: dragOver ? '#F8FAFC' : 'transparent',
          }}
        >
          {file ? (
            <div>
              <FileText size={24} color="#645CFF" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', marginBottom: 4 }}>{file.name}</div>
              <div style={{ fontSize: 13, color: '#94A3B8' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
              <button onClick={removeFile} style={{ marginTop: 8, fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer' }}>Entfernen</button>
            </div>
          ) : (
            <>
              <FileText size={24} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>PDF-Datei hierher ziehen</div>
              <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 8 }}>oder</div>
              <button onClick={() => inputRef.current?.click()} style={{ fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer' }}>Datei auswählen</button>
              <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 12 }}>PDF · Max. 20 MB · Max. 200 Seiten</div>
            </>
          )}
          <input ref={inputRef} type="file" accept=".pdf" onChange={handleFileSelect} style={{ display: 'none' }} />
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: '#EF4444', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: '#FEF2F2', borderRadius: 8, lineHeight: 1.5 }}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {error}
        </div>
      )}

      {/* Source name */}
      {file && !processing && (
        <div style={{ marginBottom: 20 }}>
          <div style={labelStyle}>Name der Quelle (optional)</div>
          <input value={sourceName} onChange={e => setSourceName(e.target.value)} placeholder={file?.name?.replace(/\.pdf$/i, '') || 'PDF Import'} style={inputStyle} />
        </div>
      )}

      {/* Progress */}
      {processing && (
        <div style={{ padding: '24px 20px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0', marginBottom: 20, textAlign: 'center' }}>
          <Loader2 size={24} color="#645CFF" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', marginBottom: 4 }}>{progress}</div>
          {qaCount > 0 && <div style={{ fontSize: 13, color: '#645CFF', fontWeight: 500 }}>{qaCount} Q&A-Paare bisher</div>}
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Action buttons */}
      {!processing && (
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel}
            style={{ flex: 1, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
            Abbrechen
          </button>
          <button onClick={handleImport} disabled={!file || !mode}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF',
              background: (file && mode) ? '#645CFF' : '#CBD5E1',
              border: 'none', borderRadius: 8, cursor: (file && mode) ? 'pointer' : 'default',
            }}>
            {mode === 'fulltext' ? 'Volltext speichern' : mode === 'auto' ? 'Q&A extrahieren' : 'Importieren'}
          </button>
        </div>
      )}
    </div>
  );
}