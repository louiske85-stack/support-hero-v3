import React, { useMemo } from 'react';
import {
  CreditCard, FileCheck, Hourglass, TrendingUp,
  PlusCircle, Clock, ShieldAlert, Trophy, ChevronRight,
  Gauge, ArrowRight, CheckCircle2, AlertCircle,
} from 'lucide-react';

// ─── Demo-Datenbasis (angelehnt an Chargeflow-Kennzahlen) ─────────────────
// In Produktion würde das aus dem Disputes-Store kommen.
const DEMO_TOTALS = {
  activeDisputes:   { count: 3, value: 439.97 },
  evidenceSubmitted:{ count: 1, value: 249.99 },
  underReview:      { count: 1, value: 249.99 },
  disputesRecovered:{ count: 1, value: 59.99 },
  disputesCreated:  { count: 6, value: 829.94 },
  estimatedSavings: { minutes: 42, value: 312.50 },
  intentionalFraud: { count: 0, total: 6, value: 0 },
  winRate:          { rate: 0.5, recovery: 0.072 },
};

const DEMO_RECENT = [
  { id: 'DIS-001', provider: 'PayPal',           amount: 149.99, reason: 'Artikel nicht erhalten',     status: 'offen',       days: 5 },
  { id: 'DIS-002', provider: 'Shopify Payments', amount:  89.99, reason: 'Nicht autorisiert',          status: 'offen',       days: 3 },
  { id: 'DIS-004', provider: 'Airwallex',        amount: 199.99, reason: 'Abweichend von Beschreibung',status: 'offen',       days: 10 },
  { id: 'DIS-006', provider: 'Airwallex',        amount: 249.99, reason: 'Nicht wie beschrieben',      status: 'angefochten', days: 8 },
];

const fmtEUR = (v) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(v);
const fmtPct = (v) => `${(v * 100).toFixed(1)}%`;

