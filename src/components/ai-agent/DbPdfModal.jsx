import React, { useState, useRef } from "react";
import { X, FileUp, FileText, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

const CATEGORIES_LIST = [
  { id: 'allgemein', name: 'Allgemein' },
  { id: 'retouren', name: 'Retouren & Erstattungen' },
  { id: 'versand', name: 'Versand & Lieferung' },
  { id: 'zahlungen', name: 'Zahlungen & Bestellungen' },
  { id: 'produkte', name: 'Produkte & Nutzung' },
  { id: 'eskalation', name: 'Eskalation & Spezialfälle' },
];

export default function DbPdfModal({ defaultCategory, onImport, onClose }) {
  const [file, setFile] = useState(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(defaultCategory || 'allgemein');
  const [processing, setProcessing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handlePdfSelect = async (f) => {
    if (!f || f.type !== 'application/pdf') { toast.error('Bitte PDF-Datei auswählen'); return; }
    if (f.size > 10 * 1024 * 1024) { toast.error('Max. 10MB'); return; }
    setFile(f);
    setTitle(f.name.replace('.pdf', ''));
    setProcessing(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: f });
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: { type: "object", properties: { text_content: { type: "string" } }, required: ["text_content"] }
      });
      if (result.status === 'success' && result.output) {
        setContent(result.output.text_content || '');
      } else throw new Error(result.details || 'Fehler');
    } catch {
      toast.error('Fehler beim Verarbeiten');
      setFile(null); setTitle('');
    } finally { setProcessing(false); }
  };

  const handleImport = () => {
    if (!title.trim() || !content.trim()) return;
    onImport({
      id: Date.now(), title: title.trim(), subtitle: 'Importiert aus PDF',
      content: content.trim(), category, type: 'SOP',
      labels: [{ label: 'PDF-Import', color: 'gray' }],
      confidence: 0, updatedAt: 'gerade eben', createdBy: 'User',
    });
  };

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #E3E3E0', borderRadius: 6, fontSize: 14, outline: 'none' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
      onClick={onClose} className="b44-overlay">
      <div style={{ background: '#FFFFFF', borderRadius: 12, width: '100%', maxWidth: 520, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderBottom: '1px solid #E3E3E0' }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#0A2540' }}>PDF importieren</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#697386" /></button>
        </div>

        <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
          {!file ? (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={e => { e.preventDefault(); setDragOver(false); }}
              onDrop={e => { e.preventDefault(); setDragOver(false); handlePdfSelect(e.dataTransfer.files?.[0]); }}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragOver ? '#635BFF' : '#E3E3E0'}`, borderRadius: 8,
                padding: 48, textAlign: 'center', cursor: 'pointer',
                background: dragOver ? '#F6F8FA' : '#FFFFFF',
              }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 24, background: '#F6F8FA', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <FileUp size={24} color="#697386" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#0A2540' }}>PDF hier ablegen oder klicken</div>
              <div style={{ fontSize: 13, color: '#697386', marginTop: 4 }}>Max. 10MB</div>
              <input ref={fileInputRef} type="file" accept=".pdf" onChange={e => handlePdfSelect(e.target.files?.[0])} style={{ display: 'none' }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: '#F6F8FA', borderRadius: 8 }}>
                <FileText size={20} color="#697386" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#0A2540' }}>{file.name}</div>
                  <div style={{ fontSize: 12, color: '#697386' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
                <button onClick={() => { setFile(null); setContent(''); setTitle(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} color="#697386" /></button>
              </div>
              {processing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, background: '#F6F8FA', borderRadius: 8 }}>
                  <Loader2 size={16} color="#635BFF" className="animate-spin" />
                  <span style={{ fontSize: 13, color: '#697386' }}>PDF wird verarbeitet...</span>
                </div>
              )}
              {!processing && content && (
                <>
                  <div><label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Titel</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} /></div>
                  <div><label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Kategorie</label>
                    <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inputStyle, background: '#FFFFFF' }}>
                      {CATEGORIES_LIST.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select></div>
                  <div><label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#425466', marginBottom: 6 }}>Extrahierter Inhalt</label>
                    <textarea value={content} onChange={e => setContent(e.target.value)} rows={8}
                      style={{ ...inputStyle, resize: 'none', lineHeight: 1.6 }} /></div>
                </>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: 24, borderTop: '1px solid #E3E3E0' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0', background: '#FFFFFF', color: '#425466', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Abbrechen</button>
          <button onClick={handleImport} disabled={processing || !content}
            style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: '#635BFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer', opacity: processing || !content ? 0.5 : 1 }}>
            Importieren
          </button>
        </div>
      </div>
    </div>
  );
}