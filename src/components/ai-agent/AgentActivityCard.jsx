import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Send, FileEdit, AlertTriangle, Clock, Activity } from "lucide-react";

const Row = ({ Icon, iconColor, iconBg, label, value }) => (
  <div className="flex items-center justify-between py-3">
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <span className="text-sm text-slate-700">{label}</span>
    </div>
    <span className="text-lg font-semibold text-slate-900">{value}</span>
  </div>
);

export default function AgentActivityCard({ data }) {
  const { autoSend = 0, drafts = 0, escalations = 0, avgResponse = "-" } = data || {};

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl h-full">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Activity className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-900">Aktivität (letzte 24h)</h3>
        </div>
        <div className="space-y-1">
          <Row Icon={Send} iconColor="text-violet-600" iconBg="bg-violet-100" label="Auto-Send" value={autoSend} />
          <Row Icon={FileEdit} iconColor="text-blue-600" iconBg="bg-blue-100" label="Entwürfe" value={drafts} />
          <Row Icon={AlertTriangle} iconColor="text-amber-600" iconBg="bg-amber-100" label="Eskalationen" value={escalations} />
          <Row Icon={Clock} iconColor="text-slate-600" iconBg="bg-slate-100" label="Antwortzeit" value={avgResponse} />
        </div>
      </CardContent>
    </Card>
  );
}