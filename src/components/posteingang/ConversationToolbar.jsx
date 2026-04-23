import React, { useState, useRef, useEffect } from 'react';
import {
  Mail, MessageCircle, Wand2, UserPlus, Moon,
  AlertTriangle, Ban, CheckCircle,
  ChevronLeft, ChevronRight, Check,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AISummaryDropdown from './toolbar/AISummaryDropdown';
import OverflowMenu from './toolbar/OverflowMenu';
import SnoozeMenuBody from './SnoozeMenuBody';

import { DEMO_AGENTS } from './teamMembers';


function IconBtn({ icon: Icon, tooltip, color = '#94A3B8', hoverColor = '#334155', hoverBg = '#F1F5F9', size = 15, onClick, active, activeBg, anchorRef }) {
  const [hov, setHov] = useState(false);
  const bg = active ? (activeBg || hoverBg) : hov ? hoverBg : 'transparent';
  const clr = active ? (color || hoverColor) : hov ? hoverColor : color;

  const btn = (
    <button
      ref={anchorRef}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0"
      style={{ background: bg, color: clr, transition: 'background 100ms, color 100ms' }}
    >
      <Icon size={size} strokeWidth={1.7} />
    </button>
  );

  if (!tooltip) return btn;

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>{btn}</TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function Sep() {
  return <div className="w-px h-5 bg-slate-200 mx-1.5 flex-shrink-0" />;
}

/* ── Zuweisen-Popover ─────────────────────────────────────── */
function AssignPopover({ currentAssignee, onAssign, onClose, anchorRef }) {
  const ref = useRef(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, anchorRef]);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? DEMO_AGENTS.filter(a => a.name.toLowerCase().includes(q))
    : DEMO_AGENTS;

  return (
    <div ref={ref} style={{
      position: 'absolute', top: '100%', right: 0, marginTop: 6,
      background: '#FFFFFF',
      border: '1px solid rgba(226,232,240,0.9)',
      borderRadius: 10,
      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
      width: 320, padding: 4, zIndex: 60,
      fontFamily: 'inherit',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 8px 8px',
      }}>
        <span style={{
          fontSize: 11, fontWeight: 500, color: '#94A3B8',
          letterSpacing: '-0.005em', flexShrink: 0,
        }}>
          Zuweisen an
        </span>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Mitarbeiter suchen …"
          style={{
            flex: 1, padding: '5px 9px',
            background: '#F8FAFC',
            border: '1px solid #F1F5F9',
            borderRadius: 6,
            fontSize: 12, color: '#1E293B',
            fontFamily: 'inherit', outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {filtered.length === 0 && (
          <div style={{ padding: '10px', fontSize: 12, color: '#94A3B8', textAlign: 'center' }}>
            Keine Mitarbeiter gefunden
          </div>
        )}
        {filtered.map(a => {
          const isActive = currentAssignee?.id === a.id;
          return (
            <AgentRow
              key={a.id}
              agent={a}
              isActive={isActive}
              onClick={() => { onAssign(a); onClose(); }}
            />
          );
        })}
      </div>

      {currentAssignee && (
        <>
          <div style={{ height: 1, background: '#F1F5F9', margin: '4px 4px' }} />
          <button
            onClick={() => { onAssign(null); onClose(); }}
            style={{
              width: '100%', padding: '7px 10px',
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 500, color: '#64748B', textAlign: 'left',
              borderRadius: 6, fontFamily: 'inherit', letterSpacing: '-0.003em',
              transition: 'color 100ms, background 100ms',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#FEF2F2';
              e.currentTarget.style.color = '#DC2626';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#64748B';
            }}
          >
            Zuweisung entfernen
          </button>
        </>
      )}
    </div>
  );
}

function AgentRow({ agent, isActive, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '6px 10px',
        background: isActive || hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer',
        textAlign: 'left', borderRadius: 6,
        fontFamily: 'inherit',
        transition: 'background 100ms',
      }}
    >
      <span style={{
        width: 24, height: 24, borderRadius: '50%',
        background: '#F1F5F9', color: '#64748B',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10.5, fontWeight: 600, flexShrink: 0,
        letterSpacing: '-0.01em',
      }}>{agent.initials}</span>
      <span style={{
        flex: 1, minWidth: 0,
        display: 'inline-flex', alignItems: 'baseline', gap: 6,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        <span style={{
          fontSize: 13, fontWeight: 500, color: '#1E293B',
          letterSpacing: '-0.005em',
        }}>
          {agent.name}
        </span>
        <span style={{ fontSize: 11, color: '#CBD5E1' }}>·</span>
        <span style={{ fontSize: 11.5, color: '#94A3B8' }}>
          {agent.role}
        </span>
      </span>
      {isActive && <Check size={13} color="#6366F1" strokeWidth={2.4} style={{ flexShrink: 0 }} />}
    </button>
  );
}

/* ── Snooze-Popover (teilt SnoozeMenuBody mit TicketCard) ─── */
function SnoozePopover({ onSnooze, onUnsnooze, currentSnoozedUntil, onClose, anchorRef }) {
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) {
        onClose();
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', h);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, anchorRef]);

  return (
    <div ref={ref} style={{
      position: 'absolute', top: '100%', right: 0, marginTop: 6,
      background: '#FFFFFF',
      border: '1px solid rgba(226,232,240,0.9)',
      borderRadius: 10,
      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
      zIndex: 60, fontFamily: 'inherit',
    }}>
      <SnoozeMenuBody
        onSnooze={onSnooze}
        onUnsnooze={onUnsnooze}
        currentSnoozedUntil={currentSnoozedUntil}
        onClose={onClose}
      />
    </div>
  );
}

function AssignIconBtn({ tooltip, onClick, active, hasAssignee, assigneeInitials, anchorRef }) {
  const [hov, setHov] = useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            ref={anchorRef}
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0"
            style={{ background: active ? '#F1F5F9' : (hov ? '#F1F5F9' : 'transparent'), transition: 'background 100ms' }}
          >
            {hasAssignee ? (
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: 'transparent', color: '#64748B',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9.5, fontWeight: 600, letterSpacing: '-0.01em',
              }}>{assigneeInitials}</div>
            ) : (
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                border: '1.5px dashed #CBD5E1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: hov ? '#F1F5F9' : 'transparent',
                transition: 'background 100ms',
              }}>
                <UserPlus size={11} color="#94A3B8" strokeWidth={1.8} />
              </div>
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function SnoozeIconBtn({ tooltip, onClick, active, anchorRef }) {
  const [hov, setHov] = useState(false);
  // Fix V10: Icon ist default grau, wird orange nur bei Hover/Active — konsistent
  // zu den anderen Toolbar-Icons.
  const bg = active || hov ? '#FFF7ED' : 'transparent';
  const clr = active || hov ? '#F97316' : '#94A3B8';

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            ref={anchorRef}
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            aria-label={tooltip}
            aria-haspopup="menu"
            aria-expanded={!!active}
            className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0"
            style={{ background: bg, transition: 'background 100ms' }}
          >
            <Moon size={15} strokeWidth={1.7} color={clr} />
            <span style={{ fontSize: 8, fontWeight: 600, color: clr, lineHeight: 1, marginTop: -6, marginLeft: -1 }}>z</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default function ConversationToolbar({
  conversation, onPrev, onNext, currentIndex, totalCount,
  onAssign, onSnooze, onUnsnooze, onEscalate, onMarkSpam, onResolve,
}) {
  const [showSummary, setShowSummary] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [showSnooze, setShowSnooze] = useState(false);
  const summaryBtnRef = useRef(null);
  const assignBtnRef = useRef(null);
  const snoozeBtnRef = useRef(null);
  const posText = `${(currentIndex ?? 0) + 1}/${totalCount ?? 0}`;
  const isEmail = conversation.channel === 'email';
  const assignee = conversation.assignee;

  return (
    <div style={{ overflow: 'visible' }}>
      <div
        className="flex items-center justify-between h-[52px] px-3 pl-4 bg-white border-b border-slate-200"
        style={{ overflow: 'visible', flexShrink: 0, borderBottom: showSummary ? 'none' : undefined }}
      >
        {/* Left: name + channel */}
        <div className="flex items-center gap-2 min-w-0 flex-shrink">
          <span className="font-semibold text-sm text-slate-900 truncate" style={{ maxWidth: 160 }}>
            {conversation.customerName}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-full px-2 py-0.5 flex-shrink-0 whitespace-nowrap">
            {isEmail ? <Mail size={10} strokeWidth={1.7} /> : <MessageCircle size={10} strokeWidth={1.7} />}
            {isEmail ? 'E-Mail' : 'Chat'}
          </span>
          {(conversation.priority === 'high' || conversation.escalated) && (
            <span className="inline-flex items-center gap-1 flex-shrink-0 whitespace-nowrap"
              title={conversation.escalated && conversation.priority === 'high' ? 'Eskaliert · Priorität Hoch' : (conversation.escalated ? 'Eskaliert' : 'Priorität Hoch')}
              style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 4, letterSpacing: '0.04em', textTransform: 'uppercase', background: '#FEF3C7', color: '#92400E' }}>
              {conversation.escalated && conversation.priority === 'high' ? 'Eskaliert · Hoch' : (conversation.escalated ? 'Eskaliert' : 'Hoch')}
            </span>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center flex-shrink-0" style={{ overflow: 'visible' }}>
          <div className="flex items-center gap-0.5">
            <span ref={summaryBtnRef}>
              <IconBtn
                icon={Wand2} tooltip="KI-Zusammenfassung"
                color="#94A3B8" hoverColor="#334155" hoverBg="#F1F5F9"
                active={showSummary} activeBg="#F1F5F9"
                onClick={() => setShowSummary(v => !v)}
              />
            </span>
            <div style={{ position: 'relative' }}>
              <AssignIconBtn
                tooltip={assignee ? `Zugewiesen: ${assignee.name}` : 'Zuweisen'}
                onClick={() => setShowAssign(v => !v)}
                active={showAssign}
                hasAssignee={!!assignee}
                assigneeInitials={assignee?.initials}
                anchorRef={assignBtnRef}
              />
              {showAssign && (
                <AssignPopover
                  currentAssignee={assignee}
                  onAssign={onAssign}
                  onClose={() => setShowAssign(false)}
                  anchorRef={assignBtnRef}
                />
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <SnoozeIconBtn
                tooltip={conversation.snoozedUntil && conversation.snoozedUntil > Date.now()
                  ? 'Gesnoozed — klicken um aufzuwecken oder anders zu planen'
                  : 'Snooze'}
                onClick={() => setShowSnooze(v => !v)}
                active={showSnooze || (conversation.snoozedUntil && conversation.snoozedUntil > Date.now())}
                anchorRef={snoozeBtnRef}
              />
              {showSnooze && (
                <SnoozePopover
                  onSnooze={onSnooze}
                  onUnsnooze={onUnsnooze}
                  currentSnoozedUntil={conversation.snoozedUntil}
                  onClose={() => setShowSnooze(false)}
                  anchorRef={snoozeBtnRef}
                />
              )}
            </div>
            <IconBtn
              icon={AlertTriangle}
              tooltip={conversation.escalated ? 'Eskalation zurückziehen' : 'Eskalieren'}
              color={conversation.escalated ? '#F59E0B' : '#94A3B8'}
              hoverColor="#F59E0B" hoverBg="#FFFBEB"
              active={conversation.escalated}
              onClick={onEscalate}
            />
            <IconBtn
              icon={Ban} tooltip="Als Spam markieren"
              color="#94A3B8" hoverColor="#EF4444" hoverBg="#FEF2F2"
              onClick={onMarkSpam}
            />
          </div>

          <Sep />

          <IconBtn
            icon={CheckCircle} tooltip="Als gelöst markieren"
            color="#94A3B8" hoverColor="#16A34A" hoverBg="#F0FDF4"
            onClick={onResolve}
          />

          <Sep />

          <OverflowMenu conversation={conversation} />

          <Sep />

          <div className="flex items-center gap-0.5">
            <IconBtn icon={ChevronLeft} tooltip="Vorheriges Ticket" onClick={onPrev} color="#CBD5E1" hoverColor="#64748B" hoverBg="transparent" size={16} />
            <span className="text-xs text-slate-400 font-medium min-w-[32px] text-center tabular-nums select-none">
              {posText}
            </span>
            <IconBtn icon={ChevronRight} tooltip="Nächstes Ticket" onClick={onNext} color="#CBD5E1" hoverColor="#64748B" hoverBg="transparent" size={16} />
          </div>
        </div>
      </div>

      {showSummary && (
        <AISummaryDropdown
          conversation={conversation}
          anchorRef={summaryBtnRef}
          onClose={() => setShowSummary(false)}
        />
      )}
    </div>
  );
}
