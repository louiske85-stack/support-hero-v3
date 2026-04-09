import React, { useState, useRef, useEffect } from "react";
import { Folder, Plus, Upload, FileText, Clock, Check, Target, GripVertical, MoreVertical, Pencil, Trash2, FolderInput, Copy, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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

const DocumentCard = ({ document: doc, title, subtitle, type, labels = [], updatedAt, confidence, selected, onClick, isDragging, onRename, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      window.document.addEventListener('mousedown', handleClickOutside);
    }
    return () => window.document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleSave = () => {
    if (editTitle.trim() && editTitle !== title) {
      onRename?.(doc?.id, editTitle.trim());
      toast.success('Dokument umbenannt');
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditTitle(title);
      setIsEditing(false);
    }
  };

  return (
    <div 
      onClick={(e) => {
        if (!isEditing && !menuOpen) onClick?.();
      }}
      className={`group bg-white rounded-xl border-2 transition-all cursor-pointer h-full relative ${
        isDragging
          ? 'border-violet-500 shadow-xl shadow-violet-200 rotate-2'
          : selected 
            ? 'border-violet-400 shadow-lg shadow-violet-100' 
            : 'border-slate-200 hover:border-violet-300 hover:shadow-md'
      }`}
    >
      {/* Drag Handle */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-4 h-4 text-slate-300" />
      </div>
      
      {/* Kebab Menu */}
      <div className="absolute top-3 right-3 z-10" ref={menuRef}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(!menuOpen);
          }}
          className="p-1.5 hover:bg-slate-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical className="w-4 h-4 text-slate-400" />
        </button>
        
        {menuOpen && (
          <div className="absolute right-0 top-8 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
                setMenuOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <Pencil className="w-4 h-4" />
              Umbenennen
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.info('Ziehe das Dokument auf eine Kategorie links');
                setMenuOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <FolderInput className="w-4 h-4" />
              In Kategorie verschieben
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.success('Dokument dupliziert');
                setMenuOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Duplizieren
            </button>
            <hr className="my-1" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(doc);
                setMenuOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Löschen
            </button>
          </div>
        )}
      </div>
      
      <div className="p-4 pl-6">
        {/* Tags Row */}
        <div className="flex flex-wrap gap-2 mb-3 pr-8">
          {labels.map((label, i) => (
            <span 
              key={i}
              className={`px-2 py-1 rounded text-xs font-medium ${labelColors[label.color] || labelColors.gray}`}
            >
              {label.label}
            </span>
          ))}
          {/* Konfidenz Badge mit Tooltip */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="ml-auto px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium cursor-help flex items-center gap-1">
                  {confidence}%
                  <HelpCircle className="w-3 h-3 opacity-60" />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <p className="font-medium">Konfidenz-Score</p>
                <p className="text-xs text-slate-400">Zeigt, wie sicher der KI-Agent dieses Dokument anwenden kann. Steigt mit der Nutzung.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        {/* Title - Editable on double click */}
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            className="w-full font-semibold text-slate-900 bg-violet-50 border border-violet-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-500 mb-1"
          />
        ) : (
          <h3 
            onDoubleClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            className="font-semibold text-slate-900 mb-1 cursor-text hover:bg-slate-50 rounded px-1 -mx-1"
            title="Doppelklick zum Umbenennen"
          >
            {title}
          </h3>
        )}
        {subtitle && <p className="text-sm text-slate-500 mb-3">{subtitle}</p>}
        
        {/* Footer */}
        <div className="flex items-center text-xs text-slate-400">
          <Clock className="w-3 h-3 mr-1" />
          {updatedAt}
        </div>
      </div>
      
      {/* Selected Indicator */}
      {selected && !menuOpen && (
        <div className="absolute bottom-3 right-3 w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  );
};

const EmptyState = ({ onCreateDoc, onUploadPdf }) => (
  <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center bg-white">
    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
      <FileText className="w-8 h-8 text-slate-400" />
    </div>
    
    <h4 className="font-semibold text-slate-900 mb-2">
      Noch keine Dokumente in dieser Kategorie
    </h4>
    <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
      Ziehe Karten hierher oder erstelle sie im Setup.
    </p>
    
    <div className="flex items-center justify-center gap-3">
      <Button 
        onClick={onCreateDoc}
        className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
      >
        <Plus className="w-4 h-4" />
        Erstes Dokument erstellen
      </Button>
      <Button 
        variant="outline"
        onClick={onUploadPdf}
        className="gap-2"
      >
        <Upload className="w-4 h-4" />
        PDF hochladen
      </Button>
    </div>
  </div>
);

const StatsBar = ({ docCount, avgConfidence, lastEdited }) => (
  <div className="grid grid-cols-3 gap-4 mb-6">
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
          <FileText className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <div className="text-sm text-slate-500">Dokumente</div>
          <div className="text-2xl font-bold text-slate-900">{docCount}</div>
        </div>
      </div>
    </div>
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
          <Target className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <div className="text-sm text-slate-500">Durchschn. Konfidenz</div>
          <div className={`text-2xl font-bold ${avgConfidence >= 80 ? 'text-green-600' : avgConfidence >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {avgConfidence}%
          </div>
        </div>
      </div>
    </div>
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
          <Clock className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <div className="text-sm text-slate-500">Zuletzt bearbeitet</div>
          <div className="text-sm font-medium text-slate-900">{lastEdited}</div>
        </div>
      </div>
    </div>
  </div>
);

export default function DatabaseDocumentGrid({ 
  categoryLabel = "Allgemein",
  categoryId = "allgemein",
  documents = [],
  selectedDocument,
  onSelectDocument,
  onCreateDoc,
  onUploadPdf,
  isDragOver = false,
  onRenameDocument,
  onDeleteDocument
}) {
  const hasDocuments = documents.length > 0;
  
  // Calculate stats
  const avgConfidence = hasDocuments 
    ? Math.round(documents.reduce((sum, d) => sum + (d.confidence || 0), 0) / documents.length)
    : 0;

  return (
    <div className={`flex-1 overflow-y-auto h-full transition-colors ${isDragOver ? 'bg-violet-50' : 'bg-slate-50'}`}>
      <div className="p-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-violet-600" />
            <h3 className="font-semibold text-slate-900">Dokumente in "{categoryLabel}"</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              onClick={onCreateDoc}
              className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
            >
              <Plus className="w-4 h-4" />
              Dokument
            </Button>
            <Button 
              variant="outline"
              onClick={onUploadPdf}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              PDF importieren
            </Button>
          </div>
        </div>
        
        {/* Drag & Drop Hint */}
        {isDragOver && (
          <div className="mb-4 p-3 bg-violet-100 border-2 border-dashed border-violet-300 rounded-xl text-center">
            <p className="text-sm text-violet-700 font-medium">
              Hier ablegen, um in "{categoryLabel}" zu verschieben
            </p>
          </div>
        )}
        
        {hasDocuments ? (
          <>
            <StatsBar 
              docCount={documents.length}
              avgConfidence={avgConfidence}
              lastEdited="vor 2 Tagen"
            />
            
            <Droppable droppableId={categoryId} type="DOCUMENT">
              {(provided, snapshot) => (
                <div 
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[100px] rounded-xl transition-colors ${
                    snapshot.isDraggingOver ? 'bg-violet-50 ring-2 ring-violet-300 ring-dashed' : ''
                  }`}
                >
                  {documents.map((doc, index) => (
                    <Draggable key={doc.id} draggableId={String(doc.id)} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <DocumentCard 
                            document={doc}
                            title={doc.title}
                            subtitle={doc.subtitle}
                            type={doc.type}
                            labels={doc.labels}
                            confidence={doc.confidence}
                            updatedAt={doc.updatedAt}
                            selected={selectedDocument?.id === doc.id}
                            onClick={() => onSelectDocument?.(doc)}
                            isDragging={snapshot.isDragging}
                            onRename={onRenameDocument}
                            onDelete={onDeleteDocument}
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
        ) : (
          <Droppable droppableId={categoryId} type="DOCUMENT">
            {(provided, snapshot) => (
              <div 
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`min-h-[200px] rounded-xl transition-colors ${
                  snapshot.isDraggingOver ? 'bg-violet-50 ring-2 ring-violet-300 ring-dashed' : ''
                }`}
              >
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