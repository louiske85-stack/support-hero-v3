import React from "react";
import StoreProfileQuestionCard from "./StoreProfileQuestionCard.jsx";
import { seedQuestions } from "./seedQuestions.js";

export default function StoreProfileQuestionList({ onProgressChange }) {
  const [answers, setAnswers] = React.useState({});

  const total = seedQuestions.length;
  const answered = React.useMemo(() => {
    return seedQuestions.reduce((acc, q) => acc + ((answers[q.id] || "").trim().length > 0 ? 1 : 0), 0);
  }, [answers]);

  React.useEffect(() => {
    if (onProgressChange) onProgressChange(answered, total, answered === total);
  }, [answered, total, onProgressChange]);

  return (
    <div className="space-y-3">
      {seedQuestions.map((q) => (
        <StoreProfileQuestionCard
          key={q.id}
          question={q}
          value={answers[q.id] || ""}
          onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
        />
      ))}
    </div>
  );
}