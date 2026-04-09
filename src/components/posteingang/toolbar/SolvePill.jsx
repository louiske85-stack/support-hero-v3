import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function SolvePill() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="inline-flex items-center gap-1.5 rounded-full bg-green-50 text-green-600 font-semibold text-xs px-3.5 py-1.5 hover:bg-green-600 hover:text-white transition-colors"
            style={{ border: 'none', cursor: 'pointer' }}
          >
            <CheckCircle2 size={14} strokeWidth={2} />
            Lösen
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-900 text-white text-xs font-medium rounded-md px-2.5 py-1.5 shadow-lg">
          <p>Ticket als gelöst markieren</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}