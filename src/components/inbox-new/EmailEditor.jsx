import React, { useState, useRef } from 'react';
import {
  ChevronDown, Bold, Italic, Underline, List, Link2, Send,
  StickyNote, Lock, RotateCcw, FileText, Tag, Paperclip,
  Smile, Sparkles, Wand2, Mic, Loader2, X
} from 'lucide-react';

// Toolbar Button
const ToolbarButton = ({ icon: Icon, tooltip, active, onClick }) => (
  <button
    title={tooltip}
    onClick={onClick}
    className={`p-2 rounded-lg transition-colors ${
      active 
        ? 'bg-violet-100 text-violet-700' 
        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
    }`}
  >
    <Icon className="w-4 h-4" />
  </button>
);

// Footer Button
const FooterButton = ({ icon: Icon, tooltip, highlight, onClick }) => (
  <button
    title={tooltip}
    onClick={onClick}
    className={`p-2 rounded-lg transition-colors ${
      highlight
        ? 'text-violet-500 hover:text-violet-600 hover:bg-violet-50'
        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
    }`}
  >
    <Icon className="w-4 h-4" />
  </button>
);

export default function EmailEditor({ 
  empfaenger, 
  absender = 'stlcommerce85@gmail.com',
  onSend,
  isLoading = false
}) {
  const [content, setContent] = useState('');
  const [mode, setMode] = useState('antwort'); // 'antwort' | 'notiz'
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if (!content.trim()) return;
    onSend?.({ content, mode, cc, bcc, attachments });
    setContent('');
    setAttachments([]);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      
      {/* === HEADER: Empfänger & Absender === */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center justify-between">
          
          {/* Links: AN & VON */}
          <div className="flex items-center gap-6 text-sm">
            
            {/* AN */}
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-xs font-medium uppercase tracking-wide">An</span>
              <span className="text-gray-700 font-medium">{empfaenger || 'kunde@example.com'}</span>
            </div>
            
            {/* Trennlinie */}
            <div className="w-px h-4 bg-gray-200" />
            
            {/* VON */}
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-xs font-medium uppercase tracking-wide">Von</span>
              <button className="flex items-center gap-2 px-2 py-1 hover:bg-gray-100 rounded-lg transition-colors">
                <div className="w-5 h-5 bg-white rounded shadow-sm flex items-center justify-center">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </div>
                <span className="text-gray-700 font-medium">{absender}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
            
          </div>
          
          {/* Rechts: CC & BCC Buttons */}
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setShowCc(!showCc)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                showCc ? 'bg-violet-100 text-violet-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              CC
            </button>
            <button 
              onClick={() => setShowBcc(!showBcc)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                showBcc ? 'bg-violet-100 text-violet-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              BCC
            </button>
          </div>
          
        </div>
        
        {/* CC/BCC Fields (wenn aktiv) */}
        {(showCc || showBcc) && (
          <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
            {showCc && (
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-xs font-medium uppercase tracking-wide w-8">CC</span>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="E-Mail-Adressen..."
                  className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:border-violet-500 outline-none"
                />
              </div>
            )}
            {showBcc && (
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-xs font-medium uppercase tracking-wide w-8">BCC</span>
                <input
                  type="text"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="E-Mail-Adressen..."
                  className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:border-violet-500 outline-none"
                />
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* === TOOLBAR === */}
      <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
        
        {/* Links: Format Buttons */}
        <div className="flex items-center gap-0.5">
          <ToolbarButton icon={Bold} tooltip="Fett" />
          <ToolbarButton icon={Italic} tooltip="Kursiv" />
          <ToolbarButton icon={Underline} tooltip="Unterstrichen" />
          
          <div className="w-px h-5 bg-gray-200 mx-2" />
          
          <ToolbarButton icon={List} tooltip="Liste" />
          <ToolbarButton icon={Link2} tooltip="Link einfügen" />
        </div>
        
        {/* Rechts: Mode Tabs */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setMode('antwort')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              mode === 'antwort'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Antwort
          </button>
          <button
            onClick={() => setMode('notiz')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              mode === 'notiz'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5" />
            Notiz
          </button>
        </div>
        
      </div>
      
      {/* === EDITOR AREA === */}
      <div className="relative">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={mode === 'antwort' ? 'Ihre Antwort schreiben...' : 'Interne Notiz hinzufügen...'}
          className="w-full h-48 px-4 py-4 text-sm text-gray-700 placeholder-gray-400 resize-none outline-none"
        />
        
        {/* Notiz-Hinweis */}
        {mode === 'notiz' && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 bg-amber-50 border border-amber-100 rounded-lg">
            <Lock className="w-3 h-3 text-amber-600" />
            <span className="text-xs text-amber-700">Intern</span>
          </div>
        )}

        {/* Attachments */}
        {attachments.length > 0 && (
          <div className="px-4 pb-3 flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm">
                <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-gray-700 max-w-[120px] truncate">{file.name}</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className="p-0.5 hover:bg-gray-200 rounded"
                >
                  <X className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* === FOOTER === */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/30 flex items-center justify-between">
        
        {/* Links: Quick Actions */}
        <div className="flex items-center gap-1">
          <FooterButton icon={RotateCcw} tooltip="Vorlagen" />
          <FooterButton icon={FileText} tooltip="Textbaustein" />
          <FooterButton icon={Tag} tooltip="Tags" />
          
          <div className="w-px h-5 bg-gray-200 mx-1.5" />
          
          <FooterButton icon={Paperclip} tooltip="Anhang" onClick={() => fileInputRef.current?.click()} />
          <FooterButton icon={Smile} tooltip="Emoji" />
          
          <div className="w-px h-5 bg-gray-200 mx-1.5" />
          
          <FooterButton icon={Sparkles} tooltip="KI Assistent" highlight />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
        
        {/* Rechts: Senden */}
        <div className="flex items-center gap-2">
          
          {/* AI Suggest */}
          <button className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
            <Wand2 className="w-4 h-4" />
          </button>
          
          {/* Voice */}
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Mic className="w-4 h-4" />
          </button>
          
          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!content.trim() || isLoading}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all ${
              mode === 'antwort'
                ? 'bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white'
                : 'bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {mode === 'antwort' ? 'Senden' : 'Speichern'}
          </button>
          
        </div>
        
      </div>
      
    </div>
  );
}