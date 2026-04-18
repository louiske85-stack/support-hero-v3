import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { X, ChevronLeft, FileText, Upload, Check, Trash2, Pencil } from 'lucide-react';

const ImportModalStyles = `
  .import-modal-wrapper {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .import-modal-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .import-modal-container {
    position: relative;
    width: 100%;
    max-width: 560px;
    margin: 0 16px;
  }
  
  .import-modal-content {
    background: white;
    border-radius: 16px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden;
  }
  
  .import-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #f3f4f6;
  }
  
  .import-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .import-back-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    border-radius: 6px;
    cursor: pointer;
    color: #6b7280;
  }
  
  .import-back-btn:hover {
    background: #f3f4f6;
  }
  
  .import-title {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
    margin: 0;
  }
  
  .import-close-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    border-radius: 6px;
    cursor: pointer;
    color: #6b7280;
  }
  
  .import-close-btn:hover {
    background: #f3f4f6;
  }
  
  .import-body {
    padding: 20px;
  }
  
  .import-dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    border: 2px dashed #e5e7eb;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .import-dropzone:hover {
    border-color: #c4b5fd;
    background: #faf5ff;
  }
  
  .import-dropzone.dragover {
    border-color: #8b5cf6;
    background: #f5f3ff;
  }
  
  .import-dropzone.parsing {
    background: #faf5ff;
    border-color: #8b5cf6;
    cursor: default;
  }
  
  .dropzone-icon {
    color: #9ca3af;
    margin-bottom: 12px;
  }
  
  .dropzone-title {
    font-size: 14px;
    font-weight: 500;
    color: #374151;
    margin: 0 0 4px;
  }
  
  .dropzone-subtitle {
    font-size: 13px;
    color: #9ca3af;
    margin: 0;
  }
  
  .parsing-spinner {
    width: 32px;
    height: 32px;
    border: 2px solid #e5e7eb;
    border-top-color: #8b5cf6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 12px;
  }
  
  /* Preview */
  .import-preview {
    display: flex;
    flex-direction: column;
    max-height: 500px;
  }
  
  .preview-list {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px;
    max-height: 350px;
  }
  
  .email-preview-card {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
  }
  
  .email-preview-card:last-child {
    margin-bottom: 0;
  }
  
  .preview-card-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }
  
  .preview-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #8b5cf6;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 600;
    flex-shrink: 0;
  }
  
  .preview-sender {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    color: #111827;
  }
  
  .preview-actions {
    display: flex;
    gap: 4px;
  }
  
  .preview-action-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: #f3f4f6;
    border-radius: 6px;
    cursor: pointer;
    color: #6b7280;
  }
  
  .preview-action-btn:hover {
    background: #e5e7eb;
    color: #111827;
  }
  
  .preview-action-btn.save {
    background: #dcfce7;
    color: #22c55e;
  }
  
  .preview-action-btn.cancel {
    background: #fee2e2;
    color: #ef4444;
  }
  
  .preview-action-btn.delete:hover {
    background: #fee2e2;
    color: #ef4444;
  }
  
  .preview-edit-input {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    font-size: 14px;
    outline: none;
  }
  
  .preview-edit-input:focus {
    border-color: #8b5cf6;
  }
  
  .preview-edit-input.sender {
    flex: 1;
    font-weight: 600;
  }
  
  .preview-edit-input.subject {
    margin-bottom: 8px;
  }
  
  .preview-edit-textarea {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    font-size: 13px;
    resize: none;
    outline: none;
  }
  
  .preview-edit-textarea:focus {
    border-color: #8b5cf6;
  }
  
  .preview-subject {
    font-size: 14px;
    font-weight: 500;
    color: #111827;
    margin: 0 0 8px;
  }
  
  .preview-body {
    font-size: 13px;
    color: #6b7280;
    margin: 0 0 12px;
    line-height: 1.5;
  }
  
  .preview-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid #f3f4f6;
  }
  
  .preview-tag {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 500;
    color: #22c55e;
    padding: 4px 8px;
    background: #dcfce7;
    border-radius: 4px;
  }
  
  .tag-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  
  .preview-file {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: #9ca3af;
  }
  
  /* Footer */
  .import-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 16px 20px;
    border-top: 1px solid #f3f4f6;
    background: #f9fafb;
  }
  
  .import-cancel-btn {
    padding: 10px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #6b7280;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    cursor: pointer;
  }
  
  .import-cancel-btn:hover {
    background: #f3f4f6;
  }
  
  .import-submit-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    font-size: 14px;
    font-weight: 500;
    color: white;
    background: #8b5cf6;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  
  .import-submit-btn:hover {
    background: #7c3aed;
  }
  
  .import-submit-btn:disabled {
    background: #c4b5fd;
    cursor: not-allowed;
  }
  
  /* Progress */
  .import-progress {
    padding: 48px;
    text-align: center;
  }
  
  .progress-spinner {
    width: 48px;
    height: 48px;
    border: 3px solid #e5e7eb;
    border-top-color: #8b5cf6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 16px;
  }
  
  .progress-text {
    font-size: 14px;
    color: #6b7280;
    margin: 0 0 16px;
  }
  
  .progress-bar {
    height: 4px;
    background: #e5e7eb;
    border-radius: 2px;
    overflow: hidden;
  }
  
  .progress-fill {
    height: 100%;
    background: #8b5cf6;
    width: 0%;
    animation: progress 1.5s ease-in-out forwards;
  }
  
  @keyframes progress {
    to { width: 100%; }
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

// Email Preview Card Component
const EmailPreviewCard = ({ email, onUpdate, onRemove }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    sender: email.sender,
    subject: email.subject,
    preview: email.preview,
  });

  const handleSave = () => {
    onUpdate('sender', editData.sender);
    onUpdate('subject', editData.subject);
    onUpdate('preview', editData.preview);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      sender: email.sender,
      subject: email.subject,
      preview: email.preview,
    });
    setIsEditing(false);
  };

  return (
    <div className="email-preview-card">
      <div className="preview-card-header">
        <div className="preview-avatar">
          {(email.sender || 'U').substring(0, 2).toUpperCase()}
        </div>
        
        {isEditing ? (
          <input
            type="text"
            value={editData.sender}
            onChange={(e) => setEditData({ ...editData, sender: e.target.value })}
            className="preview-edit-input sender"
            placeholder="Absender"
          />
        ) : (
          <span className="preview-sender">{email.sender}</span>
        )}
        
        <div className="preview-actions">
          {isEditing ? (
            <>
              <button className="preview-action-btn save" onClick={handleSave}>
                <Check size={14} />
              </button>
              <button className="preview-action-btn cancel" onClick={handleCancel}>
                <X size={14} />
              </button>
            </>
          ) : (
            <>
              <button className="preview-action-btn" onClick={() => setIsEditing(true)}>
                <Pencil size={14} />
              </button>
              <button className="preview-action-btn delete" onClick={onRemove}>
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>
      
      {isEditing ? (
        <input
          type="text"
          value={editData.subject}
          onChange={(e) => setEditData({ ...editData, subject: e.target.value })}
          className="preview-edit-input subject"
          placeholder="Betreff"
        />
      ) : (
        <p className="preview-subject">{email.subject}</p>
      )}
      
      {isEditing ? (
        <textarea
          value={editData.preview}
          onChange={(e) => setEditData({ ...editData, preview: e.target.value })}
          className="preview-edit-textarea"
          placeholder="Vorschau / Inhalt"
          rows={3}
        />
      ) : (
        <p className="preview-body">{email.preview}</p>
      )}
      
      <div className="preview-meta">
        <span className="preview-tag">
          <span className="tag-dot" style={{ backgroundColor: '#22c55e' }} />
          import
        </span>
        <span className="preview-file">
          <FileText size={12} />
          {email.originalFile || 'Manuell erstellt'}
        </span>
      </div>
    </div>
  );
};

// Main Import Modal Component
export default function ImportModal({ isOpen, onClose, onImport }) {
  const [parsedEmails, setParsedEmails] = useState([]);
  const [isParsing, setIsParsing] = useState(false);
  const [step, setStep] = useState('select'); // 'select' | 'preview' | 'importing'
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  // Inject styles
  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = ImportModalStyles;
    document.head.appendChild(styleTag);
    return () => document.head.removeChild(styleTag);
  }, []);

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setParsedEmails([]);
      setStep('select');
    }
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Read File Content
  const readFileContent = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => resolve('');
      reader.readAsText(file);
    });
  };

  // Parse E-Mail Content
  const parseEmailContent = (content, filename) => {
    const fromMatch = content.match(/From:\s*(.+?)(?:\r?\n|$)/i);
    const subjectMatch = content.match(/Subject:\s*(.+?)(?:\r?\n|$)/i);
    const dateMatch = content.match(/Date:\s*(.+?)(?:\r?\n|$)/i);
    const bodyStart = content.indexOf('\n\n');
    const body = bodyStart > 0 ? content.substring(bodyStart + 2).trim() : content;
    
    let senderName = 'Unbekannt';
    let senderEmail = '';
    
    if (fromMatch) {
      const fromString = fromMatch[1].trim();
      const emailMatch = fromString.match(/<(.+?)>/);
      if (emailMatch) {
        senderEmail = emailMatch[1];
        senderName = fromString.replace(/<.+?>/, '').trim() || senderEmail.split('@')[0];
      } else {
        senderEmail = fromString;
        senderName = fromString.split('@')[0];
      }
    } else {
      senderName = filename.replace(/\.(eml|msg|mbox|txt)$/i, '').replace(/_/g, ' ');
    }
    
    return {
      id: `import-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sender: senderName,
      senderEmail: senderEmail || `${senderName.toLowerCase().replace(/\s/g, '.')}@example.com`,
      subject: subjectMatch ? subjectMatch[1].trim() : filename.replace(/\.(eml|msg|mbox|txt)$/i, ''),
      preview: (body || '').substring(0, 150) || 'Importierte E-Mail',
      body: body || 'Kein Inhalt verfügbar',
      date: dateMatch ? new Date(dateMatch[1]).toISOString() : new Date().toISOString(),
      originalFile: filename,
    };
  };

  // Parse Files
  const parseFiles = async (filesToParse) => {
    setIsParsing(true);
    
    const parsed = [];
    for (const file of filesToParse) {
      const content = await readFileContent(file);
      const emailData = parseEmailContent(content, file.name);
      parsed.push(emailData);
    }
    
    setParsedEmails(prev => [...prev, ...parsed]);
    setStep('preview');
    setIsParsing(false);
  };

  // File Select Handler
  const handleFileSelect = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      await parseFiles(selectedFiles);
    }
  };

  // Drag & Drop
  const handleDrop = async (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      await parseFiles(droppedFiles);
    }
  };

  // Remove Parsed Email
  const removeEmail = (id) => {
    setParsedEmails(prev => {
      const updated = prev.filter(e => e.id !== id);
      if (updated.length === 0) {
        setStep('select');
      }
      return updated;
    });
  };

  // Update Parsed Email
  const updateEmail = (id, field, value) => {
    setParsedEmails(prev => prev.map(e => 
      e.id === id ? { ...e, [field]: value } : e
    ));
  };

  // Import Handler
  const handleImport = async () => {
    if (parsedEmails.length === 0) return;
    
    setStep('importing');
    
    // Simulate import process
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Pass parsed emails to parent
    if (onImport) {
      onImport(parsedEmails);
    }
    
    onClose();
  };

  // Back to Select
  const handleBack = () => {
    setStep('select');
    setParsedEmails([]);
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="import-modal-wrapper">
      <div className="import-modal-backdrop" onClick={onClose} />
      
      <div className="import-modal-container">
        <div className="import-modal-content">
          
          {/* Header */}
          <div className="import-header">
            <div className="import-header-left">
              {step === 'preview' && (
                <button className="import-back-btn" onClick={handleBack}>
                  <ChevronLeft size={18} />
                </button>
              )}
              <h2 className="import-title">
                {step === 'select' && 'E-Mails importieren'}
                {step === 'preview' && `${parsedEmails.length} E-Mail${parsedEmails.length !== 1 ? 's' : ''} gefunden`}
                {step === 'importing' && 'Importiere...'}
              </h2>
            </div>
            <button className="import-close-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
          
          {/* Step: Select Files */}
          {step === 'select' && (
            <div className="import-body">
              <div 
                className={`import-dropzone ${dragOver ? 'dragover' : ''} ${isParsing ? 'parsing' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => !isParsing && fileInputRef.current?.click()}
              >
                {isParsing ? (
                  <>
                    <div className="parsing-spinner" />
                    <p className="dropzone-title">E-Mails werden geparst...</p>
                  </>
                ) : (
                  <>
                    <Upload size={32} className="dropzone-icon" />
                    <p className="dropzone-title">Dateien hierher ziehen oder klicken</p>
                    <p className="dropzone-subtitle">Unterstützt: .eml, .msg, .mbox, .txt</p>
                  </>
                )}
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".eml,.msg,.mbox,.txt"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
            </div>
          )}
          
          {/* Step: Preview Emails */}
          {step === 'preview' && (
            <div className="import-preview">
              <div className="preview-list">
                {parsedEmails.map((email) => (
                  <EmailPreviewCard
                    key={email.id}
                    email={email}
                    onUpdate={(field, value) => updateEmail(email.id, field, value)}
                    onRemove={() => removeEmail(email.id)}
                  />
                ))}
              </div>
              
              <div className="import-footer">
                <button className="import-cancel-btn" onClick={onClose}>
                  Abbrechen
                </button>
                <button 
                  className="import-submit-btn"
                  onClick={handleImport}
                  disabled={parsedEmails.length === 0}
                >
                  <Upload size={16} />
                  <span>{parsedEmails.length} E-Mail{parsedEmails.length !== 1 ? 's' : ''} importieren</span>
                </button>
              </div>
            </div>
          )}
          
          {/* Step: Importing */}
          {step === 'importing' && (
            <div className="import-progress">
              <div className="progress-spinner" />
              <p className="progress-text">E-Mails werden importiert...</p>
              <div className="progress-bar">
                <div className="progress-fill" />
              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>,
    document.body
  );
}