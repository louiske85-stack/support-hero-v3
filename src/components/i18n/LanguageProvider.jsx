import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { translations } from './translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('de');
  
  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: settings = [] } = useQuery({
    queryKey: ['globalSettings', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return base44.entities.GlobalSettings.filter({ created_by: user.email });
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (settings.length > 0 && settings[0].global_language) {
      setLanguage(settings[0].global_language);
    }
  }, [settings]);

  const t = translations[language] || translations.de;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}