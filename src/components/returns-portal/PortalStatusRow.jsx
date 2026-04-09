import React from "react";
import { Power, Globe, Palette, Link as LinkIcon } from "lucide-react";

const Card = ({ icon: Icon, title, children }) => (
  <div className="bg-white rounded-xl border border-slate-200 p-4">
    <div className="flex items-start gap-3">
      <div className="h-8 w-8 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center">
        <Icon className="h-4 w-4" />
      </div>
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
        <div className="text-sm text-slate-900">{children}</div>
      </div>
    </div>
  </div>
);

export default function PortalStatusRow() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
      <Card icon={Power} title="Portal Status">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Aktiv</span>
        </span>
      </Card>
      <Card icon={Globe} title="Subdomain">
        <span className="font-mono text-slate-700">shopname.retouren-anmelden.de</span>
      </Card>
      <Card icon={Palette} title="Branding">
        Konfiguriert
      </Card>
      <Card icon={LinkIcon} title="Shopify Verbindung">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Verbunden</span>
        </span>
      </Card>
    </div>
  );
}