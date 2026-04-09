import React, { useState, useRef, useEffect } from "react";
import { X, FileUp, FileText, Trash2, Loader2, Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

const categories = [
  { id: 'allgemein', name: 'Allgemein' },
  { id: 'retouren', name: 'Retouren & Erstattungen' },
  { id: 'versand', name: 'Versand & Lieferung' },
  { id: 'zahlungen', name: 'Zahlungen & Bestellungen' },
  { id: 'produkte', name: 'Produkte & Nutzung' },
  { id: 'kommunikation', name: 'Kommunikation & E-Mail' },
  { id: 'eskalation', name: 'Eskalation & Spezialfälle' },
];

export default function PdfImportModal({ isOpen, onClose, onSave, activeCategory = 'allgemein' }) {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfProcessing, setPdfProcessing] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setPdfFile(null);
      setPdfPreview(null);
      setPdfProcessing(false);
      setDragOver(false);
    }
  }, [isOpen]);

  // Modal schließen bei Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) handleClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePdfSelect = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Bitte wähle eine PDF-Datei aus');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Die Datei ist zu groß (max. 10MB)');
      return;
    }

    setPdfFile(file);
    setPdfProcessing(true);

    try {
      // Upload file first
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // Extract text from PDF using AI
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            text_content: {
              type: "string",
              description: "The full text content extracted from the PDF"
            }
          },
          required: ["text_content"]
        }
      });

      if (result.status === 'success' && result.output) {
        setPdfPreview({
          title: file.name.replace('.pdf', ''),
          content: result.output.text_content || '',
          category: activeCategory,
        });
      } else {
        throw new Error(result.details || 'Fehler beim Verarbeiten der PDF');
      }
    } catch (error) {
      console.error('PDF processing error:', error);
      toast.error('Fehler beim Verarbeiten der PDF');
      setPdfFile(null);
    } finally {
      setPdfProcessing(false);
    }
  };

  const handleImportPdf = () => {
    if (!pdfPreview) return;

    onSave({
      title: pdfPreview.title,
      subtitle: 'Importiert aus PDF',
      category: pdfPreview.category,
      type: 'SOP',
      content: pdfPreview.content,
      labels: [{ label: 'PDF-Import', color: 'blue' }],
      confidence: 0,
      updatedAt: 'gerade eben',
      createdBy: 'User',
    });

    handleClose();
    toast.success('PDF erfolgreich importiert');
  };

  const handleClose = () => {
    setPdfFile(null);
    setPdfPreview(null);
    setPdfProcessing(false);
    onClose();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePdfSelect(file);
  };

  const handleTitleChange = (e) => {
    setPdfPreview(prev => ({ ...prev, title: e.target.value }));
  };

  const handleContentChange = (e) => {
    setPdfPreview(prev => ({ ...prev, content: e.target.value }));
  };

  const handleCategoryChange = (e) => {
    setPdfPreview(prev => ({ ...prev, category: e.target.value }));
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-900">PDF importieren</h2>
          <button 
            type="button"
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {!pdfFile ? (
            /* Upload Area */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                dragOver 
                  ? 'border-violet-500 bg-violet-50' 
                  : 'border-gray-300 hover:border-violet-400 hover:bg-violet-50'
              }`}
            >
              <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center mx-auto mb-4">
                <FileUp className="w-8 h-8 text-violet-600" />
              </div>
              <p className="text-gray-900 font-medium mb-1">
                PDF hier ablegen oder klicken zum Auswählen
              </p>
              <p className="text-sm text-gray-500">
                Unterstützt: .pdf (max. 10MB)
              </p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePdfSelect(file);
                }}
                className="hidden"
              />
            </div>
          ) : (
            /* Preview */
            <div className="space-y-4">
              {/* File Info */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{pdfFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPdfFile(null);
                    setPdfPreview(null);
                  }}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
              
              {/* Processing Status */}
              {pdfProcessing && (
                <div className="flex items-center gap-3 p-4 bg-violet-50 rounded-xl">
                  <Loader2 className="w-5 h-5 text-violet-600 animate-spin" />
                  <span className="text-violet-700">PDF wird verarbeitet...</span>
                </div>
              )}
              
              {/* Preview of extracted content */}
              {pdfPreview && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Titel
                    </label>
                    <input
                      type="text"
                      value={pdfPreview.title}
                      onChange={handleTitleChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Extrahierter Inhalt (kann bearbeitet werden)
                    </label>
                    <textarea
                      value={pdfPreview.content}
                      onChange={handleContentChange}
                      rows={8}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none text-sm outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      In Kategorie speichern
                    </label>
                    <select
                      value={pdfPreview.category}
                      onChange={handleCategoryChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>
          )}
          
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0 rounded-b-2xl">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 text-gray-600 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleImportPdf}
            disabled={!pdfPreview || pdfProcessing}
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Importieren
          </button>
        </div>
        
      </div>
    </div>
  );
}