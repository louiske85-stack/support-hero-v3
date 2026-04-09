import React, { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function ReplyFormatBtn({ icon: Icon, title }) {
  const [hov, setHov] = useState(false);

  const btn = (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hov ? '#F8FAFC' : 'transparent',
        border: 'none', cursor: 'pointer', borderRadius: 6,
        transition: 'background 100ms', flexShrink: 0,
      }}
    >
      <Icon size={15} color={hov ? '#64748B' : '#94A3B8'} strokeWidth={2} />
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