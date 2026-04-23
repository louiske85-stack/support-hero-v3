import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Shield, Target, AlertCircle } from "lucide-react";

function KpiCard({ label, value, subtext, Icon, iconColor, iconBg, badge, alert }) {
  return (
    <Card className={`border shadow-sm rounded-xl hover:shadow-md transition-all ${alert ? 'border-amber-200' : 'border-slate-200'}`}>
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <span className="text-sm text-slate-600">{label}</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl font-bold text-slate-900">{value}</span>
          {badge && (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              badge.color === 'green' ? 'bg-green-100 text-green-700' :
              badge.color === 'amber' ? 'bg-amber-100 text-amber-700' :
              'bg-slate-100 text-slate-700'
            }`}>
              {badge.text}
            </span>
          )}
        </div>
        {subtext && <span className="text-sm text-slate-500">{subtext}</span>}
      </CardContent>
    </Card>
  );
}

export default function AgentKpiRow({ data }) {
  const { autopilotStatus, coveragePct, avgConfidencePct, needsReview } = data || {};
  const noData = !data;

  const pct = (v) => (typeof v === 'number' ? `${v}%` : '—');
  const num = (v) => (typeof v === 'number' ? String(v) : '—');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        label="Autopilot"
        value={autopilotStatus || (noData ? '—' : 'Aus')}
        Icon={Sparkles}
        iconColor="text-violet-600"
        iconBg="bg-violet-100"
        badge={autopilotStatus === "Aktiv" ? { text: 'Aktiv', color: 'green' } : null}
      />
      <KpiCard
        label="Abdeckung"
        value={pct(coveragePct)}
        subtext="Tickets mit SOP"
        Icon={Shield}
        iconColor="text-blue-600"
        iconBg="bg-blue-100"
      />
      <KpiCard
        label="Konfidenz"
        value={pct(avgConfidencePct)}
        subtext="letzte 7 Tage"
        Icon={Target}
        iconColor="text-green-600"
        iconBg="bg-green-100"
      />
      <KpiCard
        label="Needs Review"
        value={num(needsReview)}
        subtext="ungeklärte Fälle"
        Icon={AlertCircle}
        iconColor="text-amber-600"
        iconBg="bg-amber-100"
        alert={typeof needsReview === 'number' && needsReview > 0}
      />
    </div>
  );
}