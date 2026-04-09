import React from "react";
import { Send, Target, Clock, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import GradientAvatar from "@/components/rules/GradientAvatar";

export default function AgentHeroSection({ personality = "Lisa", customAvatar, stats = {} }) {
  const { autoSend = 12, confidence = 92, avgResponse = "2m" } = stats;
  
  return (
    <div className="relative bg-gradient-to-br from-violet-600 via-violet-500 to-purple-600 rounded-2xl p-8 shadow-xl overflow-hidden">
      {/* Decorative Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-48 -translate-x-48" />
      </div>
      
      {/* Content */}
      <div className="relative flex flex-col lg:flex-row items-start lg:items-center gap-6">
        
        {/* Large Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg overflow-hidden">
            <GradientAvatar 
              name={personality} 
              customGradient={customAvatar?.gradient} 
              size={72} 
            />
          </div>
          {/* Live Indicator */}
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-violet-600 animate-pulse" />
        </div>
        
        {/* Agent Info */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold text-white">{personality}</h2>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-sm border border-white/30">
              Aktiv
            </span>
          </div>
          <p className="text-violet-100 text-sm mb-4">
            Professionell, sachlich, freundlich. Bearbeitet aktuell {autoSend} Tickets.
          </p>
          
          {/* Live Stats Inline */}
          <div className="flex flex-wrap items-center gap-4 lg:gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Send className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-white font-semibold text-lg">{autoSend}</div>
                <div className="text-violet-200 text-xs">Auto-Send</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-white font-semibold text-lg">{confidence}%</div>
                <div className="text-violet-200 text-xs">Konfidenz</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-white font-semibold text-lg">{avgResponse}</div>
                <div className="text-violet-200 text-xs">Ø Antwortzeit</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-auto">
          <Button className="flex-1 lg:flex-none px-4 py-2 bg-white text-violet-700 rounded-lg text-sm font-medium hover:bg-violet-50 transition-colors shadow-sm">
            Agent wechseln
          </Button>
          <Button variant="ghost" className="flex-1 lg:flex-none px-4 py-2 bg-white/10 backdrop-blur-sm text-white rounded-lg text-sm font-medium hover:bg-white/20 transition-colors border border-white/20">
            <Settings className="w-4 h-4 mr-2" />
            Einstellungen
          </Button>
        </div>
        
      </div>
    </div>
  );
}