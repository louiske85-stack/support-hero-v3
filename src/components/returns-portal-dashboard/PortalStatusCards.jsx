import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Palette, Link, ShieldCheck } from 'lucide-react';

function NeutralBadge({ children }) {
  return (
    <Badge variant="outline" className="gap-2 text-slate-700 border-slate-200 bg-white">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      {children}
    </Badge>
  );
}

function Item({ title, value, Icon }) {
  return (
    <Card className="rounded-xl border-slate-200 shadow-sm hover:border-violet-300/60 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-xs uppercase tracking-wide text-slate-500">{title}</CardTitle>
          <div className="h-8 w-8 rounded-full bg-white text-slate-500 flex items-center justify-center border border-slate-200">
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-slate-900">{value}</div>
      </CardContent>
    </Card>
  );
}

export default function PortalStatusCards({ portal }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Item
        title="Portal Status"
        Icon={ShieldCheck}
        value={<NeutralBadge>{portal.portal_enabled ? 'Aktiv' : 'Inaktiv'}</NeutralBadge>}
      />
      <Item
        title="Subdomain"
        Icon={Globe}
        value={<span className="font-medium">{portal.subdomain}.retoure-anmelden.de</span>}
      />
      <Item
        title="Branding"
        Icon={Palette}
        value={<span className="text-slate-800">{portal.branding_status === 'configured' ? 'Konfiguriert' : 'Fehlt'}</span>}
      />
      <Item
        title="Shopify Verbindung"
        Icon={Link}
        value={<span className="text-slate-800">{portal.connections.shopify === 'connected' ? 'Verbunden' : 'Nicht verbunden'}</span>}
      />
    </div>
  );
}