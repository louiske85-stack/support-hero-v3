import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export default function ComingSoonDialog({ open, onOpenChange, title }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title || 'Kommt bald'}</DialogTitle>
          <DialogDescription>
            Diese Ansicht ist aktuell eine UI-Vorschau ohne Funktion. Inhalte folgen in Kürze.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}