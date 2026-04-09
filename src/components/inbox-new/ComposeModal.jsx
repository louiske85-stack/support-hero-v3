import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { 
  X, 
  Save, 
  Send, 
  Bold, 
  Italic, 
  Underline, 
  List, 
  Link2, 
  Image as ImageIcon, 
  Paperclip, 
  Smile, 
  Sparkles 
} from 'lucide-react';

const ComposeModalStyles = `
  .compose-modal-wrapper {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }
  
  .compose-modal-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .compose-modal-container {
    position: relative;
    width: 100%;
    max-width: 700px;
  }
  
  .compose-modal-content {
    background: white;
    border-radius: 12px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    max-height: 80vh;
    overflow: hidden;
  }
  
  .compose-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .compose-title {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
    margin: 0;
  }
  
  .compose-header-actions {
    display: flex;
    gap: 4px;
  }
  
  .compose-icon-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    border-radius: 8px;
    cursor: pointer;
    color: #6b7280;
  }
  
  .compose-icon-btn:hover {
    background: #f3f4f6;
    color: #111827;
  }
  
  .compose-recipients {
    border-bottom: 1px solid #e5e7eb;
  }
  
  .compose-field {
    display: flex;
    align-items: center;
    padding: 12px 20px;
    border-bottom: 1px solid #f3f4f6;
  }
  
  .compose-field:last-child {
    border-bottom: none;
  }
  
  .compose-label {
    width: 60px;
    font-size: 14px;
    font-weight: 500;
    color: #6b7280;
    flex-shrink: 0;
  }
  
  .compose-input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 14px;
    color: #111827;
    background: transparent;
  }
  
  .compose-input::placeholder {
    color: #9ca3af;
  }
  
  .compose-ccbcc-toggle {
    padding: 4px 12px;
    font-size: 13px;
    color: #6b7280;
    background: transparent;
    border: none;
    cursor: pointer;
    border-radius: 4px;
  }
  
  .compose-ccbcc-toggle:hover {
    background: #f3f4f6;
    color: #111827;
  }
  
  .compose-subject {
    border-bottom: 1px solid #e5e7eb;
  }
  
  .compose-subject .compose-field {
    border-bottom: none;
  }
  
  .compose-toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 20px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .toolbar-btn {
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
  
  .toolbar-btn:hover {
    background: #f3f4f6;
    color: #111827;
  }
  
  .toolbar-divider {
    width: 1px;
    height: 20px;
    background: #e5e7eb;
    margin: 0 4px;
  }
  
  .compose-body {
    flex: 1;
    min-height: 200px;
    padding: 16px 20px;
    overflow-y: auto;
  }
  
  .compose-textarea {
    width: 100%;
    height: 100%;
    min-height: 180px;
    border: none;
    outline: none;
    font-size: 14px;
    line-height: 1.6;
    color: #111827;
    resize: none;
    background: transparent;
  }
  
  .compose-textarea::placeholder {
    color: #9ca3af;
  }
  
  .compose-attachments {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 20px;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
  }
  
  .attachment-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-size: 13px;
  }
  
  .attachment-item svg {
    color: #6b7280;
  }
  
  .attachment-name {
    color: #111827;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .attachment-size {
    color: #9ca3af;
    font-size: 12px;
  }
  
  .attachment-remove {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border: none;
    background: transparent;
    border-radius: 4px;
    cursor: pointer;
    color: #9ca3af;
    margin-left: 4px;
  }
  
  .attachment-remove:hover {
    background: #fee2e2;
    color: #dc2626;
  }
  
  .compose-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
  }
  
  .compose-footer-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .footer-action-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    font-size: 13px;
    color: #4b5563;
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  
  .footer-action-btn:hover {
    background: #e5e7eb;
    color: #111827;
  }
  
  .compose-footer-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .cancel-btn {
    padding: 10px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #4b5563;
    background: transparent;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  
  .cancel-btn:hover {
    background: #e5e7eb;
    color: #111827;
  }
  
  .send-btn {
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
    transition: background 0.15s;
  }
  
  .send-btn:hover {
    background: #7c3aed;
  }
  
  .send-btn:disabled {
    background: #c4b5fd;
    cursor: not-allowed;
  }
  
  .send-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: compose-spin 1s linear infinite;
  }
  
  @keyframes compose-spin {
    to { transform: rotate(360deg); }
  }
`;

