import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function DbSopDetail({ sop, onSave }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState("");

  useEffect(() => {
    setEditing(false);
    setContent(sop?.content || "");
  }, [sop]);

  if (!sop) {
    return <div className="text-sm text-slate-500">Wähle eine SOP aus der Liste aus.</div>;
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{sop.title}</h3>
          <div className="text-xs text-slate-500">Quelle: {sop.source || "Unbekannt"}</div>
        </div>
        <div className="flex gap-2">
          {!editing ? (
            <Button onClick={() => setEditing(true)}>Bearbeiten</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => { setEditing(false); setContent(sop.content || ""); }}>Abbrechen</Button>
              <Button onClick={() => onSave?.({ ...sop, content })}>Speichern</Button>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex-1">
        {!editing ? (
          <pre className="bg-white border rounded-lg p-3 whitespace-pre-wrap text-sm">{sop.content}</pre>
        ) : (
          <Textarea rows={16} value={content} onChange={(e) => setContent(e.target.value)} />
        )}
      </div>
    </div>
  );
}