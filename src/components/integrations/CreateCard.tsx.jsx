import React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function CreateCard({ onChooseGmail, onChooseCustom }: { onChooseGmail?: () => void; onChooseCustom?: () => void; }) {
  return (
    <Card className="rounded-xl border border-dashed bg-white shadow-none">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl border-dashed border flex items-center justify-center text-slate-500 bg-slate-50">
            <Plus className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-base">Neuen Channel erstellen</CardTitle>
            <div className="text-xs text-slate-500 mt-0.5">Gmail oder Custom Domain</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-600">Verbinde einen neuen E-Mail-Kanal fcr den automatisierten Support.</p>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        {onChooseCustom && (
          <Button variant="ghost" size="sm" onClick={onChooseCustom}>Eigene Domain</Button>
        )}
        {onChooseGmail && (
          <Button size="sm" onClick={onChooseGmail}>Gmail</Button>
        )}
      </CardFooter>
    </Card>
  );
}