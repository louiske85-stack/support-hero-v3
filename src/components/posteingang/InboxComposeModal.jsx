import React, { useEffect, useState, useRef } from 'react';
import {
  X, Send, Mail, MessageCircle, Paperclip, Hash, Bot,
} from 'lucide-react';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

/* ─────────────────────────────────────────────────────────────
   Neue Nachricht verfassen
   Konzept: vollwertiger E-Mail-Composer mit Absender-Auswahl,
   Cc/Bcc, Betreff, Body, Toolbar (Anhang / Vorlage / KI-Draft).
   ───────────────────────────────────────────────────────────── */

const DEMO_SENDERS = [
  { value: 'support@shop.de',   label: 'support@shop.de',   hint: 'Haupt-Kanal' },
  { value: 'retouren@shop.de',  label: 'retouren@shop.de',  hint: 'Retouren-Team' },
  { value: 'team@shop.de',      label: 'team@shop.de',      hint: 'Allgemein' },
];

const DEMO_TEMPLATES = [
  { id: 'followup',  title: 'Nachfrage nach Zustellung', body: 'Hallo {name},\n\nich wollte kurz nachhaken, ob dein Paket inzwischen bei dir angekommen ist. Falls noch Fragen offen sind, melde dich jederzeit.\n\nViele Grüße\nDein Support-Team' },
  { id: 'goodwill',  title: 'Goodwill-Gutschein',         body: 'Hallo {name},\n\nals kleines Dankeschön für deine Geduld haben wir dir einen Gutschein in Höhe von 10€ gutgeschrieben. Dieser wird automatisch beim nächsten Einkauf angewandt.\n\nViele Grüße\nDein Support-Team' },
  { id: 'apology',   title: 'Entschuldigung bei Fehler',  body: 'Hallo {name},\n\nes tut uns sehr leid, dass es zu diesem Fehler gekommen ist. Wir haben die Ursache identifiziert und kümmern uns umgehend um die Lösung.\n\nViele Grüße\nDein Support-Team' },
];

