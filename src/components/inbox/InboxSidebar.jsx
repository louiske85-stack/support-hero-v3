import React from "react";
import { Search, Plus, Inbox, User, Users, ChevronDown, Circle, Tag } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// UI-only, static counts/colors to match the reference screenshot
const CountBadge = ({ value }) => (
  value !== undefined ? (
    <span className="ml-auto inline-flex min-w-[20px] h-4 px-1 items-center justify-center rounded-md bg-slate-100 text-[11px] font-medium text-slate-600">
      {value}
    </span>
  ) : null
);

const Dot = ({ className }) => (
  <span className={`inline-block h-2 w-2 rounded-full ${className || "bg-slate-400"}`} />
);

const Row = ({ icon, label, count, selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-1.5 h-7 px-2 rounded-md text-[11px] transition-colors ${
      selected ? "bg-slate-100 text-slate-900" : "text-slate-700 hover:bg-slate-100/60"
    }`}
  >
    {icon}
    <span className="truncate">{label}</span>
    <CountBadge value={count} />
  </button>
);

export default function InboxSidebar({ activeFilter, onFilterChange, counts = {} }) {
  return (
    <aside className="w-[260px] min-w-[260px] max-w-[260px] px-2.5 py-2.5 pr-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-[14px] font-semibold text-slate-900">Posteingang</h2>
        <div className="flex items-center gap-1">
          <button className="h-7 w-7 inline-flex items-center justify-center rounded-md text-violet-600 hover:bg-violet-100" aria-label="Suchen">
            <Search className="h-[16px] w-[16px]" />
          </button>
          <button className="h-7 w-7 inline-flex items-center justify-center rounded-md text-violet-600 hover:bg-violet-100" aria-label="Neu">
                            <Plus className="h-[16px] w-[16px]" />
                          </button>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={["views", "status", "read", "labels", "tags"]} className="space-y-1">
        {/* ANSICHTEN */}
        <AccordionItem value="views">
          <AccordionTrigger className="py-1.5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <ChevronDown className="h-3.5 w-3.5 text-violet-600/70" /> ANSICHTEN
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-0.5">
              <Row selected={activeFilter === 'all'} icon={<Inbox className="h-4 w-4 text-violet-600/80" />} label="Alle Tickets" count={counts?.all ?? counts?.total} onClick={() => onFilterChange?.('all')} />
              <Row selected={activeFilter === 'my'} icon={<User className="h-4 w-4 text-violet-600/80" />} label="Meine Tickets" count={counts?.my} onClick={() => onFilterChange?.('my')} />
              <Row selected={activeFilter === 'unassigned'} icon={<Users className="h-4 w-4 text-violet-600/80" />} label="Nicht zugewiesen" count={counts?.unassigned} onClick={() => onFilterChange?.('unassigned')} />
            </div>
          </AccordionContent>
        </AccordionItem>

        <div className="border-t border-slate-200 my-0.5" />

        {/* STATUS */}
        <AccordionItem value="status">
          <AccordionTrigger className="py-1.5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <ChevronDown className="h-3.5 w-3.5 text-violet-600/70" /> STATUS
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-0.5">
              <Row selected={activeFilter === 'all'} icon={<Circle className="h-4 w-4 text-violet-600/60" />} label="Alle" onClick={() => onFilterChange?.('all')} />
                                  <Row selected={activeFilter === 'open'} icon={<Dot className="bg-emerald-500" />} label="Offen" count={counts?.open} onClick={() => onFilterChange?.('open')} />
              <Row selected={activeFilter === 'pending'} icon={<Dot className="bg-amber-500" />} label="Wartend" count={counts?.pending} onClick={() => onFilterChange?.('pending')} />
              <Row selected={activeFilter === 'closed'} icon={<Dot className="bg-slate-400" />} label="Geschlossen" count={counts?.closed} onClick={() => onFilterChange?.('closed')} />
            </div>
          </AccordionContent>
        </AccordionItem>

        <div className="border-t border-slate-200 my-0.5" />

        {/* LESESTATUS */}
        <AccordionItem value="read">
          <AccordionTrigger className="py-1.5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <ChevronDown className="h-3.5 w-3.5 text-violet-600/70" /> LESESTATUS
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-0.5">
              <Row selected={activeFilter === 'all'} icon={<Circle className="h-4 w-4 text-violet-600/60" />} label="Alle" onClick={() => onFilterChange?.('all')} />
                                  <Row selected={activeFilter === 'unread'} icon={<Dot className="bg-blue-500" />} label="Ungelesen" count={counts?.unread} onClick={() => onFilterChange?.('unread')} />
              <Row selected={activeFilter === 'read'} icon={<Dot className="bg-slate-300" />} label="Gelesen" count={counts?.read} onClick={() => onFilterChange?.('read')} />
            </div>
          </AccordionContent>
        </AccordionItem>

        <div className="border-t border-slate-200 my-0.5" />

        {/* LABELS */}
        <AccordionItem value="labels">
          <AccordionTrigger className="py-1.5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <ChevronDown className="h-3.5 w-3.5 text-violet-600/70" /> LABELS
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-0.5">
              <Row selected icon={<Inbox className="h-4 w-4 text-violet-600/80" />} label="Alle Labels" />
              <Row icon={<Dot className="bg-slate-600" />} label="Retoure/Umtausch" />
              <Row icon={<Dot className="bg-slate-600" />} label="Bestellstatus" />
              <Row icon={<Dot className="bg-slate-600" />} label="Lieferausnahme" />
              <Row icon={<Dot className="bg-slate-600" />} label="Rechtliches" />
              <Row icon={<Dot className="bg-slate-600" />} label="Werbung" />
              <Row icon={<Dot className="bg-slate-600" />} label="System" />
              <Row icon={<Dot className="bg-slate-600" />} label="Geschäftsführung" />
              <Row icon={<Dot className="bg-slate-600" />} label="Allgemein" />
            </div>
          </AccordionContent>
        </AccordionItem>

        <div className="border-t border-slate-200 my-0.5" />

        {/* TAGS */}
        <AccordionItem value="tags">
          <AccordionTrigger className="py-1.5">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <ChevronDown className="h-3.5 w-3.5 text-violet-600/70" /> TAGS
              </div>
              <button className="h-6 w-6 inline-flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100" aria-label="Tag hinzufügen">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-0.5">
              <Row selected icon={<Tag className="h-4 w-4 text-violet-600/80" />} label="Alle Tags" />
              <p className="text-[12px] text-slate-400 px-3 py-1">Keine Tags</p>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </aside>
  );
}