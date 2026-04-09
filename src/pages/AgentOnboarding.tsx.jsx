import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TOPICS } from "@/components/onboarding/topics.jsx";

export default function AgentOnboarding() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-2">Agent Onboarding</h1>
      <p className="text-slate-600 mb-6">Bitte beantworte die Fragen, um deinen Agenten zu konfigurieren.</p>
      <div className="grid gap-4">
        {TOPICS.map((t) => (
          <Card key={t.key}>
            <CardHeader>
              <CardTitle>{t.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">{t.questions.length} Fragen</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}