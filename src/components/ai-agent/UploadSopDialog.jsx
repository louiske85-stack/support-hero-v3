import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { Upload } from "lucide-react";

export default function UploadSopDialog({ open, onOpenChange, onAdd, defaultCategory }) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const onFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f && !title) {
      const name = f.name.replace(/\.[^/.]+$/, "");
      setTitle(name);
    }
  };

  const handleSubmit = async () => {
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const now = new Date().toISOString();
      const newDoc = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
        title: title.trim(),
        type: "PDF",
        status: "active",
        source: "Upload",
        categoryKey: defaultCategory,
        file_url,
        content: "",
        createdAt: now,
        updatedAt: now,
      };
      onAdd?.(newDoc);
      onOpenChange?.(false);
      setTitle("");
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>PDF als SOP hinzufügen</DialogTitle>
          <DialogDescription>
            Lade ein PDF hoch und vergebe einen Titel. Es wird in die aktuell gewählte Kategorie eingefügt.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sop-title">Titel</Label>
            <Input id="sop-title" placeholder="z. B. Retourenrichtlinie" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sop-file">PDF-Datei</Label>
            <Input id="sop-file" type="file" accept="application/pdf" onChange={onFileChange} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange?.(false)} disabled={uploading}>Abbrechen</Button>
            <Button onClick={handleSubmit} disabled={!file || !title.trim() || uploading} className="gap-2">
              <Upload className="w-4 h-4" /> {uploading ? "Hochladen..." : "Hinzufügen"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}