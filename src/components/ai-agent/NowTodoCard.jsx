import React from "react";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NowTodoCard({ onAction }) {
  const todos = [
    { label: "5 E-Mails prüfen", type: "emails" },
    { label: "3 Entwürfe senden", type: "drafts" },
    { label: "1 Retoure bearbeiten", type: "returns" },
  ];

  return (
    <div className="bg-gradient-to-br from-violet-600 to-purple-600 rounded-2xl p-6 text-white h-full flex flex-col">
      <h3 className="font-semibold text-lg mb-4">Jetzt erledigen</h3>
      
      <div className="space-y-3 flex-1">
        {todos.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onAction?.(item.type)}
            className="w-full flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-left group"
          >
            <ArrowRight className="w-4 h-4 text-violet-200 group-hover:translate-x-1 transition-transform" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-white/20">
        <div className="flex items-center gap-2 text-violet-200 text-sm mb-3">
          <Clock className="w-4 h-4" />
          <span>Geschätzt: ~15 Min</span>
        </div>
        <Button 
          onClick={() => onAction?.("all")}
          className="w-full bg-white text-violet-700 hover:bg-violet-50 font-medium"
        >
          Alle erledigen
        </Button>
      </div>
    </div>
  );
}