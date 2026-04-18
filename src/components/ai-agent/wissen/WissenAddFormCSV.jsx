import React, { useState, useRef } from 'react';
import { Loader2, AlertCircle, CheckCircle, FileSpreadsheet, MessageSquareText, Table } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const labelStyle = { fontSize: 11, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 };
const inputStyle = { width: '100%', padding: '10px 12px', fontSize: 14, color: '#1E293B', border: '1px solid #E2E8F0', borderRadius: 8, outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
const MAX_SIZE = 10 * 1024 * 1024;

function parseCSV(text) {
  const firstLine = text.split('\n')[0] || '';
  let delimiter = ',';
  if (firstLine.split(';').length > firstLine.split(',').length) delimiter = ';';
  if (firstLine.split('\t').length > firstLine.split(delimiter).length) delimiter = '\t';

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [], error: 'Die Datei enthält keine Daten.' };

  const parseRow = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseRow(lines[0]);
  const rows = lines.slice(1).map(l => parseRow(l));
  return { headers, rows, error: null };
}

function autoDetectColumns(headers) {
  const lower = headers.map(h => h.toLowerCase().replace(/[^a-zäöüß]/g, ''));
  let frageIdx = -1;
  let antwortIdx = -1;
  const frageKeywords = ['frage', 'question', 'fragen', 'questions', 'q'];
  const antwortKeywords = ['antwort', 'answer', 'antworten', 'answers', 'a', 'response'];
  for (let i = 0; i < lower.length; i++) {
    if (frageIdx === -1 && frageKeywords.some(k => lower[i].includes(k))) frageIdx = i;
    if (antwortIdx === -1 && antwortKeywords.some(k => lower[i].includes(k))) antwortIdx = i;
  }
  if (frageIdx === -1 && headers.length >= 2) frageIdx = 0;
  if (antwortIdx === -1 && headers.length >= 2) antwortIdx = frageIdx === 0 ? 1 : 0;
  return { frageIdx, antwortIdx };
}

