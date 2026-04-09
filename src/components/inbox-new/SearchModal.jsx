import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Search, X } from 'lucide-react';

const getTimeAgo = (date) => {
  if (!date) return '';
  const now = new Date();
  const then = new Date(date);
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 60) return 'gerade';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  const days = Math.floor(seconds / 86400);
  return days > 1 ? `${days}T` : `${days}d`;
};

const SearchModalStyles = `
  .search-modal-wrapper {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 80px;
  }
  
  .search-modal-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .search-modal-container {
    position: relative;
    width: 100%;
    max-width: 640px;
    margin: 0 16px;
  }
  
  .search-modal-content {
    background: white;
    border-radius: 16px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden;
  }
  
  .search-modal-header {
    padding: 16px;
    border-bottom: 1px solid #f3f4f6;
  }
  
  .search-input-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .search-icon {
    width: 20px;
    height: 20px;
    color: #9ca3af;
    flex-shrink: 0;
  }
  
  .search-input {
    flex: 1;
    font-size: 18px;
    border: none;
    outline: none;
    background: transparent;
  }
  
  .search-input::placeholder {
    color: #9ca3af;
  }
  
  .search-close-btn {
    padding: 8px;
    border-radius: 8px;
    background: transparent;
    border: none;
    cursor: pointer;
    flex-shrink: 0;
  }
  
  .search-close-btn:hover {
    background: #f3f4f6;
  }
  
  .close-icon {
    width: 20px;
    height: 20px;
    color: #6b7280;
  }
  
  .search-filters {
    display: flex;
    gap: 8px;
    margin-top: 16px;
  }
  
  .search-filter-btn {
    padding: 8px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    background: #f3f4f6;
    color: #4b5563;
    transition: all 0.15s;
  }
  
  .search-filter-btn:hover {
    background: #e5e7eb;
  }
  
  .search-filter-btn.active {
    background: #ede9fe;
    color: #7c3aed;
  }
  
  .search-modal-body {
    max-height: 400px;
    overflow-y: auto;
  }
  
  .search-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px;
    gap: 12px;
    color: #6b7280;
  }
  
  .search-spinner {
    width: 24px;
    height: 24px;
    border: 2px solid #8b5cf6;
    border-top-color: transparent;
    border-radius: 50%;
    animation: search-spin 1s linear infinite;
  }
  
  @keyframes search-spin {
    to { transform: rotate(360deg); }
  }
  
  .search-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px;
    text-align: center;
  }
  
  .empty-icon {
    width: 64px;
    height: 64px;
    color: #e5e7eb;
    margin-bottom: 16px;
  }
  
  .empty-title {
    font-size: 16px;
    font-weight: 500;
    color: #4b5563;
    margin: 0;
  }
  
  .empty-subtitle {
    font-size: 14px;
    color: #9ca3af;
    margin: 8px 0 0 0;
  }
  
  .search-results-header {
    padding: 8px 16px;
    background: #f9fafb;
    font-size: 12px;
    font-weight: 500;
    color: #6b7280;
    border-bottom: 1px solid #f3f4f6;
  }
  
  .search-results-list {
    display: flex;
    flex-direction: column;
  }
  
  .search-result-item {
    display: flex;
    gap: 12px;
    padding: 16px;
    border: none;
    background: transparent;
    cursor: pointer;
    text-align: left;
    width: 100%;
    border-bottom: 1px solid #f3f4f6;
  }
  
  .search-result-item:hover {
    background: #f9fafb;
  }
  
  .result-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #8b5cf6;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 600;
    flex-shrink: 0;
  }
  
  .result-content {
    flex: 1;
    min-width: 0;
  }
  
  .result-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }
  
  .result-sender {
    font-size: 14px;
    font-weight: 500;
    color: #111827;
  }
  
  .result-time {
    font-size: 12px;
    color: #9ca3af;
  }
  
  .result-subject {
    font-size: 14px;
    color: #374151;
    margin: 0 0 4px 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .result-preview {
    font-size: 12px;
    color: #6b7280;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .search-modal-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #f9fafb;
    border-top: 1px solid #f3f4f6;
  }
  
  .footer-hints {
    display: flex;
    gap: 16px;
  }
  
  .hint {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #9ca3af;
  }
  
  .hint kbd {
    padding: 2px 6px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    font-size: 11px;
    font-family: monospace;
    color: #6b7280;
  }
`;

