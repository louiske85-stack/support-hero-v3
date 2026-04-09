import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DeleteDocumentModal({ isOpen, onClose, onConfirm, document }) {
  if (!isOpen || !document) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] b44-overlay"
      style={{ pointerEvents: 'auto' }}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl w-full max-w-md p-6"
        style={{ pointerEvents: 'auto' }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Dokument löschen</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        
        <p className="text-slate-600 mb-2">
          Bist du sicher, dass du dieses Dokument löschen möchtest?
        </p>
        
        <div className="p-3 bg-slate-50 rounded-lg mb-6">
          <p className="font-medium text-slate-900">{document.title}</p>
          <p className="text-sm text-slate-500">{document.subtitle}</p>
        </div>
        
        <p className="text-sm text-red-600 mb-6">
          Diese Aktion kann nicht rückgängig gemacht werden.
        </p>
        
        {/* Buttons */}
        <div className="flex gap-3">
          <Button 
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Abbrechen
          </Button>
          <Button 
            onClick={() => {
              onConfirm(document);
              onClose();
            }}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            Löschen
          </Button>
        </div>
      </div>
    </div>
  );
}