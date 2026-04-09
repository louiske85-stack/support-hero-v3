import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function OptimizationReadinessBanner({ score = 100, missingSops = 0, lowConfidence = 0 }) {
  const isReady = score >= 85;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  if (isReady) {
    return (
      <div className="relative bg-gradient-to-br from-green-500 via-green-600 to-emerald-600 rounded-2xl p-8 shadow-xl overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-48 -translate-x-48" />
        </div>
        
        {/* Content */}
        <div className="relative flex flex-col md:flex-row items-center gap-6">
          
          {/* Success Icon */}
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg flex-shrink-0">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          
          {/* Text */}
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-2xl font-bold text-white mb-2">
              Dein Agent ist gut vorbereitet
            </h3>
            <p className="text-green-100 text-sm">
              Alle aktuell benötigten Informationen sind vorhanden. Dein KI-Agent kann konsistent und sicher antworten.
            </p>
          </div>
          
          {/* Progress Circle */}
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-24 h-24 -rotate-90">
              <circle 
                cx="48" cy="48" r="40" 
                stroke="rgba(255,255,255,0.2)" 
                strokeWidth="8" 
                fill="none" 
              />
              <circle 
                cx="48" cy="48" r="40" 
                stroke="white" 
                strokeWidth="8" 
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">{score}%</span>
            </div>
          </div>
          
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 rounded-2xl p-8 shadow-xl overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full translate-y-48 -translate-x-48" />
      </div>
      
      {/* Content */}
      <div className="relative flex flex-col md:flex-row items-center gap-6">
        
        {/* Warning Icon */}
        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center shadow-lg flex-shrink-0">
          <AlertCircle className="w-12 h-12 text-white" />
        </div>
        
        {/* Text */}
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-2xl font-bold text-white mb-2">
            Agent braucht mehr Training
          </h3>
          <p className="text-amber-100 text-sm mb-4">
            Es fehlen noch einige wichtige Informationen. Fülle die Lücken, um die Antwortsicherheit zu verbessern.
          </p>
          
          {/* Missing Items Mini List */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm">
            {missingSops > 0 && (
              <div className="flex items-center gap-2 text-white/90">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-xs font-bold">{missingSops}</span>
                </div>
                <span>SOPs fehlen</span>
              </div>
            )}
            {lowConfidence > 0 && (
              <div className="flex items-center gap-2 text-white/90">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-xs font-bold">{lowConfidence}</span>
                </div>
                <span>Niedrige Konfidenz</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Progress Circle */}
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 -rotate-90">
            <circle 
              cx="48" cy="48" r="40" 
              stroke="rgba(255,255,255,0.2)" 
              strokeWidth="8" 
              fill="none" 
            />
            <circle 
              cx="48" cy="48" r="40" 
              stroke="white" 
              strokeWidth="8" 
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">{score}%</span>
          </div>
        </div>
        
      </div>
    </div>
  );
}