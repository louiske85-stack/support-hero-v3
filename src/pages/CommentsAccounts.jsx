import React from 'react';
import ComingSoonHubPage from '@/components/comments/rules/ComingSoonHubPage';

export default function CommentsAccounts() {
  return (
    <ComingSoonHubPage
      title="Verbundene Konten"
      subtitle="Verbinde Instagram, Facebook, TikTok und YouTube — von hier aus läuft die Comment-Synchronisation."
      plannedFeatures={[
        'OAuth-Verbindung zu Meta (Instagram + Facebook + Messenger)',
        'TikTok-Business-Account-Verbindung',
        'YouTube-Channel-Verbindung',
        'Pro Konto: aktive Channels (Comments / DMs / Mentions / Reviews) togglen',
        'Sync-Status & letzte Aktivität pro Konto',
        'Token-Refresh & Reauthentifizierung',
      ]}
    />
  );
}
