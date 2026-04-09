import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoreHorizontal, GitMerge, Copy, Globe } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const ITEMS = [
  { icon: GitMerge, label: 'Zusammenführen' },
  { icon: Copy, label: 'Ticket kopieren' },
  { icon: Globe, label: 'Übersetzen' },
];

export default function OverflowMenu() {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.right - 200 });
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
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  return (
    <>
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              ref={btnRef}
              onClick={toggle}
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
          className="bg-white rounded-lg border border-slate-200 shadow-lg p-1"
          style={{ position: 'fixed', zIndex: 9999, top: pos.top, left: pos.left, minWidth: 200 }}
        >
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer border-0 bg-transparent transition-colors"
              >
                <Icon size={15} strokeWidth={1.7} />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}