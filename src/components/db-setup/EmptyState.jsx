import React from "react";
import { Button } from "@/components/ui/button";

export default function EmptyState({ onStart }) {
  return (
    <div className="bg-white border rounded-xl p-10 text-center">
      <h2 className="text-xl font-semibold">Deine Datenbank ist noch leer</h2>
      <p className="text-slate-600 mt-2">Lege jetzt die Grundregeln für deinen Kundenservice fest.</p>
      <Button className="mt-4" onClick={onStart}>Datenbank-Setup starten</Button>
    </div>
  );
}