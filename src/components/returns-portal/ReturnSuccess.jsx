import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ReturnSuccess({ record, onNew }) {
  return (
    <Card className="border-green-200">
      <CardContent className="p-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <CheckCircle2 className="text-green-600 w-10 h-10" />
          <h2 className="text-xl font-semibold">Anfrage eingereicht</h2>
          <p className="text-slate-600 max-w-md">
            Vielen Dank! Ihre Retourenanfrage wurde erfolgreich übermittelt.
            Wir melden uns per E-Mail, sobald sie geprüft wurde.
          </p>
          {record?.id && (
            <p className="text-xs text-slate-500">Vorgangs-ID: {record.id}</p>
          )}
          <Button className="mt-2" onClick={onNew}>Neue Anfrage</Button>
        </div>
      </CardContent>
    </Card>
  );
}