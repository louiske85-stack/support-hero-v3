import React, { useState, useRef, useCallback } from 'react';
import { ChevronDown, Paperclip, ClipboardList, Smile, Languages, RefreshCw, Send, ChevronUp, Bot } from 'lucide-react';
import ReplyDragHandle from './ReplyDragHandle';
import FloatingFormatToolbar from './FloatingFormatToolbar';
import ReplyActionIcon from './ReplyActionIcon';
import SendDropdown from './SendDropdown';

export default function ConversationReplyArea({ conversation, replyHeight, onHeightResize }) {
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [sendHov, setSendHov] = useState(false);
  const [dropHov, setDropHov] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const [sendMode, setSendMode] = useState('send_close');
  const [dropOpen, setDropOpen] = useState(false);
  const editorRef = useRef(null);
  const wrapRef = useRef(null);
  const dropAnchorRef = useRef(null);
  const email = conversation?.customerEmail || 'kunde@email.com';

  const handleInput = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    setIsEmpty(el.textContent.trim().length === 0);
  }, []);

  return (
    <div style={{ padding: '0 10px 10px', flexShrink: 0, minHeight: 120 }}>
      <div
        ref={wrapRef}
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          position: 'relative',
          overflow: 'visible',
          ...(replyHeight ? { height: replyHeight, display: 'flex', flexDirection: 'column' } : {}),
        }}
      >
        {/* Drag handle for height resize */}
        {onHeightResize && <ReplyDragHandle onResize={onHeightResize} />}

        {/* Floating toolbar */}
        <FloatingFormatToolbar editorRef={editorRef} />

        {/* ZONE 1 — Header */}
        <div style={{ padding: '6px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>AN:</span>
            <span style={{ fontSize: 13, color: '#334155', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</span>
            <CcBtn label="CC" active={showCc} onClick={() => setShowCc(p => !p)} />
            <CcBtn label="BCC" active={showBcc} onClick={() => setShowBcc(p => !p)} />
          </div>
          {showCc && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <span style={{ fontSize: 12, color: '#94A3B8' }}>CC:</span>
              <input placeholder="E-Mail…" style={{ flex: 1, border: 'none', outline: 'none', fontSize: 12, color: '#334155', background: 'transparent', padding: '1px 0' }} />
            </div>
          )}
          {showBcc && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <span style={{ fontSize: 12, color: '#94A3B8' }}>BCC:</span>
              <input placeholder="E-Mail…" style={{ flex: 1, border: 'none', outline: 'none', fontSize: 12, color: '#334155', background: 'transparent', padding: '1px 0' }} />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>VON:</span>
            <span style={{ fontSize: 13, color: '#334155' }}>support@shop.de</span>
            <ChevronDown size={10} color="#94A3B8" style={{ marginLeft: 1 }} />
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#F1F5F9' }} />

        {/* ZONE 2 — Editor */}
        <div style={{ padding: '8px 12px', position: 'relative', ...(replyHeight ? { flex: 1, minHeight: 0, overflow: 'auto' } : {}) }}>
          {isEmpty && (
            <div style={{
              position: 'absolute', pointerEvents: 'none',
              fontSize: 14, color: '#94A3B8', lineHeight: 1.6,
              top: 8, left: 12,
            }}>
              Antwort schreiben…
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            style={{
              width: '100%', minHeight: 60, border: 'none', outline: 'none',
              background: 'transparent', padding: 0,
              fontSize: 14, color: '#334155', lineHeight: 1.6,
              fontFamily: 'inherit', boxSizing: 'border-box',
              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
              position: 'relative', zIndex: 1,
            }}
          />
        </div>

        {/* ZONE 4 — Action bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '5px 8px',
          background: '#F8FAFC',
          borderTop: '1px solid #F1F5F9',
          borderRadius: '0 0 12px 12px',
        }}>
          {/* Left icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ReplyActionIcon icon={Paperclip} title="Datei anhängen" size={28} iconSize={15} />
            <ReplyActionIcon icon={ClipboardList} title="Vorlage einfügen" size={28} iconSize={15} />
            <ReplyActionIcon icon={Smile} title="Emoji" size={28} iconSize={15} />
            <ReplyActionIcon icon={Languages} title="Übersetzen" size={28} iconSize={15} />
          </div>

          {/* Right: KI icons + Senden */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ReplyActionIcon icon={RefreshCw} title="Neu generieren" size={28} iconSize={15} />
            <ReplyActionIcon icon={Bot} title="KI-Antwort generieren" size={28} iconSize={15} />

            <div ref={dropAnchorRef} style={{ display: 'flex', alignItems: 'stretch', position: 'relative' }}>
              <SendDropdown
                open={dropOpen}
                onClose={() => setDropOpen(false)}
                selected={sendMode}
                onSelect={setSendMode}
                onSendNow={() => { /* send immediately */ }}
                anchorRef={dropAnchorRef}
              />
              <button
                onMouseEnter={() => setSendHov(true)}
                onMouseLeave={() => setSendHov(false)}
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  padding: '5px 10px', borderRadius: '8px 0 0 8px',
                  border: 'none', cursor: 'pointer',
                  background: sendHov ? '#4F46E5' : '#6366F1',
                  color: '#FFFFFF', transition: 'background 100ms',
                }}
              >
                <Send size={14} strokeWidth={2} />
              </button>
              <button
                onMouseEnter={() => setDropHov(true)}
                onMouseLeave={() => { setDropHov(false); }}
                onClick={() => setDropOpen(p => !p)}
                style={{
                  display: 'inline-flex', alignItems: 'center',
                  padding: '5px 6px', borderRadius: '0 8px 8px 0',
                  border: 'none', borderLeft: '1px solid rgba(255,255,255,0.25)',
                  cursor: 'pointer',
                  background: dropHov ? '#4F46E5' : '#6366F1',
                  color: '#FFFFFF', transition: 'background 100ms',
                }}
              >
                <ChevronUp size={12} strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CcBtn({ label, active, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        fontSize: 12, fontWeight: 500,
        color: active || hov ? '#1E293B' : '#64748B',
        padding: '0 4px', transition: 'color 100ms',
      }}
    >
      {label}
    </button>
  );
}