export default function InboxComposeModal({ onClose, onSend }) {
  const [channel, setChannel] = useState('email');
  const [sender, setSender] = useState(DEMO_SENDERS[0].value);
  const [recipient, setRecipient] = useState('');
  const [ccEnabled, setCcEnabled] = useState(false);
  const [bccEnabled, setBccEnabled] = useState(false);
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const canSend = recipient.trim() && body.trim();

  const handleSend = () => {
    if (!canSend) return;
    onSend({
      channel,
      sender,
      recipient: recipient.trim(),
      cc: ccEnabled ? cc.trim() : '',
      bcc: bccEnabled ? bcc.trim() : '',
      subject: subject.trim() || '(Kein Betreff)',
      body: body.trim(),
      attachments: attachments.map(a => a.name),
    });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); handleSend(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
     
  }, [canSend, channel, sender, recipient, cc, bcc, subject, body, attachments]);

  const applyTemplate = (tpl) => {
    const name = (recipient.split('@')[0] || 'zusammen').replace(/[._-]/g, ' ');
    setBody(tpl.body.replace(/\{name\}/g, name));
    if (!subject.trim()) setSubject(tpl.title);
    setTemplateMenuOpen(false);
  };

  const handleAIDraft = () => {
    setAiPending(true);
    setTimeout(() => {
      const name = (recipient.split('@')[0] || 'zusammen').replace(/[._-]/g, ' ');
      setBody(`Hallo ${name},\n\ndanke, dass du dich meldest. Wir kümmern uns um dein Anliegen und geben dir Bescheid, sobald wir einen Status haben.\n\nFalls dir zwischenzeitlich noch Informationen einfallen, melde dich jederzeit.\n\nViele Grüße\nDein Support-Team`);
      setAiPending(false);
    }, 700);
  };

  const handleAttachClick = () => fileInputRef.current?.click();
  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setAttachments(prev => [...prev, ...files.map(f => ({ name: f.name, size: f.size }))]);
    e.target.value = '';
  };
  const removeAttachment = (idx) => setAttachments(prev => prev.filter((_, i) => i !== idx));

  const Label = ({ children, width = 72 }) => (
    <label style={{
      fontSize: 11, fontWeight: 500, color: '#94A3B8',
      letterSpacing: '-0.005em',
      width, flexShrink: 0, paddingTop: 8,
    }}>
      {children}
    </label>
  );

  const fieldInline = {
    flex: 1, padding: '8px 10px',
    border: 'none', borderBottom: '1px solid #F1F5F9',
    outline: 'none', background: 'transparent',
    fontSize: 13.5, color: '#1E293B', fontFamily: 'inherit',
    transition: 'border-color 120ms',
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)', zIndex: 80 }}
      />
      <div role="dialog" style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(640px, 92vw)', maxHeight: '90vh',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0', borderRadius: 12,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 20px 48px rgba(15,23,42,0.14)',
        zIndex: 81,
        display: 'flex', flexDirection: 'column',
        fontFamily: 'inherit',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 18px', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
        }}>
          <div>
            <div style={{
              fontSize: 15, fontWeight: 600, color: '#0F172A',
              letterSpacing: '-0.005em',
            }}>
              Neue Nachricht
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Schreib einem Kunden direkt — das Ticket wird automatisch angelegt.
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', borderRadius: 6, cursor: 'pointer', color: '#94A3B8',
              transition: 'background 120ms',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Kanal-Toggle */}
        <div style={{
          display: 'flex', gap: 6,
          padding: '12px 18px 0',
        }}>
          {[
            { key: 'email',    label: 'E-Mail',    Icon: Mail },
            { key: 'livechat', label: 'Live-Chat', Icon: MessageCircle },
          ].map(({ key, label, Icon }) => {
            const active = channel === key;
            return (
              <button
                key={key}
                onClick={() => setChannel(key)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 7,
                  fontSize: 12, fontWeight: active ? 600 : 500,
                  background: active ? '#EEF2FF' : '#F8FAFC',
                  color: active ? '#4338CA' : '#64748B',
                  border: `1px solid ${active ? 'rgba(99,102,241,0.25)' : '#E2E8F0'}`,
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'background 120ms, border-color 120ms',
                }}
              >
                <Icon size={13} strokeWidth={1.8} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Recipient-Block: VON / AN / CC / BCC / Betreff */}
        <div style={{ padding: '12px 18px 0', display: 'flex', flexDirection: 'column' }}>
          {/* VON (nur E-Mail) */}
          {channel === 'email' && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Label>Von</Label>
              <div style={{ flex: 1, padding: '4px 0', borderBottom: '1px solid #F1F5F9' }}>
                <Select value={sender} onValueChange={setSender}>
                  <SelectTrigger
                    className="h-8 text-[13px] border-none shadow-none px-0 hover:bg-transparent"
                    style={{ background: 'transparent' }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEMO_SENDERS.map(s => (
                      <SelectItem key={s.value} value={s.value} className="text-[13px]">
                        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
                          <span>{s.label}</span>
                          <span style={{ fontSize: 11, color: '#94A3B8' }}>{s.hint}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* AN */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <Label>An</Label>
            <input
              autoFocus
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
              placeholder={channel === 'email' ? 'kunde@email.de' : 'Kundenname oder ID'}
              style={fieldInline}
            />
            {channel === 'email' && !ccEnabled && !bccEnabled && (
              <div style={{ display: 'flex', gap: 6, paddingTop: 10, flexShrink: 0 }}>
                <MiniLink onClick={() => setCcEnabled(true)}>Cc</MiniLink>
                <MiniLink onClick={() => setBccEnabled(true)}>Bcc</MiniLink>
              </div>
            )}
          </div>

          {/* CC */}
          {channel === 'email' && ccEnabled && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Label>Cc</Label>
              <input
                value={cc}
                onChange={e => setCc(e.target.value)}
                placeholder="weitere@empfänger.de"
                style={fieldInline}
              />
              <button
                onClick={() => { setCcEnabled(false); setCc(''); }}
                style={miniX}
                title="Cc entfernen"
              >
                <X size={12} strokeWidth={1.8} />
              </button>
            </div>
          )}

          {/* BCC */}
          {channel === 'email' && bccEnabled && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Label>Bcc</Label>
              <input
                value={bcc}
                onChange={e => setBcc(e.target.value)}
                placeholder="blind@empfänger.de"
                style={fieldInline}
              />
              <button
                onClick={() => { setBccEnabled(false); setBcc(''); }}
                style={miniX}
                title="Bcc entfernen"
              >
                <X size={12} strokeWidth={1.8} />
              </button>
            </div>
          )}

          {/* Betreff */}
          {channel === 'email' && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Label>Betreff</Label>
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="Worum geht es?"
                style={fieldInline}
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '12px 18px 0', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Nachricht schreiben …"
            rows={8}
            style={{
              flex: 1, minHeight: 160,
              width: '100%', padding: '12px 2px',
              border: 'none', outline: 'none',
              background: 'transparent',
              fontSize: 13.5, color: '#1E293B', lineHeight: 1.65,
              fontFamily: 'inherit', resize: 'none',
              boxSizing: 'border-box',
              opacity: aiPending ? 0.5 : 1,
              transition: 'opacity 120ms',
            }}
            disabled={aiPending}
          />
        </div>

        {/* Attachments preview */}
        {attachments.length > 0 && (
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 6,
            padding: '0 18px 8px',
          }}>
            {attachments.map((a, i) => (
              <span key={i} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '4px 8px 4px 10px',
                background: '#F8FAFC', border: '1px solid #E2E8F0',
                borderRadius: 6, fontSize: 12, color: '#334155',
              }}>
                <Paperclip size={11} color="#94A3B8" strokeWidth={1.8} />
                {a.name}
                <button
                  onClick={() => removeAttachment(i)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: 0, display: 'flex', color: '#94A3B8',
                  }}
                >
                  <X size={11} strokeWidth={2} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Tool-Leiste */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '8px 12px', borderTop: '1px solid #F1F5F9',
        }}>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={handleFiles}
          />
          <ToolbarBtn icon={Paperclip} label="Anhang" onClick={handleAttachClick} />

          <div style={{ position: 'relative' }}>
            <ToolbarBtn
              icon={Hash}
              label="Vorlage"
              onClick={() => setTemplateMenuOpen(v => !v)}
              active={templateMenuOpen}
            />
            {templateMenuOpen && (
              <TemplateMenu
                templates={DEMO_TEMPLATES}
                onPick={applyTemplate}
                onClose={() => setTemplateMenuOpen(false)}
              />
            )}
          </div>

          <ToolbarBtn
            icon={Bot}
            label={aiPending ? 'Generiere …' : 'KI-Entwurf'}
            onClick={handleAIDraft}
            disabled={aiPending}
          />
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          padding: '12px 18px', borderTop: '1px solid #F1F5F9',
        }}>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>
            ⌘ + ↵ senden · Esc schließen
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={onClose}
              style={{
                height: 34, padding: '0 14px', borderRadius: 8,
                fontSize: 13, fontWeight: 500, color: '#64748B',
                background: '#FFFFFF', border: '1px solid #E2E8F0',
                cursor: 'pointer', fontFamily: 'inherit',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
              onMouseLeave={e => (e.currentTarget.style.background = '#FFFFFF')}
            >
              Abbrechen
            </button>
            <button
              onClick={handleSend}
              disabled={!canSend}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                height: 34, padding: '0 16px', borderRadius: 8,
                fontSize: 13, fontWeight: 600, color: '#FFFFFF',
                background: canSend ? '#6366F1' : '#CBD5E1',
                border: 'none', cursor: canSend ? 'pointer' : 'default',
                fontFamily: 'inherit',
                boxShadow: canSend ? '0 1px 2px rgba(99,102,241,0.25)' : 'none',
                transition: 'background 120ms',
              }}
              onMouseEnter={e => { if (canSend) e.currentTarget.style.background = '#4F46E5'; }}
              onMouseLeave={e => { if (canSend) e.currentTarget.style.background = '#6366F1'; }}
            >
              <Send size={13} strokeWidth={2} />
              Senden
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function MiniLink({ onClick, children }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'transparent', border: 'none',
        padding: '0 2px',
        fontSize: 11, fontWeight: 500,
        color: hov ? '#4F46E5' : '#94A3B8',
        cursor: 'pointer', fontFamily: 'inherit',
        transition: 'color 120ms',
      }}
    >
      {children}
    </button>
  );
}

