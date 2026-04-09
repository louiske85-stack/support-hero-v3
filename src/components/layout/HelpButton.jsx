import React, { useState } from 'react';
import { HelpCircle, BookOpen, MessageCircle, ExternalLink, ChevronRight, Clock, X, Send } from 'lucide-react';
import { Button } from "@/components/ui/button";

const SupportModal = ({ isOpen, onClose }) => {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  
  if (!isOpen) return null;
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    // Simulate sending
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSending(false);
    setSent(true);
    setTimeout(() => {
      onClose();
      setSent(false);
      setMessage('');
    }, 2000);
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Support kontaktieren</h3>
              <p className="text-xs text-gray-500">Wir antworten innerhalb von ca. 2 Stunden</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        {/* Content */}
        {sent ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Send className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Nachricht gesendet</h4>
            <p className="text-sm text-gray-500">Wir melden uns schnellstmöglich bei dir.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategorie
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-900 focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
              >
                <option value="general">Allgemeine Frage</option>
                <option value="technical">Technisches Problem</option>
                <option value="billing">Abrechnung</option>
                <option value="feature">Feature-Anfrage</option>
              </select>
            </div>
            
            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deine Nachricht
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Beschreibe dein Anliegen..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                required
              />
            </div>
            
            {/* Submit */}
            <Button
              type="submit"
              disabled={isSending || !message.trim()}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white gap-2"
            >
              {isSending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Wird gesendet...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Nachricht senden
                </>
              )}
            </Button>
            
          </form>
        )}
        
      </div>
    </div>
  );
};

export default function HelpButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  
  return (
    <>
      <div className="fixed top-20 right-6 z-50">
        
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            onMouseEnter={() => setIsOpen(true)}
            className="w-11 h-11 rounded-full bg-violet-600 hover:bg-violet-700 text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          
          {/* Dropdown Menu */}
          {isOpen && (
            <div 
              className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-top-2 duration-200"
              onMouseEnter={() => setIsOpen(true)}
              onMouseLeave={() => setIsOpen(false)}
            >
              
              {/* Header */}
              <div className="px-4 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white">
                <h3 className="font-semibold text-sm">Wie können wir helfen?</h3>
              </div>
              
              {/* Menu Items */}
              <div className="p-2">
                
                {/* Hilfe-Portal */}
                <a
                  href="https://help.support-hero.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">Hilfe-Portal</div>
                    <div className="text-xs text-gray-500">Anleitungen & FAQs</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </a>
                
                {/* Support kontaktieren */}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setShowSupportModal(true);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center group-hover:bg-violet-200 transition-colors">
                    <MessageCircle className="w-5 h-5 text-violet-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-gray-900">Support kontaktieren</div>
                    <div className="text-xs text-gray-500">Schreib uns direkt</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </button>
                
              </div>
              
              {/* Footer */}
              <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Antwortzeit: ca. 2h</span>
                </div>
              </div>
              
            </div>
          )}
        </div>
        
      </div>
      
      <SupportModal 
        isOpen={showSupportModal} 
        onClose={() => setShowSupportModal(false)} 
      />
    </>
  );
}