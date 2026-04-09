import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";

export default function BehaviorCaseCard({ title }) {
  const [template, setTemplate] = useState("");



  return (
    <div className="border border-slate-200 rounded-lg p-4 bg-white">
      <h4 className="text-sm font-semibold text-slate-900 mb-2">{title}</h4>





      {/* 3. Optionale Vorlage / Leitfaden */}
      <div className="mb-2">

        <Textarea
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          rows={4}
          placeholder="Antwort hier schreiben …"
          className="text-[13px]"
        />


        
      </div>

      

      
    </div>
  );
}