function ModeCard({ icon, title, desc, hint, selected, onClick }) {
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

export default function WissenAddFormCSV({ onSuccess, onCancel }) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [mode, setMode] = useState(null); // 'qa' | 'table'
  const [parsed, setParsed] = useState(null);
  const [frageCol, setFrageCol] = useState(-1);
  const [antwortCol, setAntwortCol] = useState(-1);
  const [sourceName, setSourceName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const { toast } = useToast();

  const handleFile = async (f) => {
    setError('');
    setParsed(null);
    if (!f) return;
    if (f.size > MAX_SIZE) { setError('Datei zu groß (max. 10 MB)'); return; }
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['csv', 'tsv', 'txt'].includes(ext)) { setError('Bitte wähle eine CSV- oder TSV-Datei.'); return; }
    setFile(f);
    setSourceName(f.name.replace(/\.[^.]+$/, ''));
    const text = await f.text();
    const result = parseCSV(text);
    if (result.error) { setError(result.error); return; }
    if (mode === 'qa' && result.headers.length < 2) {
      setError('Die CSV-Datei muss mindestens zwei Spalten enthalten (Frage und Antwort).');
      return;
    }
    const { frageIdx, antwortIdx } = autoDetectColumns(result.headers);
    setFrageCol(frageIdx);
    setAntwortCol(antwortIdx);
    setParsed(result);
  };

  const handleDrop = e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };
  const handleFileSelect = e => handleFile(e.target.files[0]);
  const removeFile = () => { setFile(null); setParsed(null); setError(''); setFrageCol(-1); setAntwortCol(-1); };

  const validPairs = parsed && mode === 'qa' ? parsed.rows.filter(row => {
    const frage = (row[frageCol] || '').trim();
    const antwort = (row[antwortCol] || '').trim();
    return frage && antwort;
  }) : [];
  const skippedCount = parsed && mode === 'qa' ? parsed.rows.length - validPairs.length : 0;

  const canImportQa = mode === 'qa' && parsed && frageCol >= 0 && antwortCol >= 0 && frageCol !== antwortCol && validPairs.length > 0;
  const canImportTable = mode === 'table' && parsed && parsed.headers.length > 0 && parsed.rows.length > 0;
  const canImport = canImportQa || canImportTable;

  const handleImport = async () => {
    if (!canImport) return;
    setSaving(true);
    const name = sourceName.trim() || file.name.replace(/\.[^.]+$/, '') || 'CSV Import';

    try {
      if (mode === 'qa') {
        const qaPairs = validPairs.map(row => ({
          frage: (row[frageCol] || '').trim(),
          antwort: (row[antwortCol] || '').trim(),
          source_domain: 'CSV',
          is_active: true,
        }));
        await base44.entities.KnowledgeSource.create({
          type: 'qna',
          name,
          status: 'Aktiv',
          import_mode: 'qa_mapping',
          qa_pairs: qaPairs,
        });
        toast({ title: `${qaPairs.length} Q&A-Paare aus CSV importiert` });
      } else {
        // Table mode — store all columns and rows
        const columns = parsed.headers;
        const rows = parsed.rows.map(row => {
          const obj = {};
          columns.forEach((col, i) => { obj[col] = row[i] || ''; });
          return obj;
        });
        await base44.entities.KnowledgeSource.create({
          type: 'qna',
          name,
          status: 'Aktiv',
          import_mode: 'table',
          table_data: {
            columns,
            rows,
            total_rows: rows.length,
            total_columns: columns.length,
          },
          qa_pairs: [],
        });
        toast({ title: `CSV als Tabelle gespeichert (${rows.length} Zeilen, ${columns.length} Spalten)` });
      }
      onSuccess && onSuccess();
    } catch (err) {
      console.error('CSV import error:', err);
      toast({ title: 'Fehler beim Importieren. Bitte versuche es erneut.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Mode selection */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', marginBottom: 12 }}>
          Wie soll die CSV verarbeitet werden?
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <ModeCard
            icon={<MessageSquareText size={16} color="#645CFF" />}
            title="Als Q&A importieren"
            desc="Ideal für FAQ-CSVs. Du wählst eine Spalte für Fragen und eine für Antworten — jede Zeile wird zu einem Q&A-Paar."
            hint="Benötigt Frage- und Antwort-Spalte"
            selected={mode === 'qa'}
            onClick={() => { setMode('qa'); setParsed(null); setFile(null); setError(''); }}
          />
          <ModeCard
            icon={<Table size={16} color="#645CFF" />}
            title="Als Tabelle speichern"
            desc="Ideal für Produktlisten, Preise, Versandtarife. Die komplette CSV wird mit allen Spalten gespeichert und dient dem Agent als Referenz."
            hint="Alle Spalten werden erhalten"
            selected={mode === 'table'}
            onClick={() => { setMode('table'); setParsed(null); setFile(null); setError(''); }}
          />
        </div>
      </div>

      {/* Drop zone */}
      {mode && !parsed && !saving && (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{ border: dragOver ? '2px dashed #645CFF' : '2px dashed #E2E8F0', borderRadius: 8, padding: 36, textAlign: 'center', marginBottom: 20, transition: 'border-color 100ms', background: dragOver ? '#F8FAFC' : 'transparent' }}
        >
          {file && !parsed ? (
            <div>
              <FileSpreadsheet size={24} color="#645CFF" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B', marginBottom: 4 }}>{file.name}</div>
              <div style={{ fontSize: 13, color: '#94A3B8' }}>{(file.size / 1024).toFixed(1)} KB</div>
              <button onClick={removeFile} style={{ marginTop: 8, fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer' }}>Entfernen</button>
            </div>
          ) : (
            <>
              <FileSpreadsheet size={24} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: 14, fontWeight: 500, color: '#64748B', marginBottom: 4 }}>CSV-Datei hierher ziehen</div>
              <div style={{ fontSize: 13, color: '#94A3B8', marginBottom: 8 }}>oder</div>
              <button onClick={() => inputRef.current?.click()} style={{ fontSize: 13, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer' }}>Datei auswählen</button>
              <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 12 }}>CSV, TSV · Max. 10 MB</div>
            </>
          )}
          <input ref={inputRef} type="file" accept=".csv,.tsv,.txt" onChange={handleFileSelect} style={{ display: 'none' }} />
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#EF4444', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: '#FEF2F2', borderRadius: 8 }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* ─── Q&A MODE PREVIEW ─── */}
      {parsed && mode === 'qa' && (
        <div style={{ marginBottom: 20 }}>
          <FileInfoBar file={file} parsed={parsed} onRemove={removeFile} />
          {/* Column mapping */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={labelStyle}>Spalte für Frage</div>
              <select value={frageCol} onChange={e => setFrageCol(Number(e.target.value))} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value={-1}>— Spalte wählen —</option>
                {parsed.headers.map((h, i) => <option key={i} value={i}>{h || `Spalte ${i + 1}`}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <div style={labelStyle}>Spalte für Antwort</div>
              <select value={antwortCol} onChange={e => setAntwortCol(Number(e.target.value))} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value={-1}>— Spalte wählen —</option>
                {parsed.headers.map((h, i) => <option key={i} value={i}>{h || `Spalte ${i + 1}`}</option>)}
              </select>
            </div>
          </div>
          {frageCol === antwortCol && frageCol >= 0 && (
            <div style={{ fontSize: 12, color: '#EF4444', marginBottom: 12 }}>Frage und Antwort müssen unterschiedliche Spalten sein.</div>
          )}
          {/* Q&A Preview */}
          {frageCol >= 0 && antwortCol >= 0 && frageCol !== antwortCol && (
            <div style={{ marginBottom: 16 }}>
              <div style={labelStyle}>Vorschau (erste 5 Zeilen)</div>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ display: 'flex', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <div style={{ flex: 1, padding: '8px 12px', fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Frage</div>
                  <div style={{ flex: 1, padding: '8px 12px', fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Antwort</div>
                </div>
                {parsed.rows.slice(0, 5).map((row, i) => (
                  <div key={i} style={{ display: 'flex', borderBottom: i < 4 && i < parsed.rows.length - 1 ? '1px solid #F1F5F9' : 'none' }}>
                    <div style={{ flex: 1, padding: '8px 12px', fontSize: 13, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {(row[frageCol] || '').trim() || <span style={{ color: '#CBD5E1' }}>—</span>}
                    </div>
                    <div style={{ flex: 1, padding: '8px 12px', fontSize: 13, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {(row[antwortCol] || '').trim() || <span style={{ color: '#CBD5E1' }}>—</span>}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>
                <CheckCircle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} color="#16A34A" />
                {validPairs.length} gültige Q&A-Paare{skippedCount > 0 ? ` · ${skippedCount} Zeilen übersprungen (leer)` : ''}
              </div>
            </div>
          )}
          {validPairs.length === 0 && frageCol >= 0 && antwortCol >= 0 && frageCol !== antwortCol && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#EF4444', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: '#FEF2F2', borderRadius: 8 }}>
              <AlertCircle size={14} /> Keine gültigen Q&A-Paare gefunden.
            </div>
          )}
          <SourceNameInput value={sourceName} onChange={setSourceName} placeholder={file?.name} />
        </div>
      )}

      {/* ─── TABLE MODE PREVIEW ─── */}
      {parsed && mode === 'table' && (
        <div style={{ marginBottom: 20 }}>
          <FileInfoBar file={file} parsed={parsed} onRemove={removeFile} />
          {/* Full table preview */}
          <div style={{ marginBottom: 16 }}>
            <div style={labelStyle}>Vorschau (erste 5 Zeilen, alle {parsed.headers.length} Spalten)</div>
            <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'auto', maxHeight: 260 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', position: 'sticky', top: 0, zIndex: 1 }}>
                    {parsed.headers.map((h, i) => (
                      <th key={i} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#64748B', fontSize: 11, textTransform: 'uppercase', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                        {h || `Spalte ${i + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsed.rows.slice(0, 5).map((row, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#FFF' : '#FAFBFC' }}>
                      {parsed.headers.map((_, j) => (
                        <td key={j} style={{ padding: '8px 12px', color: '#334155', borderBottom: '1px solid #F1F5F9', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {(row[j] || '').trim() || <span style={{ color: '#CBD5E1' }}>—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 8 }}>
              <CheckCircle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} color="#16A34A" />
              {parsed.rows.length} Zeilen · {parsed.headers.length} Spalten
            </div>
          </div>
          <SourceNameInput value={sourceName} onChange={setSourceName} placeholder={file?.name} />
        </div>
      )}

      {/* Action buttons */}
      {!saving && (
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel}
            style={{ flex: 1, padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#64748B', background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer' }}>
            Abbrechen
          </button>
          <button onClick={handleImport} disabled={!canImport}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '10px 20px', fontSize: 14, fontWeight: 500, color: '#FFF',
              background: canImport ? '#645CFF' : '#CBD5E1',
              border: 'none', borderRadius: 8, cursor: canImport ? 'pointer' : 'default',
            }}>
            {mode === 'table' ? 'Als Tabelle speichern' : mode === 'qa' ? `${validPairs.length > 0 ? validPairs.length + ' ' : ''}Q&A importieren` : 'Importieren'}
          </button>
        </div>
      )}

      {saving && (
        <div style={{ padding: '24px 20px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0', textAlign: 'center' }}>
          <Loader2 size={24} color="#645CFF" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>Importiere...</div>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}

function FileInfoBar({ file, parsed, onRemove }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0', marginBottom: 16 }}>
      <FileSpreadsheet size={18} color="#645CFF" />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{file.name}</div>
        <div style={{ fontSize: 12, color: '#94A3B8' }}>{(file.size / 1024).toFixed(1)} KB · {parsed.rows.length} Zeilen · {parsed.headers.length} Spalten</div>
      </div>
      <button onClick={onRemove} style={{ fontSize: 12, fontWeight: 500, color: '#645CFF', background: 'none', border: 'none', cursor: 'pointer' }}>Andere Datei</button>
    </div>
  );
}

function SourceNameInput({ value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={labelStyle}>Name der Quelle (optional)</div>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder || 'CSV Import'} style={inputStyle} />
    </div>
  );
}