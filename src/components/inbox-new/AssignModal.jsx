import React, { useState } from 'react';
import { X, Search, UserX, Check } from 'lucide-react';

// Mock team members data
const MOCK_TEAM_MEMBERS = [
  { id: 1, name: 'Max Müller', email: 'max@support.de', farbe: 'bg-violet-500', offeneTickets: 12 },
  { id: 2, name: 'Lisa Schmidt', email: 'lisa@support.de', farbe: 'bg-blue-500', offeneTickets: 8 },
  { id: 3, name: 'Tom Weber', email: 'tom@support.de', farbe: 'bg-emerald-500', offeneTickets: 5 },
  { id: 4, name: 'Anna Berg', email: 'anna@support.de', farbe: 'bg-amber-500', offeneTickets: 15 },
];

export default function AssignModal({ ticket, onAssign, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredMembers = MOCK_TEAM_MEMBERS.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const getInitials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase();
  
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
            Ticket zuweisen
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
              placeholder="Mitarbeiter suchen..."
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
        
        {/* Members List */}
        <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
          
          {/* Nicht zugewiesen Option */}
          <button
            onClick={() => onAssign(null)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 20px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <UserX size={16} color="#6b7280" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: 0 }}>
                Nicht zugewiesen
              </p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                Zuweisung entfernen
              </p>
            </div>
            {!ticket?.zugewiesenAn && (
              <Check size={16} color="#8b5cf6" />
            )}
          </button>
          
          <div style={{ height: '1px', background: '#f3f4f6', margin: '0 20px' }} />
          
          {/* Team Members */}
          {filteredMembers.map((member) => (
            <button
              key={member.id}
              onClick={() => onAssign(member)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 20px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div 
                className={member.farbe}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {getInitials(member.name)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: 0 }}>
                  {member.name}
                </p>
                <p style={{ 
                  fontSize: '12px', 
                  color: '#6b7280', 
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {member.email}
                </p>
              </div>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                {member.offeneTickets} Tickets
              </span>
              {ticket?.zugewiesenAn?.id === member.id && (
                <Check size={16} color="#8b5cf6" />
              )}
            </button>
          ))}
          
        </div>
        
      </div>
    </div>
  );
}