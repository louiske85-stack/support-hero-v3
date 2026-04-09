import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Mail, AtSign } from 'lucide-react';

export default function AddChannelCard({ onChooseGmail, onChooseCustom }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="border-dashed border-slate-300">
      <CardContent className="p-5 flex flex-col items-center justify-center text-center">
        {!open ? (
          <button className="flex flex-col items-center" onClick={() => setOpen(true)}>
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center mb-2">
              <Plus className="w-5 h-5 text-slate-600" />
            </div>
            <div className="font-semibold text-slate-900">Neuen Channel erstellen</div>
            <div className="text-sm text-slate-500">Gmail oder Custom Domain</div>
          </button>
        ) : (
          <div className="w-full space-y-3">
            <div className="text-xs text-slate-500">Channel-Typ wählen</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button onClick={onChooseGmail} className="gap-2 bg-slate-900 hover:bg-slate-800"><Mail className="w-4 h-4" /> Gmail verbinden</Button>
              <Button onClick={onChooseCustom} variant="outline" className="gap-2"><AtSign className="w-4 h-4" /> Custom Domain</Button>
            </div>
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-slate-500 hover:bg-slate-50 w-full">Abbrechen</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}