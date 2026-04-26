import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ReturnsHubSidebar from '@/components/returns/ReturnsHubSidebar';
import CommentsHubSidebar from '@/components/comments/CommentsHubSidebar';
import { cn } from '@/lib/utils';
import { Toaster } from 'sonner';
import { LanguageProvider } from '@/components/i18n/LanguageProvider';
import { OnboardingProvider } from '@/components/onboarding/OnboardingProvider';
import { ThemeProvider } from '@/components/ui/theme-provider';
import ThemeToggle from '@/components/layout/ThemeToggle';
import SetupWizard from '@/components/onboarding/SetupWizard';
import OnboardingTour from '@/components/onboarding/OnboardingTour';
import { useOnboarding } from '@/components/onboarding/OnboardingProvider';
import { AnimatePresence } from 'framer-motion';


function OnboardingWrapper() {
  return null;
}

const pageTitles = {
  Inbox: 'Support-Hero Inbox',
  SOPs: 'Standard Operating Procedures',
  TestPreview: 'Test & Preview',
  Integrations: 'Support-Hero Integrationen',
  Settings: 'Einstellungen',
  EmailDesign: 'E-Mail Design',
  Logs: 'Logs & History',
  Analytics: 'Analytics',
  ReturnsSheet: 'Retouren',
  EmailDetail: 'E-Mail Details',
  SOPEditor: 'SOP Editor',
  AIAgentPage: 'Einstellungen',
  ReturnsPortalDashboard: 'Retouren',
  ReturnsPortalSettings: 'Retouren',
  ReturnsSettingsOptions: 'Retouren',
  ReturnsSettingsCustomerFields: 'Retouren',
  ReturnsSettingsRestrictions: 'Retouren',
  ReturnsSettingsEmails: 'Retouren',
  ReturnsPortal: 'Retouren',
  Returns: 'Retouren',
  Retouren: 'Retouren',
  ReturnsAnalytics: 'Retouren',
  ReturnsSettings: 'Retouren',
  ReturnsSheet: 'Retouren',
  Comments: 'Kommentare',
};

// Pages that should render without layout (full-screen auth pages)
const fullScreenPages = ['Register', 'Login'];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = React.useState(null);
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Full-screen pages without layout
  if (fullScreenPages.includes(currentPageName)) {
    return (
      <ThemeProvider>
        <LanguageProvider>
          <Toaster position="bottom-right" />
          {children}
        </LanguageProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <LanguageProvider>
        <OnboardingProvider>
          <div className="min-h-screen" style={{ background: '#FFFFFF', display: 'flex' }}>
          {inIframe && (
            <style>{`
              /* Preview-safe: allow clicking through any full-screen overlay except our sidebar overlay */
              .fixed.inset-0:not(.b44-overlay) { pointer-events: none !important; }
            `}</style>
          )}
          <Toaster position="bottom-right" />
          <Sidebar currentPage={currentPageName} user={user} />
          {(typeof currentPageName === 'string' && currentPageName.startsWith('Returns')) && (
            <ReturnsHubSidebar />
          )}
          {(typeof currentPageName === 'string' && currentPageName.startsWith('Comments')) && (
            <CommentsHubSidebar />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', flex: 1, minWidth: 0 }}>
            <main
              className={cn(
                ((currentPageName === 'Inbox' || currentPageName === 'AIAgentPage' || currentPageName === 'Integrations' || currentPageName === 'Posteingang' || currentPageName === 'Supplier' || currentPageName === 'LiveChat' || currentPageName === 'Disputes')
                  || (typeof currentPageName === 'string' && currentPageName.startsWith('Returns'))
                  || (typeof currentPageName === 'string' && currentPageName.startsWith('Comments')))
                  ? 'p-0'
                  : 'p-6 md:p-8',
                'flex-1 min-h-0'
              )}
              style={
                (currentPageName === 'Integrations' || currentPageName === 'Posteingang' || currentPageName === 'LiveChat' || currentPageName === 'Disputes'
                  || (typeof currentPageName === 'string' && currentPageName.startsWith('Returns'))
                  || (typeof currentPageName === 'string' && currentPageName.startsWith('Comments')))
                  ? { background: '#FFFFFF' }
                  : undefined
              }
              role="main"
            >
              {children}
            </main>
            {!inIframe && <OnboardingWrapper />}
          </div>
          </div>
        </OnboardingProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}