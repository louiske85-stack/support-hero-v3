import React, { useState } from "react";
import { FileText, Edit3, Trash2, X, Maximize2, ZoomIn, ZoomOut, Download, Info, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

// Parses Basis-SOP content into structured sections
const parseBasisSopContent = (content) => {
  if (!content) return null;
  
  const sections = [];
  const lines = content.split('\n');
  let currentSection = null;
  let currentQuestion = null;
  
  lines.forEach(line => {
    if (line.startsWith('## ')) {
      // New category section
      if (currentSection) {
        if (currentQuestion) {
          currentSection.questions.push(currentQuestion);
        }
        sections.push(currentSection);
      }
      currentSection = {
        title: line.replace('## ', ''),
        questions: []
      };
      currentQuestion = null;
    } else if (line.startsWith('### ')) {
      // New question
      if (currentQuestion && currentSection) {
        currentSection.questions.push(currentQuestion);
      }
      currentQuestion = {
        title: line.replace('### ', ''),
        content: ''
      };
    } else if (currentQuestion) {
      // Content for current question
      currentQuestion.content += (currentQuestion.content ? '\n' : '') + line;
    }
  });
  
  // Push last items
  if (currentQuestion && currentSection) {
    currentSection.questions.push(currentQuestion);
  }
  if (currentSection) {
    sections.push(currentSection);
  }
  
  return sections.length > 0 ? sections : null;
};

// Component for structured Basis-SOP display with editable fields
const BasisSopContent = ({ content, title, onContentChange }) => {
  const [expandedSections, setExpandedSections] = useState({});
  const [editedContent, setEditedContent] = useState({});
  
  const sections = parseBasisSopContent(content);
  
  // If not a structured Basis-SOP, show plain content
  if (!sections) {
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-slate-700">Inhalt</h4>
        </div>
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
          <div className="p-4 max-h-64 overflow-y-auto">
            <div className="text-sm text-slate-700 whitespace-pre-wrap">
              {content || "Kein Inhalt verfügbar."}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  const toggleSection = (idx) => {
    setExpandedSections(prev => ({ ...prev, [idx]: !prev[idx] }));
  };
  
  const handleContentEdit = (sectionIdx, questionIdx, value) => {
    const key = `${sectionIdx}-${questionIdx}`;
    setEditedContent(prev => ({ ...prev, [key]: value }));
  };
  
  const getQuestionContent = (sectionIdx, questionIdx, originalContent) => {
    const key = `${sectionIdx}-${questionIdx}`;
    return editedContent[key] !== undefined ? editedContent[key] : originalContent;
  };
  
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-slate-700">Inhalt ({sections.length} Kategorien)</h4>
      </div>
      
      <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
        {sections.map((section, sectionIdx) => {
          const isSectionExpanded = expandedSections[sectionIdx] !== false; // default open
          const answeredCount = section.questions.filter(q => q.content.trim()).length;
          
          return (
            <div key={sectionIdx} className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              {/* Section Header */}
              <button
                onClick={() => toggleSection(sectionIdx)}
                className="w-full flex items-center justify-between px-4 py-3 bg-violet-50 hover:bg-violet-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-violet-900 text-sm">{section.title}</span>
                  <span className="text-xs text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">{answeredCount}/{section.questions.length}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-violet-500 transition-transform ${isSectionExpanded ? 'rotate-180' : ''}`} />
              </button>
              
              {/* Section Questions - Always visible when expanded */}
              {isSectionExpanded && (
                <div className="p-4 space-y-4">
                  {section.questions.map((question, questionIdx) => {
                    const currentContent = getQuestionContent(sectionIdx, questionIdx, question.content);
                    const hasContent = currentContent.trim().length > 0;
                    
                    return (
                      <div key={questionIdx} className="space-y-2">
                        {/* Question Label */}
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium ${
                            hasContent 
                              ? 'bg-green-100 text-green-600' 
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {hasContent ? <Check className="w-3 h-3" /> : questionIdx + 1}
                          </div>
                          <label className="text-sm font-medium text-slate-700">
                            {question.title}
                          </label>
                        </div>
                        
                        {/* Editable Textarea */}
                        <textarea
                          value={currentContent}
                          onChange={(e) => handleContentEdit(sectionIdx, questionIdx, e.target.value)}
                          placeholder="Antwort eingeben..."
                          className="w-full min-h-[180px] p-4 text-sm border border-slate-200 rounded-xl resize-y focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all leading-relaxed"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const labelColors = {
  violet: 'bg-violet-100 text-violet-700 border-violet-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  pink: 'bg-pink-100 text-pink-700 border-pink-200',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  gray: 'bg-slate-100 text-slate-700 border-slate-200',
};

const EmptyPreview = () => (
  <div className="flex items-center justify-center h-full">
    <div className="text-center max-w-xs">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
        <FileText className="w-10 h-10 text-violet-600" />
      </div>
      
      <h4 className="font-semibold text-slate-900 mb-2">
        Kein Dokument ausgewählt
      </h4>
      <p className="text-sm text-slate-500 mb-6">
        Wähle ein Dokument aus der Liste, um eine Vorschau und Details anzuzeigen.
      </p>
      
      <div className="p-4 bg-violet-50 rounded-lg border border-violet-200">
        <div className="flex items-start gap-3 text-left">
          <Info className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-violet-700">
            <strong>Tipp:</strong> Nutze Drag & Drop, um Dokumente zwischen Kategorien zu verschieben.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const DocumentDetails = ({ document, onEdit, onDelete, onClose }) => {
  const { title, type, category, content, confidence, updatedAt, createdBy, labels = [] } = document;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-violet-600 text-white">
            {type}
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-100 text-violet-700">
            {category}
          </span>
        </div>
        
        <button 
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>
      
      {/* Title */}
      <h3 className="text-lg font-semibold text-slate-900">
        {title}
      </h3>
      
      {/* Confidence Bar */}
      {confidence && (
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-slate-600">KI-Konfidenz</span>
            <span className="font-semibold text-slate-900">{confidence}%</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      )}
      
      {/* Labels */}
      {labels.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-slate-700 mb-2">Labels</h4>
          <div className="flex flex-wrap gap-2">
            {labels.map((label, i) => (
              <span 
                key={i}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${labelColors[label.color] || labelColors.gray}`}
              >
                {label.label}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Content Section - Structured for Basis-SOP */}
      <BasisSopContent content={content} title={title} />
      
      {/* Meta Information */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
        <h4 className="text-sm font-medium text-slate-700 mb-3">Dokumentinformationen</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Zuletzt bearbeitet</span>
            <span className="text-slate-900 font-medium">{updatedAt}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Erstellt von</span>
            <span className="text-slate-900 font-medium">{createdBy || "System"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Kategorie</span>
            <span className="text-slate-900 font-medium">{category}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Dokument-ID</span>
            <span className="text-slate-900 font-mono text-xs">#{document.id}</span>
          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button 
          onClick={onEdit}
          className="flex-1 bg-violet-600 hover:bg-violet-700 text-white gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Bearbeiten
        </Button>
        <Button 
          variant="outline"
          onClick={onDelete}
          className="px-4"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
    </div>
  );
};

export default function DatabaseDocumentPreview({ document, onEdit, onDelete, onClose }) {
  return (
    <div className="w-[400px] flex-shrink-0 bg-white border-l border-slate-200 overflow-y-auto h-full">
      <div className="p-6 h-full">
        {document ? (
          <DocumentDetails 
            document={document} 
            onEdit={onEdit} 
            onDelete={onDelete}
            onClose={onClose}
          />
        ) : (
          <EmptyPreview />
        )}
      </div>
    </div>
  );
}