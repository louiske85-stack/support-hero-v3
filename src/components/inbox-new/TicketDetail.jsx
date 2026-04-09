import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown, Check, Reply, Sparkles, Mail, UserPlus, Plus
} from 'lucide-react';
import TagBadge from './TagBadge';
import AssignModal from './AssignModal';
import TagModal from './TagModal';
import EmailEditor from './EmailEditor';

// ============================================================
// MESSAGE ITEM
// ============================================================

const MessageItem = ({ message }) => {
  const isOutgoing = message.isFromTeam;
  
  const getAvatarColor = (name, isTeam) => {
    if (isTeam) return '#374151';
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899'];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };
  
  const avatarColor = getAvatarColor(message.sender, isOutgoing);
  const initials = isOutgoing 
    ? message.sender.charAt(0).toUpperCase() 
    : message.sender.substring(0, 2).toUpperCase();

  return (
    <div style={{
      display: 'flex',
      flexDirection: isOutgoing ? 'row-reverse' : 'row',
      gap: '12px',
      marginBottom: '20px',
    }}>
      
      {/* Avatar - RUND */}
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        background: avatarColor,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '13px',
        fontWeight: 600,
        flexShrink: 0,
      }}>
        {initials}
      </div>
      
      {/* Message Card */}
      <div style={{
        flex: 1,
        maxWidth: '90%',
        background: 'white',
        padding: '16px 20px',
        borderLeft: isOutgoing ? 'none' : '3px solid #e5e7eb',
        borderRight: isOutgoing ? '2px dashed #d1d5db' : 'none',
        borderTop: isOutgoing ? '1px dashed #e5e7eb' : 'none',
        borderBottom: isOutgoing ? '1px dashed #e5e7eb' : 'none',
        borderRadius: 0,
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}>
          <span style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#111827',
          }}>
            {message.sender}
          </span>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#9ca3af',
          }}>
            <Reply size={14} style={{ cursor: 'pointer' }} />
            <Sparkles size={14} />
            <span style={{ fontSize: '12px' }}>{message.time}</span>
          </div>
        </div>
        
        {/* Body */}
        <div style={{
          fontSize: '14px',
          color: '#374151',
          lineHeight: 1.8,
          whiteSpace: 'pre-wrap',
        }}>
          {message.body}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// TICKET DETAIL - HAUPTKOMPONENTE
// ============================================================

