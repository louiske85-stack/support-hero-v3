import React, { useState } from 'react';
import { X, Search, Tag } from 'lucide-react';

// Mock available tags
const MOCK_TAGS = [
  { id: 1, name: 'Dringend', farbe: '#ef4444', beschreibung: 'Zeitkritische Anfragen' },
  { id: 2, name: 'VIP', farbe: '#8b5cf6', beschreibung: 'Premium-Kunden' },
  { id: 3, name: 'Wartend', farbe: '#f59e0b', beschreibung: 'Wartet auf Kundenantwort' },
  { id: 4, name: 'Rückerstattung', farbe: '#3b82f6', beschreibung: 'Rückerstattungsanfragen' },
  { id: 5, name: 'Technisch', farbe: '#10b981', beschreibung: 'Technische Probleme' },
  { id: 6, name: 'Versand', farbe: '#ec4899', beschreibung: 'Versandanfragen' },
];

export default function TagModal({ ticket, onAddTag, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Tags die noch nicht am Ticket sind
  const availableToAdd = MOCK_TAGS.filter(tag => 
    !ticket?.tags?.find(t => t.id === tag.id) &&
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.2)',
        }}
        onClick={onClose} 
      />
      
      <div style={{
        position: 'relative',
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
        width: '100%',
        maxWidth: '360px',
        margin: '16px',
        overflow: 'hidden',
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid #f3f4f6',
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>
            Tag hinzufügen
          </h3>
          <button 
            onClick={onClose} 
            style={{
              padding: '6px',
              background: 'transparent',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <X size={18} color="#9ca3af" />
          </button>
        </div>
        
        {/* Search */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ position: 'relative' }}>
            <Search 
              size={16} 
              style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: '#9ca3af',
              }} 
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tag suchen..."
              autoFocus
              style={{
                width: '100%',
                padding: '10px 12px 10px 40px',
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
        </div>
        
        {/* Tags List */}
        <div style={{ maxHeight: '280px', overflowY: 'auto', padding: '8px' }}>
          {availableToAdd.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {availableToAdd.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => onAddTag(tag)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div 
                    style={{ 
                      width: '12px', 
                      height: '12px', 
                      borderRadius: '50%', 
                      backgroundColor: tag.farbe,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#111827' }}>
                      {tag.name}
                    </span>
                    {tag.beschreibung && (
                      <span style={{ 
                        fontSize: '12px', 
                        color: '#9ca3af', 
                        marginLeft: '8px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {tag.beschreibung}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ padding: '32px 16px', textAlign: 'center' }}>
              <Tag size={32} color="#d1d5db" style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px' }}>
                Keine Tags verfügbar
              </p>
              <a 
                href="/einstellungen?tab=tags" 
                style={{ fontSize: '12px', color: '#8b5cf6', textDecoration: 'none' }}
              >
                Tags verwalten →
              </a>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}