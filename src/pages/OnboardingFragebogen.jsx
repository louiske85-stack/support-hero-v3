import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import CategoryAccordion from "@/components/onboarding/CategoryAccordion";
import { CATEGORIES, CATEGORY_TITLES } from "@/components/onboarding/categories";
import { createPageUrl } from "@/utils";

export default function OnboardingFragebogen() {
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    CATEGORIES.forEach((cat) => {
      initial[cat.key] = {};
      cat.questions.forEach((q) => {
        initial[cat.key][q.id] = q.example;
      });
    });
    return initial;
  });

  const setAnswer = (catKey, qid, val) => {
    setAnswers((prev) => ({
      ...prev,
      [catKey]: { ...(prev[catKey] || {}), [qid]: val },
    }));
  };

  const generateSOPs = () => {
    const now = new Date().toISOString();
    const sops = CATEGORIES.map((cat) => {
      const title = CATEGORY_TITLES[cat.key] || `${cat.title} – Basisregeln`;
      const content = cat.questions
        .map((q) => `• ${q.label}:\n${(answers[cat.key]?.[q.id] || q.example).trim()}`)
        .join("\n\n");
      return {
        id: `${cat.key}-sop`,
        title,
        category: cat.title,
        categoryKey: cat.key,
        status: "Aktiv",
        source: "Erstellt aus Onboarding",
        confidence: "Niedrig",
        content,
        updatedAt: now,
        type: "SOP",
      };
    });
    localStorage.setItem("agent_sops", JSON.stringify(sops));
    // navigate to database page
    window.location.href = createPageUrl("AgentDatenbank");
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Onboarding / Fragebogen</h1>
        <p className="text-sm text-slate-600 mt-1">Beantworte die Fragen pro Kategorie. Beispielantworten sind vorausgefüllt und grau – beim Tippen verschwinden sie.</p>
      </div>

      <CategoryAccordion categories={CATEGORIES} answers={answers} setAnswer={setAnswer} />

      <div className="flex justify-end pt-2">
        <Button onClick={generateSOPs} className="bg-violet-600 hover:bg-violet-700">Fragebogen abschließen</Button>
      </div>
    </div>
  );
}