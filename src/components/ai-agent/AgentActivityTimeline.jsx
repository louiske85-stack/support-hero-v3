import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Send, FileEdit, CheckCircle, AlertTriangle } from "lucide-react";

const TimelineItem = ({ icon: Icon, iconBg, iconColor, time, title, description, badge }) => (
  <div className="relative flex gap-4 pl-10">
    {/* Icon Circle */}
    <div className={`absolute left-0 w-8 h-8 rounded-full ${iconBg} flex items-center justify-center border-4 border-white shadow-sm z-10`}>
      <Icon className={`w-4 h-4 ${iconColor}`} />
    </div>
    
    {/* Content */}
    <div className="flex-1 pb-6">
      <div className="flex items-center justify-between mb-1">
        <span className="font-medium text-slate-900">{title}</span>
        <span className="text-xs text-slate-400">{time}</span>
      </div>
      <p className="text-sm text-slate-600 mb-2">{description}</p>
      {badge && (
        <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${
          badge === 'Autopilot' ? 'bg-violet-100 text-violet-700' :
          badge === 'Draft' ? 'bg-blue-100 text-blue-700' :
          badge === 'Erledigt' ? 'bg-green-100 text-green-700' :
          badge === 'Eskaliert' ? 'bg-amber-100 text-amber-700' :
          'bg-slate-100 text-slate-600'
        }`}>
          {badge}
        </span>
      )}
    </div>
  </div>
);

export default function AgentActivityTimeline({ activities, onShowAll }) {
  const list = Array.isArray(activities) ? activities : [];
  const isEmpty = list.length === 0;

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl h-full">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-400" />
            <h3 className="font-semibold text-slate-900">Aktivität (letzte 24h)</h3>
          </div>
          {!isEmpty && (
            <button
              onClick={onShowAll}
              className="text-sm text-violet-600 hover:text-violet-700 font-medium"
            >
              Alle anzeigen
            </button>
          )}
        </div>

        {isEmpty ? (
          <div className="py-10 text-center">
            <Activity className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">Noch keine Aktivität</p>
            <p className="text-xs text-slate-400 mt-1">
              Sobald der Agent Tickets bearbeitet, erscheinen hier die letzten Ereignisse.
            </p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />
            <div className="space-y-0">
              {list.map((activity, idx) => (
                <TimelineItem
                  key={idx}
                  icon={activity.icon}
                  iconBg={activity.iconBg}
                  iconColor={activity.iconColor}
                  time={activity.time}
                  title={activity.title}
                  description={activity.description}
                  badge={activity.badge}
                />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}