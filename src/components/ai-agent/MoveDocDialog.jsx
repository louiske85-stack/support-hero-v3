import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MoveDocDialog({ open, onOpenChange, categories = [], currentCategory, onConfirm }) {
  const [value, setValue] = useState(currentCategory || "");

  useEffect(() => {
    setValue(currentCategory || "");
  }, [currentCategory]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Dokument verschieben</DialogTitle>
          <DialogDescription>Wähle die Zielkategorie aus.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Kategorie</Label>
            <Select value={value} onValueChange={setValue}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Kategorie wählen" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange?.(false)}>Abbrechen</Button>
            <Button onClick={() => { onConfirm?.(value); }}>Verschieben</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}