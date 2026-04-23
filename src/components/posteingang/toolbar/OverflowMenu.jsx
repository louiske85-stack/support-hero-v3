import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoreHorizontal, Link as LinkIcon, Printer, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { copyConversationToClipboard, printConversation } from '../conversationExport';

export default function OverflowMenu({ conversation }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.right - 240 });
  }, []);

  const toggle = () => {
    if (!open) updatePos();
    setOpen(v => !v);
  };

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && btnRef.current && !btnRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onScroll = () => { if (open) setOpen(false); };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  const copyTicketLink = async () => {
    const n = conversation?.ticketNr || conversation?.id;
    const link = `${window.location.origin}/Posteingang?ticket=${n}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Ticket-Link kopiert');
    } catch { toast.error('Kopieren fehlgeschlagen'); }
    setOpen(false);
  };

  const copyConversationText = async () => {
    if (!conversation) { setOpen(false); return; }
    const ok = await copyConversationToClipboard(conversation);
    if (ok) {
      const n = conversation.messages?.length || 0;
      toast.success(`Konversation kopiert · ${n} Nachricht${n === 1 ? '' : 'en'}`);
    } else {
      toast.error('Kopieren fehlgeschlagen — Clipboard nicht verfügbar');
    }
    setOpen(false);
  };

  const printTicket = () => {
    if (!conversation) { setOpen(false); return; }
    printConversation(conversation);
    setOpen(false);
  };

  const items = [
    { icon: FileText, label: 'Als Text kopieren',   onClick: copyConversationText },
    { icon: LinkIcon, label: 'Ticket-Link kopieren', onClick: copyTicketLink },
    { icon: Printer,  label: 'Drucken / PDF',        onClick: printTicket },
  ];

  return (
    <>
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              ref={btnRef}
              onClick={toggle}
              aria-label="Weitere Aktionen"
              aria-haspopup="menu"
              aria-expanded={open}
              className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0 hover:bg-slate-100"
              style={{ background: open ? '#F1F5F9' : 'transparent', transition: 'background 100ms' }}
            >
              <MoreHorizontal size={15} strokeWidth={1.7} className={open ? 'text-slate-700' : 'text-slate-400'} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
            <p>Weitere Aktionen</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: 'fixed', zIndex: 9999, top: pos.top, left: pos.left,
            width: 240,
            background: '#FFFFFF',
            border: '1px solid rgba(226,232,240,0.9)',
            borderRadius: 10,
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.12)',
            padding: 4,
            fontFamily: 'inherit',
          }}
        >
          {/* Header-Label — analog zu „Zuweisen an" im AssignPopover */}
          <div style={{
            padding: '6px 8px 4px',
            fontSize: 11, fontWeight: 500, color: '#94A3B8',
            letterSpacing: '-0.005em',
          }}>
            Aktion wählen
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {items.map((item) => (
              <ActionRow
                key={item.label}
                icon={item.icon}
                label={item.label}
                onClick={item.onClick}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// Single-Line Row im gleichen Stil wie AgentRow im AssignPopover:
// Icon (24×24 Kreis, grauer Tint) + Label, kein Hint-Text.
function ActionRow({ icon: Icon, label, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      role="menuitem"
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '6px 10px',
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        textAlign: 'left', borderRadius: 6,
        fontFamily: 'inherit',
        transition: 'background 100ms',
      }}
    >
      <span aria-hidden="true" style={{
        width: 24, height: 24, borderRadius: '50%',
        background: '#F1F5F9', color: '#64748B',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={12} strokeWidth={1.8} />
      </span>
      <span style={{
        flex: 1, minWidth: 0,
        fontSize: 13, fontWeight: 500, color: '#1E293B',
        letterSpacing: '-0.005em',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {label}
      </span>
    </button>
  );
}
