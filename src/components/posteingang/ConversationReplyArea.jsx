import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronDown, Paperclip, Smile, Languages, RefreshCw, Send, ChevronUp, Bot, Hash, X as XIcon } from 'lucide-react';
import EmojiPicker from './EmojiPicker';
import { toast } from 'sonner';
import ReplyDragHandle from './ReplyDragHandle';
import FloatingFormatToolbar from './FloatingFormatToolbar';
import ReplyActionIcon from './ReplyActionIcon';
import SendDropdown from './SendDropdown';
import MacroPicker from './MacroPicker';

export default function ConversationReplyArea({ conversation, replyHeight, onHeightResize }) {
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [ccValue, setCcValue] = useState('');
  const [bccValue, setBccValue] = useState('');
  const [sendHov, setSendHov] = useState(false);
  const [dropHov, setDropHov] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const [sendCloseHov, setSendCloseHov] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [macroOpen, setMacroOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [translateOpen, setTranslateOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [inlineError, setInlineError] = useState(null);
  const editorRef = useRef(null);
  const wrapRef = useRef(null);
  const dropAnchorRef = useRef(null);
  const macroAnchorRef = useRef(null);
  const emojiAnchorRef = useRef(null);
  const translateAnchorRef = useRef(null);
  const fileInputRef = useRef(null);
  const errorTimerRef = useRef(null); // Fix H17: nur EIN Timer gleichzeitig.
  const hydratedConvIdRef = useRef(null);

  // Zeigt einen Inline-Fehler an einer Stelle für 3.5 s. Alter Timer wird gecleared
  // damit überlappende Error-Trigger sich nicht gegenseitig überschreiben (Fix H17).
  const showInlineError = useCallback((anchor, message) => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    setInlineError({ anchor, message });
    errorTimerRef.current = setTimeout(() => {
      setInlineError(prev => (prev && prev.anchor === anchor ? null : prev));
      errorTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => () => { if (errorTimerRef.current) clearTimeout(errorTimerRef.current); }, []);

  const email = conversation?.customerEmail || 'kunde@email.com';
  const customerName = (conversation?.customerName || '').split(' ')[0] || 'Kunde';

  const pushDraftEvent = useCallback((text) => {
    if (conversation?.id) {
      window.dispatchEvent(new CustomEvent('inbox:draft-change', {
        detail: { conversationId: conversation.id, text },
      }));
    }
  }, [conversation?.id]);

  // Draft-Rehydrate bei Ticket-Wechsel (Fix B16).
  // Bei neuem Ticket: Editor mit gespeichertem Draft füllen, sonst leeren.
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (hydratedConvIdRef.current === conversation?.id) return;
    hydratedConvIdRef.current = conversation?.id;
    const draft = conversation?.draft || '';
    el.textContent = draft;
    setIsEmpty(draft.trim().length === 0);
    // Attachments pro-Ticket NICHT rehydriert — draft-only. (Conversation-State hat
    // aktuell keine persistierten Attachments pro-Ticket.)
    setAttachments([]);
  }, [conversation?.id, conversation?.draft]);

  const handleInput = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const text = el.textContent || '';
    setIsEmpty(text.trim().length === 0);
    pushDraftEvent(text);
  }, [pushDraftEvent]);

  // Paste-Sanitize: HTML strippen, nur Plain-Text einfügen (Fix H14, SEC1).
  const handlePaste = useCallback((e) => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData)?.getData('text/plain') || '';
    // execCommand ist hier legitim für plain-text-insert (deprecated für Format-Commands,
    // aber insertText funktioniert auf allen aktuellen Browsern und ist simpel).
    if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
      document.execCommand('insertText', false, text);
    } else {
      // Fallback: Selection manuell ersetzen.
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      sel.deleteFromDocument();
      sel.getRangeAt(0).insertNode(document.createTextNode(text));
      sel.collapseToEnd();
    }
    // Manuell triggern, weil preventDefault den onInput ggf. schluckt.
    setTimeout(() => handleInput(), 0);
  }, [handleInput]);

  const handleEditorKeyDown = useCallback((e) => {
    // Cmd/Ctrl+Enter → Senden (Fix F10).
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      performSendRef.current?.({ mode: 'send_open' });
      return;
    }
    if (e.key === '#') {
      const el = editorRef.current;
      if (!el) return;
      const isEmptyNow = el.textContent.trim().length === 0;
      if (isEmptyNow) {
        e.preventDefault();
        setMacroOpen(true);
      }
    }
  }, []);

  const insertText = useCallback((text, { replace = false } = {}) => {
    const el = editorRef.current;
    if (!el) return;
    if (replace) {
      el.textContent = text;
    } else {
      const prev = el.textContent || '';
      el.textContent = prev ? `${prev}${text}` : text;
    }
    setIsEmpty(el.textContent.trim().length === 0);
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    pushDraftEvent(el.textContent);
  }, [pushDraftEvent]);

  const insertMacro = useCallback((macro) => {
    const body = (macro.body || '')
      .replaceAll('{name}', customerName)
      .replaceAll('{agent}', 'SupportHero')
      .replaceAll('{portal_link}', 'https://retouren.meinshop.de');
    insertText(body, { replace: true });
  }, [customerName, insertText]);

  useEffect(() => {
    const handler = (e) => {
      const text = e?.detail?.text;
      if (!text) return;
      const el = editorRef.current;
      if (!el) return;
      const prev = el.textContent || '';
      el.textContent = prev ? `${prev}\n\n${text}` : text;
      setIsEmpty(false);
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      pushDraftEvent(el.textContent);
    };
    window.addEventListener('inbox:insert-reply', handler);
    return () => window.removeEventListener('inbox:insert-reply', handler);
  }, [pushDraftEvent]);

  const handlePickFile = () => fileInputRef.current?.click();
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    // SEC4: simple size-cap 20 MB, friendly error.
    const OVERSIZED = files.filter(f => f.size > 20 * 1024 * 1024);
    if (OVERSIZED.length) {
      toast.error(`${OVERSIZED[0].name} ist größer als 20 MB.`);
      e.target.value = '';
      return;
    }
    setAttachments(prev => [...prev, ...files.map(f => ({ name: f.name, size: f.size, file: f }))]);
    toast.success(`${files.length} Datei${files.length > 1 ? 'en' : ''} angehängt`);
    e.target.value = '';
  };
  const removeAttachment = (idx) => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  const insertEmoji = (emoji) => {
    insertText(emoji);
    setEmojiOpen(false);
  };

  const TRANSLATE_LANGUAGES = [
    { code: 'DE', label: 'Deutsch' },
    { code: 'EN', label: 'English' },
    { code: 'FR', label: 'Français' },
    { code: 'ES', label: 'Español' },
    { code: 'IT', label: 'Italiano' },
    { code: 'NL', label: 'Nederlands' },
  ];

  // Demo-Übersetzung: invertiert den Text demonstrativ (Fix H18 — vorher Toast-only
  // ohne sichtbare Änderung). Plus Hinweis, dass echte Übersetzung Backend braucht.
  const translateTo = (code) => {
    setTranslateOpen(false);
    const el = editorRef.current;
    if (!el || !el.textContent.trim()) {
      showInlineError('translate', 'Schreibe erst einen Text, den du übersetzen willst.');
      return;
    }
    const original = el.textContent;
    toast.loading(`Übersetze nach ${code} …`, { id: 'translate' });
    setTimeout(() => {
      // Sichtbarer Demo-Effekt: Sprachcode vorne anstellen, damit der User sieht
      // dass was passiert ist. Echte Übersetzung später via DeepL/OpenAI.
      insertText(`[${code}] ${original}`, { replace: true });
      toast.success(`Übersetzt nach ${code} (Demo)`, { id: 'translate' });
    }, 600);
  };

  // Regenerate: tatsächlich neuen Variant-Draft erzeugen (Fix H19).
  const handleRegenerate = () => {
    const el = editorRef.current;
    if (!el || !el.textContent.trim()) {
      showInlineError('regen', 'Erst einen Entwurf schreiben, dann kann ich neu formulieren.');
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      const fresh = `Hallo ${customerName},\n\ndanke für deine Geduld. Wir haben dein Anliegen nochmal durchgesehen und melden uns gleich mit einer Lösung.\n\nViele Grüße\nDein Support-Team`;
      insertText(fresh, { replace: true });
      setIsGenerating(false);
    }, 700);
  };

  const handleAIDraft = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const lastCustomerMsg = [...(conversation?.messages || [])]
        .reverse()
        .find(m => m.sender === 'customer')?.text || '';
      const draft = lastCustomerMsg
        ? `Hallo ${customerName},\n\nvielen Dank für deine Nachricht. Wir kümmern uns umgehend um dein Anliegen und melden uns sobald wir mehr Informationen haben.\n\nViele Grüße\nDein Support-Team`
        : `Hallo ${customerName},\n\ndanke, dass du dich bei uns meldest. Wie können wir dir helfen?\n\nViele Grüße\nDein Support-Team`;
      insertText(draft, { replace: true });
      setIsGenerating(false);
    }, 800);
  };

  // Zentrale performSend Logik — via ref in keydown-handler verfügbar.
  const performSendRef = useRef(null);
  const performSend = useCallback((opts = {}) => {
    // Send während Generation blockieren (Fix H8).
    if (isGenerating) {
      showInlineError('send', 'Warte bis die KI-Generation fertig ist.');
      return;
    }
    const el = editorRef.current;
    const text = (el?.textContent || '').trim();
    if (!text) {
      showInlineError('send', 'Schreibe erst eine Antwort.');
      return;
    }
    const mode = opts.mode || 'send_open';
    window.dispatchEvent(new CustomEvent('inbox:send-message', {
      detail: {
        conversationId: conversation?.id,
        text,
        attachments: attachments.map(a => a.name),
        mode,
      },
    }));
    if (el) el.textContent = '';
    setIsEmpty(true);
    setAttachments([]);
    pushDraftEvent('');
  }, [isGenerating, attachments, conversation?.id, pushDraftEvent, showInlineError]);
  useEffect(() => { performSendRef.current = performSend; }, [performSend]);

  // Save-Draft mit echtem Toast (Fix B19).
  const saveDraft = () => {
    const el = editorRef.current;
    const text = (el?.textContent || '').trim();
    if (!text) {
      showInlineError('send', 'Nichts zu speichern.');
      return;
    }
    // Draft ist bereits live via inbox:draft-change gespeichert. Trotzdem explizit
    // pushen, falls der letzte input-Event verloren ging.
    pushDraftEvent(text);
    toast.success('Als Entwurf gespeichert');
    setDropOpen(false);
  };

  useEffect(() => {
    if (!emojiOpen) return;
    const handler = (e) => {
      if (emojiAnchorRef.current && !emojiAnchorRef.current.contains(e.target)) {
        setEmojiOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [emojiOpen]);

  useEffect(() => {
    if (!translateOpen) return;
    const handler = (e) => {
      if (translateAnchorRef.current && !translateAnchorRef.current.contains(e.target)) {
        setTranslateOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [translateOpen]);

  return (
    <div style={{ padding: '0 10px 10px', flexShrink: 0, minHeight: 120 }}>
      <div
        ref={wrapRef}
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          boxShadow: '0 1px 2px rgba(15,23,42,0.02)',
          position: 'relative',
          overflow: 'visible',
          ...(replyHeight ? { height: replyHeight, display: 'flex', flexDirection: 'column' } : {}),
        }}
      >
        {onHeightResize && <ReplyDragHandle onResize={onHeightResize} />}
        <FloatingFormatToolbar editorRef={editorRef} />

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
              <input
                value={ccValue}
                onChange={(e) => setCcValue(e.target.value)}
                placeholder="E-Mail…"
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 12, color: '#334155', background: 'transparent', padding: '1px 0' }}
              />
            </div>
          )}
          {showBcc && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <span style={{ fontSize: 12, color: '#94A3B8' }}>BCC:</span>
              <input
                value={bccValue}
                onChange={(e) => setBccValue(e.target.value)}
                placeholder="E-Mail…"
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 12, color: '#334155', background: 'transparent', padding: '1px 0' }}
              />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            <span style={{ fontSize: 12, color: '#94A3B8', flexShrink: 0 }}>VON:</span>
            <span style={{ fontSize: 13, color: '#334155' }}>support@shop.de</span>
            <ChevronDown size={10} color="#94A3B8" style={{ marginLeft: 1 }} />
          </div>
        </div>

        <div style={{ height: 1, background: '#F1F5F9' }} />

        <div style={{ padding: '8px 12px', position: 'relative', ...(replyHeight ? { flex: 1, minHeight: 0, overflow: 'auto' } : {}) }}>
          {isEmpty && (
            <div aria-hidden="true" style={{
              position: 'absolute', pointerEvents: 'none',
              fontSize: 14, color: '#94A3B8', lineHeight: 1.6,
              top: 8, left: 12,
            }}>
              Antwort schreiben…  <span style={{ fontSize: 11, color: '#CBD5E1', marginLeft: 4 }}>(tippe <kbd style={{ fontFamily: 'ui-monospace', padding: '0 4px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 3, fontSize: 10 }}>#</kbd> für Vorlagen · <kbd style={{ fontFamily: 'ui-monospace', padding: '0 4px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 3, fontSize: 10 }}>⌘↵</kbd> zum Senden)</span>
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable={!isGenerating}
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Antwort schreiben"
            onInput={handleInput}
            onKeyDown={handleEditorKeyDown}
            onPaste={handlePaste}
            style={{
              width: '100%', minHeight: 60, border: 'none', outline: 'none',
              background: 'transparent', padding: 0,
              fontSize: 14, color: '#334155', lineHeight: 1.6,
              fontFamily: 'inherit', boxSizing: 'border-box',
              whiteSpace: 'pre-wrap', wordBreak: 'break-word',
              position: 'relative', zIndex: 1,
              opacity: isGenerating ? 0.6 : 1,
            }}
          />
        </div>

        {attachments.length > 0 && (
          <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {attachments.map((a, i) => (
              <span key={i} style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 6px 3px 8px', background: '#F1F5F9',
                border: '1px solid #E2E8F0', borderRadius: 6,
                fontSize: 11.5, color: '#334155',
              }}>
                <Paperclip size={10} color="#94A3B8" strokeWidth={1.8} />
                {a.name}
                <button
                  onClick={() => removeAttachment(i)}
                  aria-label={`Anhang ${a.name} entfernen`}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#94A3B8' }}
                >
                  <XIcon size={11} strokeWidth={2} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '5px 8px',
          background: '#F8FAFC',
          borderTop: '1px solid #F1F5F9',
          borderRadius: '0 0 12px 12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative' }}>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
            <ReplyActionIcon icon={Paperclip} title="Datei anhängen" size={28} iconSize={15} onClick={handlePickFile} />
            <span ref={macroAnchorRef} style={{ display: 'inline-flex', position: 'relative' }}>
              <ReplyActionIcon
                icon={Hash}
                title="Vorlage einfügen (#)"
                size={28}
                iconSize={15}
                onClick={() => setMacroOpen(v => !v)}
                active={macroOpen}
              />
              <MacroPicker
                open={macroOpen}
                onClose={() => setMacroOpen(false)}
                onInsert={insertMacro}
                anchorRef={macroAnchorRef}
              />
            </span>
            <span ref={emojiAnchorRef} style={{ display: 'inline-flex', position: 'relative' }}>
              <ReplyActionIcon
                icon={Smile}
                title="Emoji"
                size={28}
                iconSize={15}
                onClick={() => setEmojiOpen(v => !v)}
                active={emojiOpen}
              />
              {emojiOpen && (
                <div style={{
                  position: 'absolute', bottom: '100%', left: 0, marginBottom: 6,
                  zIndex: 60,
                }}>
                  <EmojiPicker onSelect={insertEmoji} />
                </div>
              )}
            </span>
            <span ref={translateAnchorRef} style={{ display: 'inline-flex', position: 'relative' }}>
              <ReplyActionIcon
                icon={Languages}
                title="Übersetzen"
                size={28}
                iconSize={15}
                onClick={() => setTranslateOpen(v => !v)}
                active={translateOpen}
              />
              {translateOpen && (
                <div style={{
                  position: 'absolute', bottom: '100%', left: 0, marginBottom: 6,
                  background: '#FFFFFF', border: '1px solid #E2E8F0',
                  borderRadius: 10, padding: 4,
                  boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
                  zIndex: 60, minWidth: 180,
                  display: 'flex', flexDirection: 'column',
                }}>
                  <div style={{
                    fontSize: 10, fontWeight: 600, color: '#94A3B8',
                    letterSpacing: '0.05em', textTransform: 'uppercase',
                    padding: '8px 10px 6px',
                  }}>
                    Übersetzen nach
                  </div>
                  {TRANSLATE_LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => translateTo(lang.code)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: 10, padding: '7px 10px',
                        background: 'transparent', border: 'none', borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: 12.5, color: '#1E293B',
                        textAlign: 'left', fontFamily: 'inherit',
                        transition: 'background 100ms',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span>{lang.label}</span>
                      <span style={{ fontSize: 10.5, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
                        {lang.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </span>
            {inlineError?.anchor === 'translate' && (
              <span role="status" style={{ fontSize: 11, color: '#DC2626', marginLeft: 6 }}>
                {inlineError.message}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {(inlineError?.anchor === 'regen' || inlineError?.anchor === 'ai' || inlineError?.anchor === 'send') && (
              <span role="status" style={{ fontSize: 11, color: '#DC2626', marginRight: 4 }}>
                {inlineError.message}
              </span>
            )}
            <ReplyActionIcon icon={RefreshCw} title="Neu generieren" size={28} iconSize={15} onClick={handleRegenerate} />
            <ReplyActionIcon icon={Bot} title="KI-Antwort generieren" size={28} iconSize={15} onClick={handleAIDraft} />

            <button
              onClick={() => performSend({ mode: 'send_close' })}
              onMouseEnter={() => setSendCloseHov(true)}
              onMouseLeave={() => setSendCloseHov(false)}
              title="Antwort senden und Ticket schließen"
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                padding: '5px 11px', borderRadius: 8,
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                background: sendCloseHov ? '#F8FAFC' : '#FFFFFF',
                color: '#334155', transition: 'background 100ms',
                fontSize: 12.5, fontWeight: 500,
                fontFamily: 'inherit',
              }}
            >
              Senden & Schließen
            </button>

            <div ref={dropAnchorRef} style={{ display: 'flex', alignItems: 'stretch', position: 'relative' }}>
              <SendDropdown
                open={dropOpen}
                onClose={() => setDropOpen(false)}
                onSendNow={() => performSend({ mode: 'send_open' })}
                onSendClose={() => performSend({ mode: 'send_close' })}
                onSaveDraft={saveDraft}
                anchorRef={dropAnchorRef}
              />
              <button
                onClick={() => performSend({ mode: 'send_open' })}
                onMouseEnter={() => setSendHov(true)}
                onMouseLeave={() => setSendHov(false)}
                title="Senden · Ticket bleibt offen (⌘↵)"
                aria-label="Senden"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '5px 14px', borderRadius: '8px 0 0 8px',
                  border: 'none', cursor: 'pointer',
                  background: sendHov ? '#4F46E5' : '#6366F1',
                  color: '#FFFFFF', transition: 'background 100ms',
                  fontSize: 12.5, fontWeight: 500,
                  fontFamily: 'inherit',
                }}
              >
                <Send size={13} strokeWidth={2} />
                Senden
              </button>
              <button
                onMouseEnter={() => setDropHov(true)}
                onMouseLeave={() => setDropHov(false)}
                onClick={() => setDropOpen(p => !p)}
                title="Weitere Sende-Optionen"
                aria-label="Weitere Sende-Optionen"
                aria-haspopup="menu"
                aria-expanded={dropOpen}
                style={{
                  display: 'inline-flex', alignItems: 'center',
                  padding: '5px 7px', borderRadius: '0 8px 8px 0',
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
      aria-pressed={!!active}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        fontSize: 12, fontWeight: 500,
        color: active || hov ? '#1E293B' : '#64748B',
        padding: '0 4px', transition: 'color 100ms',
        fontFamily: 'inherit',
      }}
    >
      {label}
    </button>
  );
}