export default function ComposeModal({ isOpen, onClose }) {
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef(null);
  const toInputRef = useRef(null);

  // Inject styles
  useEffect(() => {
    if (!document.getElementById('compose-modal-styles')) {
      const styleTag = document.createElement('style');
      styleTag.id = 'compose-modal-styles';
      styleTag.innerHTML = ComposeModalStyles;
      document.head.appendChild(styleTag);
    }
  }, []);

  // Focus on "An" input when modal opens
  useEffect(() => {
    if (isOpen && toInputRef.current) {
      setTimeout(() => toInputRef.current?.focus(), 100);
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

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Reset form when closed
  useEffect(() => {
    if (!isOpen) {
      setTo('');
      setCc('');
      setBcc('');
      setSubject('');
      setBody('');
      setShowCcBcc(false);
      setAttachments([]);
    }
  }, [isOpen]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (!to.trim()) {
      alert('Bitte Empfänger eingeben');
      return;
    }
    if (!subject.trim()) {
      alert('Bitte Betreff eingeben');
      return;
    }

    setIsSending(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log('E-Mail gesendet:', {
      to,
      cc,
      bcc,
      subject,
      body,
      attachments: attachments.map((f) => f.name),
    });

    setIsSending(false);
    onClose();
  };

  const handleSaveDraft = () => {
    console.log('Entwurf gespeichert:', { to, cc, bcc, subject, body });
    onClose();
  };

  const handleBackdropClick = () => {
    if (to || subject || body) {
      if (window.confirm('Änderungen verwerfen?')) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="compose-modal-wrapper">
      {/* Backdrop */}
      <div className="compose-modal-backdrop" onClick={handleBackdropClick} />

      {/* Modal */}
      <div className="compose-modal-container">
        <div className="compose-modal-content">
          {/* Header */}
          <div className="compose-header">
            <h2 className="compose-title">Neue Nachricht</h2>
            <div className="compose-header-actions">
              <button
                className="compose-icon-btn"
                onClick={handleSaveDraft}
                title="Als Entwurf speichern"
              >
                <Save size={18} />
              </button>
              <button className="compose-icon-btn" onClick={onClose} title="Schließen">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Recipients */}
          <div className="compose-recipients">
            <div className="compose-field">
              <label className="compose-label">An:</label>
              <input
                ref={toInputRef}
                type="email"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="empfaenger@example.com"
                className="compose-input"
              />
              {!showCcBcc && (
                <button className="compose-ccbcc-toggle" onClick={() => setShowCcBcc(true)}>
                  CC/BCC
                </button>
              )}
            </div>

            {showCcBcc && (
              <div className="compose-field">
                <label className="compose-label">CC:</label>
                <input
                  type="email"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="cc@example.com"
                  className="compose-input"
                />
              </div>
            )}

            {showCcBcc && (
              <div className="compose-field">
                <label className="compose-label">BCC:</label>
                <input
                  type="email"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="bcc@example.com"
                  className="compose-input"
                />
              </div>
            )}
          </div>

          {/* Subject */}
          <div className="compose-subject">
            <div className="compose-field">
              <label className="compose-label">Betreff:</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Betreff eingeben..."
                className="compose-input"
              />
            </div>
          </div>

          {/* Toolbar */}
          <div className="compose-toolbar">
            <button className="toolbar-btn" title="Fett">
              <Bold size={16} />
            </button>
            <button className="toolbar-btn" title="Kursiv">
              <Italic size={16} />
            </button>
            <button className="toolbar-btn" title="Unterstrichen">
              <Underline size={16} />
            </button>
            <div className="toolbar-divider" />
            <button className="toolbar-btn" title="Liste">
              <List size={16} />
            </button>
            <div className="toolbar-divider" />
            <button className="toolbar-btn" title="Link einfügen">
              <Link2 size={16} />
            </button>
            <button className="toolbar-btn" title="Bild einfügen">
              <ImageIcon size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="compose-body">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ihre Nachricht..."
              className="compose-textarea"
            />
          </div>

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="compose-attachments">
              {attachments.map((file, index) => (
                <div key={index} className="attachment-item">
                  <Paperclip size={14} />
                  <span className="attachment-name">{file.name}</span>
                  <span className="attachment-size">({(file.size / 1024).toFixed(0)} KB)</span>
                  <button className="attachment-remove" onClick={() => removeAttachment(index)}>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="compose-footer">
            <div className="compose-footer-left">
              <button className="footer-action-btn" onClick={() => fileInputRef.current?.click()}>
                <Paperclip size={16} />
                <span>Anhang</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />

              <button className="footer-action-btn">
                <Smile size={16} />
                <span>Emoji</span>
              </button>

              <button className="footer-action-btn">
                <Sparkles size={16} />
                <span>KI-Vorschlag</span>
              </button>
            </div>

            <div className="compose-footer-right">
              <button className="cancel-btn" onClick={onClose}>
                Abbrechen
              </button>
              <button className="send-btn" onClick={handleSend} disabled={isSending}>
                {isSending ? (
                  <>
                    <div className="send-spinner" />
                    <span>Sende...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Senden</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}