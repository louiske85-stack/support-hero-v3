import React from 'react';
import SettingsSubTabs from '@/components/settings/SettingsSubTabs.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function Profile() {
  return (
    <div className="max-w-4xl space-y-6 pb-12">
      <div className="mt-4">
        <SettingsSubTabs activeKey="profile" />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Mein Profil</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Profileinstellungen folgen.
        </CardContent>
      </Card>
    </div>
  );
}