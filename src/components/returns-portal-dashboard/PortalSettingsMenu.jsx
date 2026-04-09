import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronRight, Settings, ClipboardList, Shield, GitBranch, Gift, Mail, Truck, Globe, BookOpen } from 'lucide-react';

export default function PortalSettingsMenu({ onOpen }) {
  const items = [
    { key: 'kundenoptionen', title: 'Kundenoptionen', desc: 'Optionen für Umtausch und Gutschrift.', Icon: Settings },
    { key: 'kundenangaben', title: 'Kundenangaben', desc: 'Gründe, Zustand, Fotos.', Icon: ClipboardList },
    { key: 'einschraenkungen', title: 'Einschränkungen', desc: 'Blocklisten & Sperrungen.', Icon: Shield },
    { key: 'regeln', title: 'Regeln', desc: 'Automatisierung & Bedingungen.', Icon: GitBranch },
    { key: 'lco', title: 'Last-Chance Angebote', desc: 'Rabatte oder Behalten.', Icon: Gift },
    { key: 'emails', title: 'E-Mail-Vorlagen', desc: 'Benachrichtigungen.', Icon: Mail },
    { key: 'versand', title: 'Versand', desc: 'Labels & Adressen.', Icon: Truck },
    { key: 'sprache', title: 'Sprache', desc: 'Übersetzungen & i18n.', Icon: Globe },
    { key: 'anleitungen', title: 'Anleitungen', desc: 'Nächste Schritte & Infos.', Icon: BookOpen },
  ];

  return (
    <div className="grid grid-cols-1 gap-3">
      {items.map(({ key, title, desc, Icon }) => (
        <Card key={key} onClick={() => onOpen?.(key)} className="cursor-pointer rounded-xl border-slate-200 hover:border-violet-300/60 transition-colors">
          <CardHeader className="flex flex-row items-start justify-between pb-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-500 flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-base font-semibold text-slate-900">{title}</CardTitle>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300" />
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-slate-600 mb-2">{desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}