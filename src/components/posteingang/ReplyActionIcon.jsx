import React, { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function ReplyActionIcon({ icon: Icon, title, size = 28, iconSize = 16, outline, accentColor, onClick, active = false }) {
  const [hov, setHov] = useState(false);
  const hoverColor = accentColor ? accentColor : '#64748B';

  const btn = (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: size, height: size,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? '#EEF2FF' : (hov ? (accentColor ? accentColor + '0A' : '#F8FAFC') : 'transparent'),
        border: outline ? '1px solid ' + (accentColor ? (hov ? accentColor + '40' : accentColor + '30') : (hov ? '#CBD5E1' : '#E2E8F0')) : 'none',
        cursor: 'pointer', borderRadius: outline ? 8 : 6,
        transition: 'background 120ms, border-color 120ms', flexShrink: 0,
      }}
    >
      <Icon size={iconSize} color={active ? '#6366F1' : (hov ? hoverColor : (accentColor || '#94A3B8'))} strokeWidth={1.8} />
    </button>
  );

  if (!title) return btn;

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>{btn}</TooltipTrigger>
        <TooltipContent side="top" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2 py-1 shadow-lg">
          <p>{title}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}