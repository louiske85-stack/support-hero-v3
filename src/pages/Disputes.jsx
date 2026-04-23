import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { T } from '@/components/returns-settings/SettingsPageShell';

import DisputesHubSidebar from '@/components/disputes/DisputesHubSidebar';
import SectionShell from '@/components/disputes/sections/SectionShell';

import DisputesOverviewTab from '@/components/disputes/DisputesOverviewTab';
import DisputesTable from '@/components/disputes/DisputesTable';
import DisputesAnalyticsTab from '@/components/disputes/DisputesAnalyticsTab';

import { PipelineSection, AlertsSection } from '@/components/disputes/sections/OperationsSections';
import { PreventSection } from '@/components/disputes/sections/PreventSection';
import { AutomationOptimizationSection } from '@/components/disputes/sections/AutomationOptimizationSection';
import { ApiSection } from '@/components/disputes/sections/IntegrationSections';

/* ────────────────────────────────────────────────────────────
   Range-Picker + Segment-Toggle — für Overview-Header
   ──────────────────────────────────────────────────────────── */
const RANGES = [
  { key: '7d',  label: 'Letzte 7 Tage',   months: 0, days: 7  },
  { key: '30d', label: 'Letzte 30 Tage',  months: 1, days: 0  },
  { key: '90d', label: 'Letzte 90 Tage',  months: 3, days: 0  },
  { key: '6m',  label: 'Letzte 6 Monate', months: 6, days: 0  },
  { key: '12m', label: 'Letzte 12 Monate',months: 12, days: 0 },
];

function formatRange(range) {
  const end = new Date();
  const start = new Date();
  if (range.months) start.setMonth(start.getMonth() - range.months);
  if (range.days) start.setDate(start.getDate() - range.days);
  const fmt = (d) => d.toLocaleDateString('de-DE', { day: '2-digit', month: 'short' });
  return `${fmt(start)} – ${fmt(end)}`;
}

function RangePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const current = RANGES.find((r) => r.key === value) || RANGES[3];

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!e.target.closest('[data-range-picker]')) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div data-range-picker className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white transition-all"
        style={{ border: `1px solid ${T.lineStrong}`, fontSize: 13, color: T.textBody }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#D1D5DB'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.lineStrong; }}
      >
        <Calendar className="w-3.5 h-3.5" style={{ color: T.textFaint }} />
        <span className="font-medium">{current.label}</span>
        <span style={{ color: T.textFaint, fontSize: 11.5, marginLeft: 4 }}>{formatRange(current)}</span>
        <ChevronDown className="w-3.5 h-3.5" style={{ color: T.textFaint, transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 150ms' }} />
      </button>
      {open && (
        <div
          className="absolute top-full mt-1 left-0 rounded-lg overflow-hidden z-50"
          style={{
            background: T.surface,
            border: `1px solid ${T.lineStrong}`,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
            minWidth: 240,
          }}
        >
          {RANGES.map((r) => {
            const active = r.key === value;
            return (
              <button
                key={r.key}
                onClick={() => { onChange(r.key); setOpen(false); }}
                className="w-full text-left px-3 py-2 text-sm transition-colors"
                style={{
                  color: active ? T.accent : T.textBody,
                  background: active ? T.accentSoft : 'transparent',
                  fontWeight: active ? 500 : 400,
                }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = T.soft; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span>{r.label}</span>
                <span className="block text-xs mt-0.5" style={{ color: T.textFaint }}>{formatRange(r)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SegmentToggle({ value, onChange }) {
  const options = [
    { key: 'all',  label: 'Alle' },
    { key: 'auto', label: 'Automatisiert' },
  ];
  return (
    <div
      className="inline-flex items-center p-0.5 rounded-lg"
      style={{ background: T.softer }}
    >
      {options.map((o) => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            className="px-3 py-1.5 text-xs font-medium rounded-md transition-all"
            style={{
              background: active ? T.surface : 'transparent',
              color: active ? T.text : T.textMuted,
              boxShadow: active ? '0 1px 2px rgba(15, 23, 42, 0.05)' : 'none',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Guten Morgen';
  if (h < 18) return 'Hallo';
  return 'Guten Abend';
}

/* ────────────────────────────────────────────────────────────
   Section-Wrappers für bestehende Tabs
   ──────────────────────────────────────────────────────────── */

function OverviewSection({ firstName, range, setRange, segment, setSegment }) {
  return (
    <div style={{ padding: 28, maxWidth: 1400 }}>
      <header style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, color: T.text, letterSpacing: '-0.01em', lineHeight: 1.3, margin: 0 }}>
            {getGreeting()}{firstName ? `, ${firstName}` : ''} 👋
          </h1>
          <p style={{ fontSize: 14, color: T.textMuted, marginTop: 4, marginBottom: 0 }}>
            Hier ist dein Dispute-Überblick.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <RangePicker value={range} onChange={setRange} />
          <SegmentToggle value={segment} onChange={setSegment} />
        </div>
      </header>
      <div className="sh-fade-in">
        <DisputesOverviewTab onNavigateToList={() => {}} />
      </div>
    </div>
  );
}

function ListSection() {
  // Full-Page-Layout wie SupplierPaketeView — kein SectionShell-Wrapper,
  // DisputesTable rendert Header/Tabs/Toolbar/Tabelle/Pagination selbst
  return <DisputesTable />;
}

function AnalyticsSection() {
  return (
    <SectionShell
      activeKey="analytics"
      title="Analytics"
      hint="Win-Rate-Trend, Disputes nach Grund, Processor, Land und Kartennetz."
      maxWidth={1400}
    >
      <DisputesAnalyticsTab />
    </SectionShell>
  );
}

/* ────────────────────────────────────────────────────────────
   Haupt-Page
   ──────────────────────────────────────────────────────────── */
export default function Disputes() {
  const [active, setActive] = useState('overview');
  const [range, setRange] = useState('6m');
  const [segment, setSegment] = useState('all');
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const firstName = useMemo(() => {
    const name = user?.full_name || user?.email?.split('@')[0] || '';
    return name.split(' ')[0];
  }, [user]);

  const renderActive = () => {
    switch (active) {
      case 'overview':   return <OverviewSection firstName={firstName} range={range} setRange={setRange} segment={segment} setSegment={setSegment} />;
      case 'pipeline':   return <PipelineSection />;
      case 'list':       return <ListSection />;
      case 'alerts':     return <AlertsSection />;
      case 'prevent':    return <PreventSection />;
      case 'automation': return <AutomationOptimizationSection />;
      case 'analytics':  return <AnalyticsSection />;
      case 'api':        return <ApiSection />;
      default:           return null;
    }
  };

  // Full-Bleed-Tabs kümmern sich selbst um Scrolling + Padding (wie SupplierPaketeView)
  const FULL_BLEED = new Set(['list']);
  const fullBleed = FULL_BLEED.has(active);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        maxHeight: '100vh',
        background: T.surface,
        overflow: 'hidden',
      }}
    >
      <DisputesHubSidebar active={active} onChange={setActive} />
      <main
        key={active}
        className="sh-fade-in"
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflowY: fullBleed ? 'hidden' : 'auto',
          background: T.surface,
        }}
      >
        {renderActive()}
      </main>
    </div>
  );
}
