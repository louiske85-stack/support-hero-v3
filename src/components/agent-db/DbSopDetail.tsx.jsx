import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function DbSopDetail({ sop, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{sop?.title}</DialogTitle>
          <DialogDescription>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">Kategorie: {sop?.category}</span>
              {sop?.source === "DatabaseSetup" && (
                <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded">Aus Setup-Assistent</span>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>
        <div className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-700">
          {sop?.content}
        </div>
        <div className="flex gap-2 mt-4">
          <button className="text-xs px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50">Bearbeiten</button>
          <button className="text-xs px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50">Duplizieren</button>
          <button className="text-xs px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50">Deaktivieren</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}