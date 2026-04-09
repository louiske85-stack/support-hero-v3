import React from "react";
import { Button } from "@/components/ui/button";
import GradientAvatar from "@/components/rules/GradientAvatar.jsx";

export default function ActiveAgentBadge({ personality = "Lisa", customAvatar }) {
  const useCustom = customAvatar?.name && customAvatar?.name === personality && customAvatar?.gradient;
  return (
    <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <GradientAvatar name={personality} customGradient={useCustom ? customAvatar.gradient : undefined} size={48} />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Aktiver Agent:</span>
            <span className="font-semibold text-slate-900">{personality}</span>
          </div>
        </div>
        <Button variant="outline" className="border-violet-300 bg-white text-violet-700 hover:bg-violet-50 text-sm font-medium">
          Agent wechseln
        </Button>
      </div>
    </div>
  );
}