export default function TicketDetail({ ticket, aiDecision, onStatusChange, onUpdate }) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  
  const statusRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize messages from ticket
  useEffect(() => {
    if (ticket) {
      const senderName = ticket.from_name || ticket.from_email || 'Unbekannt';
      setMessages([
        {
          id: 1,
          sender: senderName,
          senderEmail: ticket.from_email,
          body: ticket.body_plain || 'Keine Nachricht verfügbar.',
          time: getTimeAgo(ticket.received_at),
          isFromTeam: false,
        },
      ]);
    }
  }, [ticket]);

  // Click Outside
  useEffect(() => {
    const handler = (e) => {
      if (statusRef.current && !statusRef.current.contains(e.target)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Time ago helper
  function getTimeAgo(date) {
    if (!date) return '';
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now - then) / 1000);
    if (seconds < 60) return 'gerade';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    return `${Math.floor(seconds / 86400)}d`;
  }

  // Status Options
  const statuses = [
    { id: 'open', label: 'Offen', color: '#10b981' },
    { id: 'pending', label: 'Wartend', color: '#f59e0b' },
    { id: 'escalated', label: 'Eskaliert', color: '#ef4444' },
    { id: 'closed', label: 'Geschlossen', color: '#6b7280' },
  ];
  
  const currentStatus = statuses.find(s => s.id === ticket?.status) || statuses[0];

  // Send Reply
  const handleSendReply = async ({ content, mode }) => {
    if (!content.trim()) return;
    
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 800));
    
    const newMessage = {
      id: Date.now(),
      sender: 'Support Team',
      body: content,
      time: 'jetzt',
      isFromTeam: true,
      isNote: mode === 'notiz',
    };
    
    setMessages(prev => [...prev, newMessage]);
    setIsSubmitting(false);
  };

  // Empty State
  if (!ticket) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'white',
        color: '#9ca3af',
      }}>
        <Mail size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <p style={{ fontSize: '14px' }}>Wähle ein Ticket aus</p>
      </div>
    );
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: 'white',
      height: '100%',
      overflow: 'hidden',
      minWidth: 0,
    }}>
      
      {/* ========== HEADER ========== */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid #e5e7eb',
        flexShrink: 0,
        background: 'white',
      }}>
        {/* Row 1: Title + Status (oben rechts) */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}>
          <div>
            <h1 style={{
              fontSize: '16px',
              fontWeight: 600,
              color: '#111827',
              margin: 0,
            }}>
              {ticket.subject || 'Kein Betreff'}
            </h1>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0' }}>
              #{ticket.id?.substring(0, 8)} • {ticket.from_email}
            </p>
          </div>
          
          {/* Status Dropdown (oben rechts) */}
          <div style={{ position: 'relative' }} ref={statusRef}>
            <button
              onClick={() => setStatusOpen(!statusOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                background: 'transparent',
                border: `1px solid ${currentStatus.color}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 500,
                color: currentStatus.color,
              }}
            >
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: currentStatus.color,
              }} />
              {currentStatus.label}
              <ChevronDown size={14} />
            </button>
            
            {statusOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                right: 0,
                width: '150px',
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                zIndex: 100,
                overflow: 'hidden',
              }}>
                {statuses.map(status => (
                  <button
                    key={status.id}
                    onClick={() => {
                      onStatusChange?.(ticket, status.id);
                      setStatusOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 12px',
                      border: 'none',
                      background: ticket.status === status.id ? '#f9fafb' : 'white',
                      cursor: 'pointer',
                      fontSize: '13px',
                      color: '#374151',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: status.color,
                    }} />
                    {status.label}
                    {ticket.status === status.id && (
                      <Check size={14} style={{ marginLeft: 'auto', color: '#8b5cf6' }} />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Row 2: Zuweisung + Status | Tags */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          
          {/* Links: Zuweisung + Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            
            {/* Zugewiesen an */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280' }}>Zugewiesen:</span>
              {ticket.zugewiesenAn ? (
                <button 
                  onClick={() => setShowAssignModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '4px 10px',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  <div 
                    className={ticket.zugewiesenAn.farbe}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '10px',
                      fontWeight: 600,
                    }}
                  >
                    {ticket.zugewiesenAn.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span style={{ fontWeight: 500, color: '#374151' }}>
                    {ticket.zugewiesenAn.name}
                  </span>
                  <ChevronDown size={12} color="#9ca3af" />
                </button>
              ) : (
                <button 
                  onClick={() => setShowAssignModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: 'transparent',
                    border: '1px dashed #d1d5db',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: '#6b7280',
                  }}
                >
                  <UserPlus size={14} />
                  Zuweisen
                </button>
              )}
            </div>
            
          </div>
          
          {/* Rechts: Tags */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {ticket.tags?.map((tag) => (
              <TagBadge 
                key={tag.id} 
                tag={tag} 
                onRemove={() => {
                  onUpdate?.({
                    ...ticket,
                    tags: ticket.tags.filter(t => t.id !== tag.id)
                  });
                }}
              />
            ))}
            <button 
              onClick={() => setShowTagModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                background: 'transparent',
                border: '1px dashed #d1d5db',
                borderRadius: '9999px',
                cursor: 'pointer',
                fontSize: '12px',
                color: '#6b7280',
              }}
            >
              <Plus size={12} />
              Tag
            </button>
          </div>
          
        </div>
      </div>
      
      {/* Assign Modal */}
      {showAssignModal && (
        <AssignModal 
          ticket={ticket}
          onAssign={(member) => {
            onUpdate?.({ ...ticket, zugewiesenAn: member });
            setShowAssignModal(false);
          }}
          onClose={() => setShowAssignModal(false)}
        />
      )}
      
      {/* Tag Modal */}
      {showTagModal && (
        <TagModal 
          ticket={ticket}
          onAddTag={(tag) => {
            onUpdate?.({ 
              ...ticket, 
              tags: [...(ticket.tags || []), tag] 
            });
            setShowTagModal(false);
          }}
          onClose={() => setShowTagModal(false)}
        />
      )}
      
      {/* ========== MESSAGES AREA - NUR DIESER SCROLLT ========== */}
      <div style={{
        flex: 1,
        minHeight: 0,        // WICHTIG: Ermöglicht Schrumpfen bei Flex
        overflowY: 'auto',
        padding: '24px',
        background: 'white',
      }}>
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      {/* ========== EMAIL EDITOR ========== */}
      <div className="flex-shrink-0 p-4 pt-0">
        <EmailEditor 
          empfaenger={ticket.from_email}
          onSend={handleSendReply}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
}