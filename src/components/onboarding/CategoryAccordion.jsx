import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import QuestionItem from "./QuestionItem";

export default function CategoryAccordion({ categories, answers, setAnswer }) {
  return (
    <Accordion type="multiple" className="w-full">
      {categories.map((cat) => (
        <AccordionItem key={cat.key} value={cat.key}>
          <AccordionTrigger className="text-slate-900">{cat.title}</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-6 p-2">
              {cat.questions.map((q) => (
                <QuestionItem
                  key={q.id}
                  label={q.label}
                  prompt={q.prompt}
                  example={q.example}
                  value={answers?.[cat.key]?.[q.id] ?? q.example}
                  onChange={(val) => setAnswer(cat.key, q.id, val)}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}