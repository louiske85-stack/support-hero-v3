import React from "react";
import { Folder, Plus, Upload, FileText, Target, Clock, CheckCircle } from "lucide-react";
import { Droppable, Draggable } from "@hello-pangea/dnd";

function MetricCard({ icon: Icon, label, value }) {
  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #E3E3E0', borderRadius: 8,
      padding: 16, display: 'flex', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8, background: '#F6F8FA',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={18} color="#697386" />
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#697386' }}>{label}</div>
        <div style={{ fontSize: 20, fontWeight: 600, color: '#0A2540' }}>{value}</div>
      </div>
    </div>
  );
}

function DocCard({ doc, selected, onClick, isDragging }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#FFFFFF', border: '1px solid #E3E3E0', borderRadius: 8,
        padding: 20, cursor: 'pointer', transition: 'border-color 0.1s',
        borderColor: selected ? '#635BFF' : isDragging ? '#635BFF' : '#E3E3E0',
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.borderColor = '#D1D5DB'; }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.borderColor = '#E3E3E0'; }}
    >
      {/* Row 1: Tags + Confidence */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(doc.labels || []).map((label, i) => (
            <span key={i} style={{
              fontSize: 11, fontWeight: 500, color: '#697386',
              background: '#F6F8FA', padding: '3px 8px', borderRadius: 4,
            }}>{label.label}</span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: '#0A2540' }}>{doc.confidence}%</span>
          <CheckCircle size={14} color="#0CBF64" />
        </div>
      </div>

      {/* Row 2: Title */}
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540', marginTop: 10 }}>
        {doc.title}
      </div>

      {/* Row 3: Description */}
      {doc.subtitle && (
        <div style={{ fontSize: 13, color: '#697386', marginTop: 4 }}>
          {doc.subtitle}
        </div>
      )}

      {/* Row 4: Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12 }}>
        <Clock size={12} color="#8898AA" />
        <span style={{ fontSize: 12, color: '#8898AA' }}>{doc.updatedAt}</span>
      </div>
    </div>
  );
}

function EmptyState({ onCreateDoc, onUploadPdf }) {
  return (
    <div style={{
      border: '2px dashed #E3E3E0', borderRadius: 8, padding: 48,
      textAlign: 'center', background: '#FFFFFF',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 24, background: '#F6F8FA',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
      }}>
        <FileText size={24} color="#697386" />
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#0A2540', marginBottom: 4 }}>
        Noch keine Dokumente
      </div>
      <div style={{ fontSize: 13, color: '#697386', marginBottom: 24 }}>
        Erstelle dein erstes Dokument oder importiere eine PDF.
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <button onClick={onCreateDoc} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', borderRadius: 6, border: 'none',
          background: '#635BFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer',
        }}>
          <Plus size={16} /> Dokument
        </button>
        <button onClick={onUploadPdf} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0',
          background: '#FFFFFF', color: '#425466', fontSize: 13, fontWeight: 500, cursor: 'pointer',
        }}>
          <Upload size={16} /> PDF importieren
        </button>
      </div>
    </div>
  );
}

export default function DbDocumentGrid({
  categoryLabel, categoryId, documents = [],
  selectedDocument, onSelectDocument,
  onCreateDoc, onUploadPdf, isDragOver,
}) {
  const hasDocuments = documents.length > 0;
  const avgConfidence = hasDocuments
    ? Math.round(documents.reduce((s, d) => s + (d.confidence || 0), 0) / documents.length)
    : 0;

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: '#FFFFFF' }}>
      <div style={{ padding: 24 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Folder size={18} color="#697386" />
            <span style={{ fontSize: 16, fontWeight: 600, color: '#0A2540' }}>
              Dokumente in '{categoryLabel}'
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={onCreateDoc} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 6, border: 'none',
              background: '#635BFF', color: '#FFFFFF', fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}>
              <Plus size={16} /> Dokument
            </button>
            <button onClick={onUploadPdf} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 6, border: '1px solid #E3E3E0',
              background: '#FFFFFF', color: '#425466', fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}>
              <Upload size={16} /> PDF importieren
            </button>
          </div>
        </div>

        {hasDocuments && (
          <>
            {/* Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <MetricCard icon={FileText} label="Dokumente" value={String(documents.length)} />
              <MetricCard icon={Target} label="Durchschn. Konfidenz" value={`${avgConfidence}%`} />
              <MetricCard icon={Clock} label="Zuletzt bearbeitet" value="vor 2 Tagen" />
            </div>

            {/* Document Cards */}
            <Droppable droppableId={categoryId} type="DOCUMENT">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, minHeight: 80,
                    borderRadius: 8, transition: 'background 0.15s',
                    background: snapshot.isDraggingOver ? '#F6F8FA' : 'transparent',
                  }}
                >
                  {documents.map((doc, index) => (
                    <Draggable key={doc.id} draggableId={String(doc.id)} index={index}>
                      {(prov, snap) => (
                        <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}>
                          <DocCard
                            doc={doc}
                            selected={selectedDocument?.id === doc.id}
                            onClick={() => onSelectDocument?.(doc)}
                            isDragging={snap.isDragging}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </>
        )}

        {!hasDocuments && (
          <Droppable droppableId={categoryId} type="DOCUMENT">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                <EmptyState onCreateDoc={onCreateDoc} onUploadPdf={onUploadPdf} />
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        )}
      </div>
    </div>
  );
}