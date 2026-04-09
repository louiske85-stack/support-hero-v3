import React, { useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function ToolbarIconButton({
  icon: Icon,
  tooltip,
  color = '#94A3B8',
  hoverColor = '#334155',
  hoverBg = '#F1F5F9',
  size = 16,
  btnSize = 32,
  onClick,
  active,
  activeBg,
}) {
  const [hov, setHov] = useState(false);

  const isActive = active;
  const bg = isActive ? (activeBg || hoverBg) : hov ? hoverBg : 'transparent';
  const clr = isActive ? (color || hoverColor) : hov ? hoverColor : color;

  const button = (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: btnSize, height: btnSize, borderRadius: 8,
        border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: bg, color: clr,
        transition: 'background 100ms, color 100ms',
        flexShrink: 0, padding: 0,
      }}
    >
      <Icon size={size} strokeWidth={1.7} />
    </button>
  );

  if (!tooltip) return button;

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          {button}
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium shadow-lg">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}