export default function SearchModal({ isOpen, onClose, onSelectTicket, tickets = [] }) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('alle');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  const filters = [
    { id: 'alle', label: 'Alle' },
    { id: 'betreff', label: 'Betreff' },
    { id: 'absender', label: 'Absender' },
    { id: 'inhalt', label: 'Inhalt' },
    { id: 'bestellnummer', label: 'Bestellnummer' },
  ];

  // Inject styles
  useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = SearchModalStyles;
    document.head.appendChild(styleTag);
    return () => document.head.removeChild(styleTag);
  }, []);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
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

  // Search logic
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const searchTimer = setTimeout(() => {
      const searchResults = performSearch(query, activeFilter);
      setResults(searchResults);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(searchTimer);
  }, [query, activeFilter, tickets]);

  const performSearch = (searchQuery, filter) => {
    const q = searchQuery.toLowerCase().trim();

    return tickets.filter((ticket) => {
      const subject = (ticket.subject || '').toLowerCase();
      const senderName = (ticket.from_name || '').toLowerCase();
      const senderEmail = (ticket.from_email || '').toLowerCase();
      const body = (ticket.body_plain || ticket.body_html || '').toLowerCase();
      
      switch (filter) {
        case 'betreff':
          return subject.includes(q);
        case 'absender':
          return senderName.includes(q) || senderEmail.includes(q);
        case 'inhalt':
          return body.includes(q);
        case 'bestellnummer':
          const orderMatch = subject.match(/#\d+/g) || body.match(/#\d+/g) || [];
          return orderMatch.some(m => m.toLowerCase().includes(q)) || subject.includes(q);
        default:
          // Suche in allen Feldern
          return (
            subject.includes(q) ||
            senderName.includes(q) ||
            senderEmail.includes(q) ||
            body.includes(q)
          );
      }
    });
  };

  const selectFilter = (filterId) => {
    setActiveFilter(filterId);
  };

  const openResult = (email) => {
    if (onSelectTicket) onSelectTicket(email);
    onClose();
  };

  const handleBackdropClick = () => {
    onClose();
  };

  // Don't render if closed
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="search-modal-wrapper">
      {/* Backdrop */}
      <div className="search-modal-backdrop" onClick={handleBackdropClick} />

      {/* Modal */}
      <div className="search-modal-container">
        <div className="search-modal-content">
          {/* Header */}
          <div className="search-modal-header">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="E-Mails durchsuchen..."
                className="search-input"
              />
              <button className="search-close-btn" onClick={onClose}>
                <X className="close-icon" />
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="search-filters">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className={`search-filter-btn ${activeFilter === filter.id ? 'active' : ''}`}
                  onClick={() => selectFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="search-modal-body">
            {isLoading ? (
              <div className="search-loading">
                <div className="search-spinner" />
                <span>Suche...</span>
              </div>
            ) : query.length < 2 ? (
              <div className="search-empty">
                <Search className="empty-icon" />
                <p className="empty-title">Mindestens 2 Zeichen eingeben</p>
                <p className="empty-subtitle">Suche nach Betreff, Absender, Inhalt oder Bestellnummer</p>
              </div>
            ) : results.length === 0 ? (
              <div className="search-empty">
                <Search className="empty-icon" />
                <p className="empty-title">Keine Ergebnisse gefunden</p>
                <p className="empty-subtitle">Versuche andere Suchbegriffe</p>
              </div>
            ) : (
              <div className="search-results">
                <div className="search-results-header">
                  {results.length} Ergebnis{results.length !== 1 ? 'se' : ''}
                </div>
                <div className="search-results-list">
                  {results.map((ticket) => {
                    const senderName = ticket.from_name || ticket.from_email || 'Unbekannt';
                    const initials = senderName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                    const preview = ticket.body_plain || ticket.body_html || '';
                    
                    return (
                      <button
                        key={ticket.id}
                        className="search-result-item"
                        onClick={() => openResult(ticket)}
                      >
                        <div className="result-avatar">
                          {initials}
                        </div>
                        <div className="result-content">
                          <div className="result-header">
                            <span className="result-sender">{senderName}</span>
                            <span className="result-time">{getTimeAgo(ticket.received_at)}</span>
                          </div>
                          <p className="result-subject">{ticket.subject || 'Kein Betreff'}</p>
                          <p className="result-preview">{preview.substring(0, 100)}...</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="search-modal-footer">
            <div className="footer-hints">
              <span className="hint">
                <kbd>↑↓</kbd> Navigieren
              </span>
              <span className="hint">
                <kbd>↵</kbd> Öffnen
              </span>
            </div>
            <span className="hint">
              <kbd>ESC</kbd> Schließen
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}