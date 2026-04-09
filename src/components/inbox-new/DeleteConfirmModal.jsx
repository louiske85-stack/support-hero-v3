import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, Trash2 } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, count }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-[400px]">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-900">Tickets löschen</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg text-gray-500">
              <X size={18} />
            </button>
          </div>
          
          <div className="p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <p className="text-base font-medium text-gray-900 mb-2">
              Möchtest du {count} Ticket{count !== 1 ? 's' : ''} wirklich löschen?
            </p>
            <p className="text-sm text-gray-500">
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
          </div>
          
          <div className="flex justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
            <button onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Abbrechen
            </button>
            <button onClick={onConfirm} className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">
              <Trash2 size={16} />
              Löschen
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}