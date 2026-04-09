import React, { useState, useRef } from 'react';
import {
  Mail, MessageCircle, Wand2, UserPlus, Moon,
  AlertTriangle, Ban, CheckCircle,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AISummaryDropdown from './toolbar/AISummaryDropdown';
import OverflowMenu from './toolbar/OverflowMenu';

function IconBtn({ icon: Icon, tooltip, color = '#94A3B8', hoverColor = '#334155', hoverBg = '#F1F5F9', size = 15, onClick, active, activeBg }) {
  const [hov, setHov] = useState(false);
  const bg = active ? (activeBg || hoverBg) : hov ? hoverBg : 'transparent';
  const clr = active ? (color || hoverColor) : hov ? hoverColor : color;

  const btn = (
    <button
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

function AssignIconBtn({ tooltip }) {
  const [hov, setHov] = useState(false);
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0"
            style={{ background: hov ? '#F1F5F9' : 'transparent', transition: 'background 100ms' }}
          >
            <div style={{
              width: 20, height: 20, borderRadius: '50%',
              border: '1.5px dashed #CBD5E1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: hov ? '#F1F5F9' : 'transparent',
              transition: 'background 100ms',
            }}>
              <UserPlus size={11} color="#94A3B8" strokeWidth={1.8} />
            </div>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function SnoozeIconBtn({ tooltip }) {
  const [hov, setHov] = useState(false);
  const bg = hov ? '#FFF7ED' : 'transparent';
  const clr = hov ? '#F97316' : '#F97316';

  const btn = (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="w-8 h-8 flex items-center justify-center rounded-lg border-0 cursor-pointer flex-shrink-0 p-0"
      style={{ background: bg, transition: 'background 100ms' }}
    >
      <Moon size={15} strokeWidth={1.7} color={clr} />
      <span style={{ fontSize: 8, fontWeight: 700, color: clr, lineHeight: 1, marginTop: -6, marginLeft: -1 }}>z</span>
    </button>
  );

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

export default function ConversationToolbar({ conversation, onPrev, onNext, currentIndex, totalCount }) {
  const [showSummary, setShowSummary] = useState(false);
  const summaryBtnRef = useRef(null);
  const posText = `${(currentIndex ?? 0) + 1}/${totalCount ?? 0}`;
  const isEmail = conversation.channel === 'email';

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
        </div>

        {/* Right: actions — never wraps */}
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
            <AssignIconBtn tooltip="Zuweisen" />
            <SnoozeIconBtn tooltip="Snooze" />
            <IconBtn icon={AlertTriangle} tooltip="Eskalieren" color="#F59E0B" hoverColor="#F59E0B" hoverBg="#FFFBEB" />
            <IconBtn icon={Ban} tooltip="Als Spam markieren" color="#EF4444" hoverColor="#EF4444" hoverBg="#FEF2F2" />
          </div>

          <Sep />

          <IconBtn
            icon={CheckCircle} tooltip="Als gelöst markieren"
            color="#16A34A" hoverColor="#16A34A" hoverBg="#F0FDF4"
          />

          <Sep />

          <OverflowMenu />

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