const miniX = {
  width: 22, height: 22, marginTop: 7,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'transparent', border: 'none', cursor: 'pointer',
  borderRadius: 5, color: '#CBD5E1', padding: 0, flexShrink: 0,
};

function ToolbarBtn({ icon: Icon, label, onClick, active, disabled }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        height: 28, padding: '0 8px',
        borderRadius: 6,
        background: active || hov ? '#F1F5F9' : 'transparent',
        border: 'none',
        fontSize: 12, fontWeight: 500,
        color: active ? '#4338CA' : '#64748B',
        cursor: disabled ? 'default' : 'pointer',
        fontFamily: 'inherit',
        opacity: disabled ? 0.6 : 1,
        transition: 'background 120ms, color 120ms',
      }}
    >
      <Icon size={13} strokeWidth={1.8} color={active ? '#6366F1' : '#94A3B8'} />
      {label}
    </button>
  );
}

function TemplateMenu({ templates, onPick, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  return (
    <div ref={ref} style={{
      position: 'absolute', bottom: '100%', left: 0, marginBottom: 6,
      background: '#FFFFFF', border: '1px solid #E2E8F0',
      borderRadius: 10, padding: 4, minWidth: 260, zIndex: 90,
      boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
      fontFamily: 'inherit',
    }}>
      <div style={{
        padding: '6px 10px',
        fontSize: 11, fontWeight: 500, color: '#94A3B8',
        letterSpacing: '-0.005em',
      }}>
        Vorlage einfügen
      </div>
      {templates.map(t => (
        <button
          key={t.id}
          onClick={() => onPick(t)}
          style={{
            display: 'block', width: '100%',
            padding: '8px 10px', border: 'none',
            background: 'transparent', textAlign: 'left', cursor: 'pointer',
            borderRadius: 6,
            fontSize: 13, color: '#1E293B', fontFamily: 'inherit',
            transition: 'background 120ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          {t.title}
        </button>
      ))}
    </div>
  );
}
