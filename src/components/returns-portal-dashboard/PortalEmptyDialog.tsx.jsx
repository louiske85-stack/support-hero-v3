import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type Props = { open: boolean; onOpenChange: (v: boolean) => void; title?: string };

export default function PortalEmptyDialog({ open, onOpenChange, title }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title || 'Kommt bald'}</DialogTitle>
          <DialogDescription>
            Dieser Bereich ist derzeit ein visueller Prototyp. Bald kannst du hier Einstellungen vornehmen.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}