// ─── Monochrome KPI-Card (STYLE.md: Graustufen + Lila sparsam) ────────────
function KpiCard({ icon: Icon, label, primary, primaryHint, secondary, secondaryHint, muted }) {
  return (
    <div
      className="rounded-2xl bg-white p-5 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        border: '1px solid #E5E7EB',
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.02)',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(15, 23, 42, 0.06)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 1px 2px rgba(15, 23, 42, 0.02)'; }}
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: '#F5F3FF' }}
        >
          <Icon className="w-4 h-4" style={{ color: '#645CFF' }} strokeWidth={1.8} />
        </div>
        <span className="text-sm text-gray-600">{label}</span>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-semibold tracking-tight ${muted ? 'text-gray-400' : 'text-gray-900'}`}>
            {primary}
          </span>
          {primaryHint && <span className="text-xs text-gray-400">{primaryHint}</span>}
        </div>
        {secondary !== undefined && (
          <div className="flex items-baseline gap-2 pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-500">{secondaryHint || 'Wert'}</span>
            <span className="text-sm font-medium text-gray-700">{secondary}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Kompakte Liste "Jüngste Disputes" ────────────────────────────────────
function RecentDisputeRow({ dispute, onClick }) {
  const statusLabel = {
    offen: 'Offen',
    angefochten: 'Angefochten',
    gewonnen: 'Gewonnen',
    verloren: 'Verloren',
  }[dispute.status] || dispute.status;

  const urgent = dispute.status === 'offen' && dispute.days <= 3;

  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-gray-50"
      style={{ borderBottom: '1px solid #F3F4F6' }}
    >
      <div className="flex-1 min-w-0 flex items-center gap-6">
        <div style={{ minWidth: 68 }}>
          <span className="text-xs font-medium" style={{ color: '#645CFF' }}>
            #{dispute.id}
          </span>
        </div>
        <div style={{ minWidth: 130 }}>
          <span className="text-sm text-gray-700">{dispute.provider}</span>
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm text-gray-500 truncate block">{dispute.reason}</span>
        </div>
        <div style={{ minWidth: 90 }} className="text-right">
          <span className="text-sm font-medium text-gray-900">{fmtEUR(dispute.amount)}</span>
        </div>
        <div style={{ minWidth: 110 }} className="flex items-center gap-2">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background:
                dispute.status === 'gewonnen' ? '#645CFF' :
                dispute.status === 'verloren' ? '#9CA3AF' :
                dispute.status === 'angefochten' ? '#D1D5DB' : '#6B7280',
            }}
          />
          <span className="text-xs text-gray-600">{statusLabel}</span>
        </div>
        <div style={{ minWidth: 90 }} className="text-right">
          <span className={`text-xs ${urgent ? 'font-medium text-gray-900' : 'text-gray-500'}`}>
            {urgent && '⏱ '}
            {dispute.days} Tage
          </span>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
    </button>
  );
}

// ─── Main Overview Tab ────────────────────────────────────────────────────
export default function DisputesOverviewTab({ onNavigateToList }) {
  const kpis = useMemo(() => {
    const t = DEMO_TOTALS;
    return [
      {
        icon: CreditCard,
        label: 'Aktive Disputes',
        primary: t.activeDisputes.count,
        primaryHint: 'Fälle',
        secondary: fmtEUR(t.activeDisputes.value),
        secondaryHint: 'Gesamtwert',
      },
      {
        icon: FileCheck,
        label: 'Beweise eingereicht',
        primary: t.evidenceSubmitted.count,
        primaryHint: 'Fälle',
        secondary: fmtEUR(t.evidenceSubmitted.value),
        secondaryHint: 'Gesamtwert',
      },
      {
        icon: Hourglass,
        label: 'In Prüfung',
        primary: t.underReview.count,
        primaryHint: 'Fälle',
        secondary: fmtEUR(t.underReview.value),
        secondaryHint: 'Gesamtwert',
      },
      {
        icon: Trophy,
        label: 'Zurückgewonnen',
        primary: t.disputesRecovered.count,
        primaryHint: 'Fälle',
        secondary: fmtEUR(t.disputesRecovered.value),
        secondaryHint: 'Umsatz wiederhergestellt',
      },
      {
        icon: PlusCircle,
        label: 'Erstellte Disputes',
        primary: t.disputesCreated.count,
        primaryHint: 'Fälle',
        secondary: fmtEUR(t.disputesCreated.value),
        secondaryHint: 'Gesamtwert',
      },
      {
        icon: Clock,
        label: 'Geschätzte Ersparnis',
        primary: `${t.estimatedSavings.minutes}m`,
        primaryHint: 'Zeit gespart',
        secondary: fmtEUR(t.estimatedSavings.value),
        secondaryHint: 'Gespartes Kapital',
      },
      {
        icon: ShieldAlert,
        label: 'Absichtlicher Betrug',
        primary: fmtPct(t.intentionalFraud.count / Math.max(t.intentionalFraud.total, 1)),
        primaryHint: `${t.intentionalFraud.count} Fälle`,
        secondary: fmtEUR(t.intentionalFraud.value),
        secondaryHint: 'Gesamtwert',
        muted: t.intentionalFraud.count === 0,
      },
      {
        icon: TrendingUp,
        label: 'Gewinnrate',
        primary: fmtPct(t.winRate.rate),
        primaryHint: 'Gewonnen/entschieden',
        secondary: fmtPct(t.winRate.recovery),
        secondaryHint: 'Wert-Wiederherstellung',
      },
    ];
  }, []);

  // Automation-Readiness-Score — Chargeflow's "Automation Optimization"
  // Anteil erledigter Setup-Items (Demo-Werte, in Prod aus Store).
  const readiness = useMemo(() => {
    const checks = [
      { key: 'policy_urls',  label: 'Policy-URLs gepflegt',        done: false, href: 'policies' },
      { key: 'evidence',     label: 'Evidence-Profil konfiguriert', done: true,  href: 'evidence' },
      { key: 'verification', label: 'Verifikations-Kette gesetzt',  done: true,  href: 'evidence' },
      { key: 'webhook',      label: 'Webhook-Endpoint aktiv',       done: false, href: 'api' },
      { key: 'processor',    label: 'Payment-Processor verbunden',  done: true,  href: null },
      { key: 'business',     label: 'Business-Profil vollständig',  done: true,  href: null },
    ];
    const done = checks.filter((c) => c.done).length;
    const pct = Math.round((done / checks.length) * 100);
    return { checks, done, pct, total: checks.length };
  }, []);

  return (
    <div className="space-y-6">
      {/* Automation Readiness Score (Chargeflow-Inspired) */}
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <div className="flex items-start gap-6 p-6">
          <div
            className="flex-shrink-0 flex items-center justify-center"
            style={{
              width: 96, height: 96, borderRadius: 999,
              background: `conic-gradient(#645CFF ${readiness.pct}%, #F3F4F6 ${readiness.pct}% 100%)`,
              position: 'relative',
            }}
          >
            <div
              style={{
                width: 78, height: 78, borderRadius: 999,
                background: '#FFFFFF',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column',
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em' }}>
                {readiness.pct}%
              </span>
              <span style={{ fontSize: 10, color: '#9CA3AF', marginTop: -2 }}>Ready</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Gauge className="w-4 h-4" style={{ color: '#645CFF' }} strokeWidth={1.8} />
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#645CFF' }}>
                Automation-Readiness
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {readiness.done} von {readiness.total} Setup-Schritten erledigt
            </h3>
            <p className="text-sm text-gray-500 mb-3">
              Je vollständiger dein Setup, desto stärker jedes Rebuttal. Offene Punkte kosten Win-Rate.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {readiness.checks.map((c) => (
                <div
                  key={c.key}
                  className="flex items-center gap-2 text-xs py-1"
                  style={{ color: c.done ? '#374151' : '#6B7280' }}
                >
                  {c.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#645CFF' }} />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#9CA3AF' }} />
                  )}
                  <span>{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI-Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <KpiCard key={i} {...kpi} />
        ))}
      </div>

      {/* Jüngste Disputes */}
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Jüngste Disputes</h2>
            <p className="text-xs text-gray-500 mt-0.5">Die zuletzt angelegten oder aktualisierten Fälle</p>
          </div>
          <button
            onClick={onNavigateToList}
            className="text-xs font-medium transition-colors"
            style={{ color: '#645CFF' }}
          >
            Alle anzeigen →
          </button>
        </div>
        <div>
          {DEMO_RECENT.map((d) => (
            <RecentDisputeRow
              key={d.id}
              dispute={d}
              onClick={onNavigateToList}
            />
          ))}
        </div>
      </div>

      {/* Compliance-Zeile (dezent, unterstreicht Vertrauen) */}
      <div
        className="rounded-xl bg-white px-5 py-3.5 flex items-center justify-between"
        style={{ border: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#645CFF' }} />
          <span className="text-xs text-gray-500">
            Abgesichert durch Support-Hero · DSGVO-konform · SOC 2 Type II · Daten verschlüsselt mit AES-256
          </span>
        </div>
      </div>
    </div>
  );
}
