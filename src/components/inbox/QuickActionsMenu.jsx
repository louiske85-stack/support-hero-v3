import React, { useEffect } from 'react';
import { toast } from 'sonner';

export default function QuickActionsMenu({ 
  emails, 
  selectedEmail, 
  onSelectEmail,
  onRefresh 
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      const currentIndex = emails.findIndex(email => email.id === selectedEmail?.id);

      switch(e.key) {
        case 'j': // Next email
          e.preventDefault();
          if (currentIndex < emails.length - 1) {
            onSelectEmail(emails[currentIndex + 1]);
          }
          break;
        
        case 'k': // Previous email
          e.preventDefault();
          if (currentIndex > 0) {
            onSelectEmail(emails[currentIndex - 1]);
          }
          break;
        
        case 'r': // Refresh
          if (e.metaKey || e.ctrlKey) {
            e.preventDefault();
            onRefresh();
            toast.success('Emails werden aktualisiert...');
          }
          break;
        
        case 'Escape': // Clear selection
          e.preventDefault();
          onSelectEmail(null);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [emails, selectedEmail, onSelectEmail, onRefresh]);

  return null; // This is a headless component
}