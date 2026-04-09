import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export default function SOPDetailDialog({ sop, open, onOpenChange, onSave, onDuplicate, onToggleActive }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(sop.content);

  const handleSave = () => {
    onSave({ ...sop, content, updatedAt: new Date().toISOString() });
    setEditing(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {sop.title}
            <Badge variant="outline">{sop.category}</Badge>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Badge className="bg-violet-100 text-violet-700">Aus Onboarding</Badge>
            {sop.status === "Aktiv" ? (
              <Badge className="bg-emerald-100 text-emerald-700">Aktiv</Badge>
            ) : (
              <Badge className="bg-slate-100 text-slate-700">Inaktiv</Badge>
            )}
            <span>Konfidenz: {sop.confidence}</span>
          </div>

          {editing ? (
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={12} />
          ) : (
            <pre className="whitespace-pre-wrap text-sm text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-200">{sop.content}</pre>
          )}

          <div className="flex flex-wrap gap-2 justify-end">
            {!editing ? (
              <Button variant="outline" onClick={() => setEditing(true)}>Bearbeiten</Button>
            ) : (
              <Button onClick={handleSave} className="bg-violet-600 hover:bg-violet-700">Speichern</Button>
            )}
            <Button variant="outline" onClick={() => onDuplicate(sop)}>Duplizieren</Button>
            <Button variant="outline" onClick={() => onToggleActive(sop)}>
              {sop.status === "Aktiv" ? "Deaktivieren" : "Aktivieren"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}