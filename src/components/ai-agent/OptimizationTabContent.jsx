import React, { useState } from "react";
import { 
  CheckCircle, 
  AlertCircle, 
  Check, 
  Loader2 
} from "lucide-react";
import OptimizationReadinessBanner from "./OptimizationReadinessBanner";

// ============ FRAGEN-LISTE ============

function QuestionsList({ questions, onAnswerChange, onSubmit, submitting }) {
  const answeredCount = questions.filter(q => q.answer?.trim()).length;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Offene Fragen für deinen Agenten</h2>
          <p className="text-sm text-gray-500">
            Diese Informationen fehlen aktuell und würden die Antwortsicherheit deines KI-Agenten verbessern.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {answeredCount} / {questions.length} beantwortet
          </span>
          <button
            onClick={onSubmit}
            disabled={answeredCount === 0 || submitting}
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-medium flex items-center gap-2"
          >
            {submitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Speichere...</>
            ) : (
              <><Check className="w-4 h-4" /> Antworten speichern</>
            )}
          </button>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-8">
        <div 
          className="h-full bg-violet-500 rounded-full transition-all duration-500"
          style={{ width: `${(answeredCount / questions.length) * 100}%` }}
        />
      </div>
      
      {/* Fragen */}
      <div className="space-y-6">
        {questions.map((question, index) => (
          <div 
            key={question.id}
            className={`border rounded-xl p-5 transition-all ${
              question.answer?.trim() 
                ? 'border-green-200 bg-green-50/50' 
                : 'border-gray-200'
            }`}
          >
            {/* Frage Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                question.answer?.trim()
                  ? 'bg-green-500 text-white'
                  : 'bg-violet-100 text-violet-600'
              }`}>
                {question.answer?.trim() ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900">
                  {question.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  {question.context}
                </p>
              </div>
              
              {question.affectedCount > 0 && (
                <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-medium flex-shrink-0">
                  {question.affectedCount} betroffen
                </span>
              )}
            </div>
            
            {/* Antwort Input */}
            <div className="md:ml-12">
              <textarea
                value={question.answer || ''}
                onChange={(e) => onAnswerChange(question.id, e.target.value)}
                placeholder="Schreibe hier die Antwort/Anleitung für den Agenten..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none text-gray-900 placeholder-gray-400"
              />
              
              {/* Quick Suggestions */}
              {question.suggestions && question.suggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xs text-gray-400">Schnell hinzufügen:</span>
                  {question.suggestions.map(suggestion => (
                    <button
                      key={suggestion}
                      onClick={() => onAnswerChange(
                        question.id, 
                        (question.answer || '') + (question.answer ? ' ' : '') + suggestion
                      )}
                      className="px-2 py-1 bg-gray-100 hover:bg-violet-100 hover:text-violet-700 rounded text-xs text-gray-600 transition-colors"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Empty State */}
      {questions.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Alles erledigt!</h3>
          <p className="text-gray-500">Keine offenen Fragen. Dein Agent ist optimal trainiert.</p>
        </div>
      )}
    </div>
  );
}

// ============ MAIN COMPONENT ============

export default function OptimizationTabContent({ onNavigate }) {
  const [questions, setQuestions] = useState([
    {
      id: 1,
      title: 'Wie soll der Agent auf "Lieferverzögerung > 7 Tage" reagieren?',
      context: '12 Kunden haben danach gefragt, aber keine SOP existiert.',
      affectedCount: 12,
      answer: '',
      suggestions: ['Entschuldigung anbieten', 'Status prüfen', 'Gutschein anbieten'],
    },
    {
      id: 2,
      title: 'Welche Informationen braucht der Agent für Teilerstattungen?',
      context: '5 E-Mails wurden eskaliert wegen unklarer Prozesse.',
      affectedCount: 5,
      answer: '',
      suggestions: ['Bestellnummer anfordern', 'Grund erfragen', 'An Buchhaltung weiterleiten'],
    },
    {
      id: 3,
      title: 'Was soll bei "Falscher Artikel + Beschädigt" passieren?',
      context: 'Kombinierte Fälle haben nur 65% Konfidenz.',
      affectedCount: 3,
      answer: '',
      suggestions: ['Fotos anfordern', 'Sofort erstatten', 'Retoure einleiten'],
    },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const answeredCount = questions.filter(q => q.answer?.trim()).length;
  const totalQuestions = questions.length;
  const score = 65; // Fixed score for display

  const missingSops = 3;
  const lowConfidence = 5;

  const handleAnswerChange = (id, value) => {
    setQuestions(qs => 
      qs.map(q => q.id === id ? { ...q, answer: value } : q)
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Original Banner Header */}
      <OptimizationReadinessBanner 
        score={score} 
        missingSops={missingSops}
        lowConfidence={lowConfidence}
      />
      
      {/* 2. Direkt Fragen-Liste (keine Status Cards) */}
      <QuestionsList 
        questions={questions}
        onAnswerChange={handleAnswerChange}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}