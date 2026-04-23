import React, { useState, useEffect } from "react";
import { X, Check, Loader2, Save } from "lucide-react";

const categories = [
  { id: 'allgemein', name: 'Allgemein' },
  { id: 'retouren', name: 'Retouren & Erstattungen' },
  { id: 'versand', name: 'Versand & Lieferung' },
  { id: 'zahlungen', name: 'Zahlungen & Bestellungen' },
  { id: 'produkte', name: 'Produkte & Nutzung' },
  { id: 'kommunikation', name: 'Kommunikation & E-Mail' },
  { id: 'eskalation', name: 'Eskalation & Spezialfälle' },
];

export default function EditDocumentModal({ isOpen, onClose, onSave, document }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('allgemein');
  const [type, setType] = useState('SOP');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Sync with document when opening
  useEffect(() => {
    if (document && isOpen) {
      setTitle(document.title || '');
      setCategory(document.category || 'allgemein');
      setType(document.type || 'SOP');
      setDescription(document.subtitle || '');
      setContent(document.content || '');
      setTags((document.labels || []).map(l => l.label));
      setTagInput('');
      setErrors({});
      setIsSubmitting(false);
    }
  }, [document, isOpen]);

  // Modal schließen bei Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose, isOpen]);

  // Tag hinzufügen
  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags(prevTags => [...prevTags, trimmedTag]);
      setTagInput('');
    }
  };

  // Tag bei Enter hinzufügen
  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // Tag entfernen
  const handleRemoveTag = (tagToRemove) => {
    setTags(prevTags => prevTags.filter(tag => tag !== tagToRemove));
  };

  // Validierung
  const validate = () => {
    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Titel ist erforderlich';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Speichern
  const handleSubmit = async () => {
    if (!validate()) return;
    
    setIsSubmitting(true);
    
    try {
      const updatedDoc = {
        ...document,
        title: title.trim(),
        subtitle: description.trim(),
        category: category,
        type: type,
        content: content.trim(),
        labels: tags.map(tag => ({ label: tag, color: 'violet' })),
        updatedAt: 'gerade eben',
      };
      
      onSave(updatedDoc);
      onClose();
    } catch (error) {
      console.error('Fehler beim Speichern:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !document) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-900">Dokument bearbeiten</h2>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        {/* Content - Scrollbar */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Titel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titel <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z.B. Rückerstattung initiieren"
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all ${
                errors.title ? 'border-red-500' : 'border-gray-200'
              }`}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>
          
          {/* Kategorie */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 bg-white outline-none"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Typ */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Typ
            </label>
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setType('SOP')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  type === 'SOP' 
                    ? 'border-2 border-violet-500 bg-violet-50 text-violet-700' 
                    : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                SOP
              </button>
              <button 
                type="button"
                onClick={() => setType('Anleitung')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  type === 'Anleitung' 
                    ? 'border-2 border-violet-500 bg-violet-50 text-violet-700' 
                    : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Anleitung
              </button>
            </div>
          </div>
          
          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            
            {/* Vorhandene Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map(tag => (
                  <span 
                    key={tag}
                    className="flex items-center gap-1 px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-sm"
                  >
                    {tag}
                    <button 
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-violet-900 ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            
            {/* Tag Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Tag hinzufügen..."
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
              />
              <button
                type="button"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors"
              >
                Hinzufügen
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Enter drücken zum Hinzufügen</p>
          </div>
          
          {/* Beschreibung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beschreibung
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kurze Beschreibung des Dokuments..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
            />
          </div>
          
          {/* Inhalt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Inhalt / Anleitung für den Agenten
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Der Inhalt des Dokuments, den der Agent lernen soll..."
              rows={8}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none outline-none"
            />
          </div>
          
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-gray-600 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              height: 32, padding: '0 12px',
              fontSize: 12, fontWeight: 500,
              color: (isSubmitting || !title.trim()) ? '#94A3B8' : '#FFFFFF',
              background: (isSubmitting || !title.trim()) ? '#F1F5F9' : '#6366F1',
              border: 'none', borderRadius: 6,
              cursor: (isSubmitting || !title.trim()) ? 'not-allowed' : 'pointer',
              boxShadow: (isSubmitting || !title.trim()) ? 'none' : '0 1px 2px rgba(99,102,241,0.25)',
              transition: 'background 120ms ease, color 120ms ease',
            }}
            onMouseEnter={(e) => { if (!isSubmitting && title.trim()) e.currentTarget.style.background = '#4F46E5'; }}
            onMouseLeave={(e) => { if (!isSubmitting && title.trim()) e.currentTarget.style.background = '#6366F1'; }}
          >
            {isSubmitting ? (
              <><Loader2 size={14} strokeWidth={1.8} className="animate-spin" /> Speichert …</>
            ) : (
              <><Save size={14} strokeWidth={1.8} /> Speichern</>
            )}
          </button>
        </div>
        
      </div>
    </div>
  );
}