import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Paperclip, Smile, Send, Search, X } from 'lucide-react';
import Picker from '@emoji-mart/react';
// Apple-spezifisches Dataset mit korrekten Sprite-Positionen.
import emojiData from '@emoji-mart/data/sets/15/apple.json';
import './appleEmoji'; // triggert emoji-mart init() fürs <em-emoji>-Web-Component

// Kuratierte Demo-GIFs (Giphy-CDN). Preview-Zweck — in Produktion käme hier
// eine echte Tenor/Giphy-Integration mit Live-Suche.
const DEMO_GIFS = [
  { id: 'g1',  url: 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif', tag: 'laugh' },
  { id: 'g2',  url: 'https://media.giphy.com/media/l4FGuhL4U2WyjdkaY/giphy.gif', tag: 'celebrate' },
  { id: 'g3',  url: 'https://media.giphy.com/media/3o7abooVKIsLZqEcQ0/giphy.gif', tag: 'love' },
  { id: 'g4',  url: 'https://media.giphy.com/media/3oEjHAUOqG3lSS0f1C/giphy.gif', tag: 'thumbs up' },
  { id: 'g5',  url: 'https://media.giphy.com/media/3ohhwfF8Iw5tSIfcOA/giphy.gif', tag: 'wow' },
  { id: 'g6',  url: 'https://media.giphy.com/media/l46C8sIMd8yfJdjEI/giphy.gif', tag: 'happy' },
  { id: 'g7',  url: 'https://media.giphy.com/media/l0MYEqEzwMWFCg8rm/giphy.gif', tag: 'thanks' },
  { id: 'g8',  url: 'https://media.giphy.com/media/xT5LMHxhOfscxPfIfm/giphy.gif', tag: 'yes' },
  { id: 'g9',  url: 'https://media.giphy.com/media/J4UE2FwxGfOac/giphy.gif',     tag: 'hi' },
  { id: 'g10', url: 'https://media.giphy.com/media/3o7TKMt1VVNkHV2PaE/giphy.gif', tag: 'party' },
  { id: 'g11', url: 'https://media.giphy.com/media/l0HlPtMXHEOyJxUTu/giphy.gif', tag: 'cool' },
  { id: 'g12', url: 'https://media.giphy.com/media/26tn33aiTi1jkl6H6/giphy.gif', tag: 'ok' },
];

// Emoji-Regex für Keyboard-Input-Detection (Windows-Emoji-Panel, Auto-Replace etc.)
const EMOJI_REGEX = /(?:\p{Extended_Pictographic}(?:\u200D\p{Extended_Pictographic})*(?:\uFE0F|\uFE0E)?(?:[\u{1F3FB}-\u{1F3FF}])?)+/gu;

export default function ChatMessageInput({ palette, sendColor, typo, onSend }) {
  const [picker, setPicker] = useState(null);
  const [gifQuery, setGifQuery] = useState('');
  const [isEmpty, setIsEmpty] = useState(true);
  const editorRef = useRef(null);
  const fileRef = useRef(null);
  const wrapperRef = useRef(null);

  // Text aus Editor extrahieren — Kombination aus Text-Nodes und <em-emoji>-Natives.
  const extractText = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return '';
    let result = '';
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        result += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName?.toLowerCase();
        if (tag === 'em-emoji') {
          result += node.getAttribute('native') || '';
        } else if (tag === 'br') {
          result += '\n';
        } else {
          node.childNodes.forEach(walk);
        }
      }
    };
    editor.childNodes.forEach(walk);
    return result;
  }, []);

  const clearEditor = () => {
    if (editorRef.current) editorRef.current.innerHTML = '';
    setIsEmpty(true);
  };

  const handleSend = useCallback(() => {
    const text = extractText().trim();
    if (!text) return;
    onSend?.({ type: 'text', value: text });
    clearEditor();
    editorRef.current?.focus();
  }, [extractText, onSend]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Paste: Bilder aus Zwischenablage als Image-Message; Text als reiner Text
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    let imageFound = false;
    if (items) {
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          imageFound = true;
          const file = item.getAsFile();
          if (file) readAsDataUrl(file).then(dataUrl => onSend?.({ type: 'image', value: dataUrl }));
          return;
        }
      }
    }
    if (!imageFound) {
      e.preventDefault();
      const text = e.clipboardData?.getData('text/plain') || '';
      if (text) insertTextWithEmojis(text);
    }
  };

  // Emoji als <em-emoji>-Element am Cursor einfügen (statt als Unicode im DOM,
  // sonst würde der Browser es als System-Font rendern = Windows-Emoji).
  const insertEmojiElement = (native) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    // Stelle sicher, dass der Cursor im Editor ist
    const sel = window.getSelection();
    if (!sel.rangeCount || !editor.contains(sel.anchorNode)) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const el = document.createElement('em-emoji');
    el.setAttribute('native', native);
    el.setAttribute('set', 'apple');
    el.setAttribute('size', '1.2em');
    el.style.verticalAlign = '-0.15em';
    el.setAttribute('data-emoji', 'true');
    const range = sel.getRangeAt(0);
    range.deleteContents();
    range.insertNode(el);
    range.setStartAfter(el);
    range.setEndAfter(el);
    sel.removeAllRanges();
    sel.addRange(range);
    updateEmptyState();
  };

  // Mischung aus Text und Emojis einfügen (für Paste).
  const insertTextWithEmojis = (text) => {
    const parts = [];
    let last = 0;
    for (const m of text.matchAll(EMOJI_REGEX)) {
      if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) });
      parts.push({ type: 'emoji', value: m[0] });
      last = m.index + m[0].length;
    }
    if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
    parts.forEach(p => {
      if (p.type === 'text') insertPlainText(p.value);
      else insertEmojiElement(p.value);
    });
  };

  const insertPlainText = (text) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const sel = window.getSelection();
    if (!sel.rangeCount || !editor.contains(sel.anchorNode)) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const node = document.createTextNode(text);
    range.insertNode(node);
    range.setStartAfter(node);
    range.setEndAfter(node);
    sel.removeAllRanges();
    sel.addRange(range);
    updateEmptyState();
  };

  // Nach jedem Input-Event: Text-Nodes nach frisch getippten Unicode-Emojis scannen
  // und durch <em-emoji> ersetzen, damit auch Tastatur-/Windows-Panel-Emojis Apple-Look bekommen.
  const handleInput = () => {
    replaceInlineEmojis();
    updateEmptyState();
  };

  const replaceInlineEmojis = () => {
    const editor = editorRef.current;
    if (!editor) return;
    // Sammle Text-Nodes, die Emojis enthalten
    const textNodes = [];
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (EMOJI_REGEX.test(node.textContent)) textNodes.push(node);
        EMOJI_REGEX.lastIndex = 0;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName?.toLowerCase();
        if (tag !== 'em-emoji') node.childNodes.forEach(walk);
      }
    };
    editor.childNodes.forEach(walk);
    if (textNodes.length === 0) return;

    // Cursor-Position merken (Offset relativ zum Editor-Textinhalt)
    const caretOffset = getCaretCharacterOffsetWithin(editor);

    textNodes.forEach(tn => {
      const str = tn.textContent;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (const m of str.matchAll(EMOJI_REGEX)) {
        if (m.index > last) frag.appendChild(document.createTextNode(str.slice(last, m.index)));
        const el = document.createElement('em-emoji');
        el.setAttribute('native', m[0]);
        el.setAttribute('set', 'apple');
        el.setAttribute('size', '1.2em');
        el.style.verticalAlign = '-0.15em';
        el.setAttribute('data-emoji', 'true');
        frag.appendChild(el);
        last = m.index + m[0].length;
      }
      if (last < str.length) frag.appendChild(document.createTextNode(str.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    });

    // Cursor wiederherstellen
    setCaretPosition(editor, caretOffset);
  };

  const updateEmptyState = () => {
    const text = extractText();
    setIsEmpty(text.trim().length === 0);
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      readAsDataUrl(file).then(dataUrl => onSend?.({ type: 'image', value: dataUrl }));
    });
    e.target.value = '';
  };

  const sendGif = (gif) => {
    onSend?.({ type: 'gif', value: gif.url });
    setPicker(null);
  };

  useEffect(() => {
    if (!picker) return;
    const onClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setPicker(null);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [picker]);

  const filteredGifs = gifQuery
    ? DEMO_GIFS.filter(g => g.tag.toLowerCase().includes(gifQuery.toLowerCase()))
    : DEMO_GIFS;

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      {/* Picker-Popover */}
      {picker && (
        <div style={{
          position: 'absolute', bottom: 'calc(100% + 8px)', left: 12, right: 12,
          background: palette.surface,
          border: `1px solid ${palette.border}`,
          borderRadius: 14,
          boxShadow: '0 14px 32px -10px rgba(15,23,42,0.25), 0 4px 10px -2px rgba(15,23,42,0.08)',
          overflow: 'hidden', zIndex: 30,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            borderBottom: `1px solid ${palette.borderSoft}`,
            padding: '0 4px',
          }}>
            <PickerTab label="Emojis" active={picker === 'emoji'} onClick={() => setPicker('emoji')} palette={palette} />
            <PickerTab label="GIFs" active={picker === 'gif'} onClick={() => setPicker('gif')} palette={palette} />
            <div style={{ flex: 1 }} />
            <button
              onClick={() => setPicker(null)}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                padding: 6, borderRadius: 6, color: palette.muted,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              }}
              aria-label="Schließen"
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          </div>

          {picker === 'emoji' && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Picker
                data={emojiData}
                set="apple"
                theme={palette.isDark ? 'dark' : 'light'}
                onEmojiSelect={(e) => insertEmojiElement(e.native)}
                previewPosition="none"
                skinTonePosition="search"
                locale="de"
                maxFrequentRows={1}
                perLine={8}
                emojiButtonSize={36}
                emojiSize={26}
                getSpritesheetURL={() => 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.0.1/img/apple/sheets-clean/64.png'}
              />
            </div>
          )}

          {picker === 'gif' && (
            <div style={{ padding: '10px 12px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 10px', marginBottom: 10,
                borderRadius: 10, background: palette.subtleBg,
                border: `1px solid ${palette.border}`,
              }}>
                <Search size={13} strokeWidth={2} color={palette.muted} />
                <input
                  placeholder="GIFs suchen…"
                  value={gifQuery}
                  onChange={(e) => setGifQuery(e.target.value)}
                  style={{
                    flex: 1, border: 'none', outline: 'none', background: 'transparent',
                    fontSize: 12.5, color: palette.text, fontFamily: 'inherit',
                  }}
                />
              </div>
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6,
                maxHeight: 260, overflowY: 'auto',
              }}>
                {filteredGifs.map(gif => (
                  <button
                    key={gif.id}
                    onClick={() => sendGif(gif)}
                    style={{
                      border: `1px solid ${palette.border}`, padding: 0,
                      borderRadius: 8, overflow: 'hidden', cursor: 'pointer',
                      background: palette.subtleBg, aspectRatio: '1',
                    }}
                    title={gif.tag}
                  >
                    <img src={gif.url} alt={gif.tag}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </button>
                ))}
                {filteredGifs.length === 0 && (
                  <div style={{
                    gridColumn: '1 / -1', textAlign: 'center',
                    fontSize: 12, color: palette.muted, padding: '24px 0',
                  }}>Keine Treffer</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Input-Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 14px',
        borderTop: `1px solid ${palette.borderSoft}`,
        background: palette.surface,
      }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          onClick={() => fileRef.current?.click()}
          style={iconBtnStyle(palette)}
          title="Bild anhängen"
          aria-label="Bild anhängen"
        >
          <Paperclip size={15} strokeWidth={2} />
        </button>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center',
          padding: '0 12px', minHeight: 36,
          borderRadius: 18, background: palette.subtleBg,
          border: `1px solid ${palette.border}`,
          position: 'relative',
        }}>
          {/* Placeholder (manuell, weil contenteditable keinen nativen placeholder hat) */}
          {isEmpty && (
            <span style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              color: palette.muted, fontSize: 13, pointerEvents: 'none',
              fontWeight: typo.bodyWeight,
            }}>Nachricht schreiben…</span>
          )}
          <div
            ref={editorRef}
            contentEditable
            role="textbox"
            aria-label="Nachricht schreiben"
            suppressContentEditableWarning
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            style={{
              flex: 1, minHeight: 36, padding: '8px 0', outline: 'none',
              fontSize: 13, color: palette.text, fontFamily: 'inherit',
              background: 'transparent', fontWeight: typo.bodyWeight,
              lineHeight: 1.4, wordBreak: 'break-word', maxHeight: 120, overflowY: 'auto',
            }}
          />
          <button
            onClick={() => setPicker(p => p === 'emoji' ? null : 'emoji')}
            style={{ ...iconBtnStyle(palette), color: picker === 'emoji' ? sendColor : palette.muted, marginRight: -4 }}
            title="Emoji einfügen"
            aria-label="Emoji einfügen"
          >
            <Smile size={14} strokeWidth={2} />
          </button>
          <button
            onClick={() => setPicker(p => p === 'gif' ? null : 'gif')}
            style={{
              padding: '3px 7px', borderRadius: 6, border: 'none',
              background: picker === 'gif' ? palette.border : 'transparent',
              color: picker === 'gif' ? sendColor : palette.muted,
              cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 10, fontWeight: 700, letterSpacing: '.05em',
              marginLeft: 2,
            }}
            title="GIF einfügen"
          >GIF</button>
        </div>
        <button
          onClick={handleSend}
          disabled={isEmpty}
          style={{
            width: 36, height: 36, borderRadius: '50%', border: 'none', flexShrink: 0,
            background: !isEmpty
              ? `linear-gradient(135deg, ${sendColor} 0%, ${shade(sendColor, -12)} 100%)`
              : palette.border,
            color: '#FFFFFF', opacity: !isEmpty ? 1 : 0.6,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            cursor: !isEmpty ? 'pointer' : 'not-allowed',
            boxShadow: !isEmpty ? `0 4px 12px -3px ${hexA(sendColor, 0.45)}` : 'none',
            transition: 'all 150ms ease',
          }}
          aria-label="Senden"
        >
          <Send size={13} strokeWidth={2.4} style={{ marginLeft: 1 }} />
        </button>
      </div>
    </div>
  );
}

