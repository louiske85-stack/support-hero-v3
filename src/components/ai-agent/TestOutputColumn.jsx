import React from "react";
import { MessageSquare, Bot, User, Brain, FileText, Lightbulb, ThumbsUp, ThumbsDown, Copy, RefreshCw, Zap } from "lucide-react";

const EmptyState = ({ onLoadExample }) => (
  <div className="flex-1 flex items-center justify-center p-6">
    <div className="text-center max-w-md">
      
      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
        <MessageSquare className="w-10 h-10 text-violet-600" />
      </div>
      
      <h4 className="text-lg font-semibold text-slate-900 mb-2">
        Bereit zum Testen
      </h4>
      <p className="text-sm text-slate-500 mb-6">
        Sende eine Anfrage, um zu sehen, wie der Agent reagieren würde.
      </p>
      
      {/* Quick Actions */}
      <div className="flex items-center justify-center gap-3">
        <button 
          onClick={onLoadExample}
          className="flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Zap className="w-4 h-4" />
          Beispiel laden
        </button>
      </div>
      
    </div>
  </div>
);

const ResponseView = ({ query, response, onReset }) => (
  <>
    {/* Header */}
    <div className="p-6 bg-white border-b border-slate-200 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
          <Bot className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-900">Agent Response</h3>
          <p className="text-xs text-slate-500">Basierend auf {response.usedSOPs?.length || 0} SOPs</p>
        </div>
      </div>
      
      <button 
        onClick={onReset}
        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <RefreshCw className="w-4 h-4 text-slate-400" />
      </button>
    </div>
    
    {/* Scrollable Content */}
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      
      {/* User Message */}
      <div className="flex gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-slate-600" />
        </div>
        <div className="flex-1">
          <div className="bg-white rounded-xl rounded-tl-none border border-slate-200 p-4 shadow-sm">
            <p className="text-sm text-slate-700">
              {query}
            </p>
          </div>
          <span className="text-xs text-slate-400 mt-1 block">Gerade eben</span>
        </div>
      </div>
      
      {/* Agent Response */}
      <div className="flex gap-3">
        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-violet-600" />
        </div>
        <div className="flex-1">
          <div className="bg-violet-50 rounded-xl rounded-tl-none border border-violet-200 p-4">
            <p className="text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
              {response.text}
            </p>
          </div>
          <span className="text-xs text-slate-400 mt-1 block">Gerade eben</span>
        </div>
      </div>
      
      {/* Insights Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-4 h-4 text-violet-600" />
          <h4 className="font-semibold text-slate-900">Agent Insights</h4>
        </div>
        
        {/* Confidence */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600">Konfidenz</span>
            <span className="text-sm font-semibold text-slate-900">{response.confidence}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${
                response.confidence >= 90 ? 'bg-green-500' :
                response.confidence >= 70 ? 'bg-amber-500' :
                'bg-red-500'
              }`}
              style={{ width: `${response.confidence}%` }}
            />
          </div>
        </div>
        
        {/* Decision */}
        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600">Entscheidung</span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              response.decision === 'auto-send' ? 'bg-green-100 text-green-700' :
              response.decision === 'draft' ? 'bg-blue-100 text-blue-700' :
              'bg-amber-100 text-amber-700'
            }`}>
              {response.decision === 'auto-send' ? 'Auto-Send' :
               response.decision === 'draft' ? 'Entwurf' :
               'Eskalation'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {response.decision === 'auto-send' && 'Agent würde diese Antwort automatisch senden'}
            {response.decision === 'draft' && 'Agent erstellt einen Entwurf zur Prüfung'}
            {response.decision === 'escalate' && 'Agent eskaliert an menschlichen Support'}
          </p>
        </div>
        
        {/* Used SOPs */}
        {response.usedSOPs && response.usedSOPs.length > 0 && (
          <div>
            <div className="text-sm font-medium text-slate-700 mb-2">
              Verwendete SOPs
            </div>
            <div className="space-y-2">
              {response.usedSOPs.map((sop, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-3.5 h-3.5 text-violet-600" />
                  </div>
                  <span className="text-sm text-slate-700">{sop.name}</span>
                  <span className="ml-auto text-xs text-slate-400">{sop.confidence}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
      </div>
      
      {/* Reasoning Card (Behind the Scenes) */}
      <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
        
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-blue-600" />
          <h4 className="font-semibold text-slate-900">Wie der Agent denkt</h4>
        </div>
        
        <div className="space-y-2 text-sm text-slate-700">
          {response.reasoning?.map((step, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-blue-600 font-medium">{i + 1}.</span>
              <span dangerouslySetInnerHTML={{ __html: step }} />
            </div>
          ))}
        </div>
        
      </div>
      
    </div>
    
    {/* Footer Actions */}
    <div className="p-4 bg-white border-t border-slate-200 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
          <ThumbsUp className="w-4 h-4" />
          Gute Antwort
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
          <ThumbsDown className="w-4 h-4" />
          Verbesserung nötig
        </button>
        <button className="px-4 py-2 border border-slate-300 bg-white rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
          <Copy className="w-4 h-4" />
        </button>
      </div>
    </div>
  </>
);

export default function TestOutputColumn({ query, response, onReset, onLoadExample }) {
  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full">
      {response ? (
        <ResponseView query={query} response={response} onReset={onReset} />
      ) : (
        <EmptyState onLoadExample={onLoadExample} />
      )}
    </div>
  );
}