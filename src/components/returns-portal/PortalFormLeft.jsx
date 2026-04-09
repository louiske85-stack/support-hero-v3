import React from "react";

const Section = ({ title, children }) => (
  <div className="bg-white rounded-xl border border-slate-200 p-5">
    <h3 className="text-sm font-medium text-slate-900 mb-4">{title}</h3>
    <div className="space-y-4 text-sm">{children}</div>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-xs text-slate-500 mb-1">{children}</label>
);

export default function PortalFormLeft() {
  return (
    <div className="space-y-4">
      <Section title="Basis-Informationen">
        <div>
          <Label>Subdomain</Label>
          <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600 font-mono">shopname.retouren-anmelden.de</div>
        </div>
        <div>
          <Label>Logo</Label>
          <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 h-28 flex items-center justify-center text-slate-500">Logo Upload (Platzhalter)</div>
        </div>
      </Section>

      <Section title="Design & Branding">
        <div>
          <Label>Farben</Label>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md border border-slate-200" style={{ backgroundColor: '#6D28D9' }} />
            <div className="h-8 w-8 rounded-md border border-slate-200 bg-slate-900" />
            <div className="h-8 w-8 rounded-md border border-slate-200 bg-slate-100" />
          </div>
        </div>
        <div>
          <Label>Hintergrundbild</Label>
          <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 h-28 flex items-center justify-center text-slate-500">Bild Upload (Platzhalter)</div>
        </div>
      </Section>
    </div>
  );
}