function PickerTab({ label, active, onClick, palette }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 14px', border: 'none', cursor: 'pointer',
        background: 'transparent',
        color: active ? palette.text : palette.muted,
        fontSize: 12, fontWeight: active ? 600 : 500,
        fontFamily: 'inherit',
        borderBottom: `2px solid ${active ? palette.text : 'transparent'}`,
        marginBottom: -1,
        transition: 'color 120ms ease',
      }}
    >{label}</button>
  );
}

function iconBtnStyle(palette) {
  return {
    width: 28, height: 28, borderRadius: 8, border: 'none',
    background: 'transparent', color: palette.muted,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', fontFamily: 'inherit',
    transition: 'background 120ms ease, color 120ms ease',
    flexShrink: 0,
  };
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Berechnet Cursor-Offset relativ zum Text-Inhalt des Editors.
// Zählt <em-emoji>-Elemente als Länge 1 (wie ihr native-Zeichen).
function getCaretCharacterOffsetWithin(element) {
  const sel = window.getSelection();
  if (!sel.rangeCount) return 0;
  const range = sel.getRangeAt(0);
  const preRange = range.cloneRange();
  preRange.selectNodeContents(element);
  preRange.setEnd(range.endContainer, range.endOffset);
  // Wir zählen Text-Länge + Emoji-Elemente
  return measureLength(preRange.cloneContents());
}

function measureLength(fragment) {
  let len = 0;
  fragment.childNodes.forEach(n => {
    if (n.nodeType === Node.TEXT_NODE) len += n.textContent.length;
    else if (n.nodeType === Node.ELEMENT_NODE) {
      const tag = n.tagName?.toLowerCase();
      if (tag === 'em-emoji') len += (n.getAttribute('native') || '').length;
      else if (tag === 'br') len += 1;
      else len += measureLength(n);
    }
  });
  return len;
}

function setCaretPosition(element, offset) {
  const sel = window.getSelection();
  const range = document.createRange();
  let remaining = offset;
  let done = false;
  const walk = (node) => {
    if (done) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const len = node.textContent.length;
      if (remaining <= len) {
        range.setStart(node, remaining);
        range.setEnd(node, remaining);
        done = true;
        return;
      }
      remaining -= len;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName?.toLowerCase();
      if (tag === 'em-emoji') {
        const len = (node.getAttribute('native') || '').length;
        if (remaining <= len) {
          const parent = node.parentNode;
          const idx = [...parent.childNodes].indexOf(node) + 1;
          range.setStart(parent, idx);
          range.setEnd(parent, idx);
          done = true;
          return;
        }
        remaining -= len;
      } else if (tag === 'br') {
        if (remaining <= 1) {
          const parent = node.parentNode;
          const idx = [...parent.childNodes].indexOf(node) + 1;
          range.setStart(parent, idx);
          range.setEnd(parent, idx);
          done = true;
          return;
        }
        remaining -= 1;
      } else {
        node.childNodes.forEach(walk);
      }
    }
  };
  element.childNodes.forEach(walk);
  if (!done) {
    range.selectNodeContents(element);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}

function shade(hex, percent) {
  const h = (hex || '#645CFF').replace('#', '');
  const num = parseInt(h, 16);
  let r = (num >> 16) + Math.round((percent / 100) * 255);
  let g = ((num >> 8) & 0x00FF) + Math.round((percent / 100) * 255);
  let b = (num & 0x0000FF) + Math.round((percent / 100) * 255);
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hexA(hex, alpha) {
  const h = (hex || '#645CFF').replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
