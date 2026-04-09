import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket, X, Globe, Mail, FileText, BarChart } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function WelcomeModal({ onStart, onDismiss }) {
  const [selectedLanguage, setSelectedLanguage] = useState('de');
  const [saving, setSaving] = useState(false);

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
      setSelectedLanguage(settings[0].global_language);
    }
  }, [settings]);

  const handleStartTour = async () => {
    setSaving(true);
    try {
      if (user && settings.length > 0) {
        await base44.entities.GlobalSettings.update(settings[0].id, {
          global_language: selectedLanguage
        });
      } else if (user) {
        await base44.entities.GlobalSettings.create({
          workspace_id: user.email,
          global_language: selectedLanguage
        });
      }
      await onStart();
    } catch (error) {
      console.error('Error saving language:', error);
      await onStart();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9998] flex items-center justify-center p-4"
        onClick={onDismiss}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="fixed z-[9999] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg px-4"
      >
        <Card className="shadow-2xl border-2 border-blue-500/30 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
          
          <CardHeader className="relative pb-4 pt-6">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 h-7 w-7 hover:bg-slate-100"
              onClick={onDismiss}
            >
              <X className="w-4 h-4 text-slate-500" />
            </Button>
            
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Rocket className="w-10 h-10 text-white" />
            </div>
            
            <CardTitle className="text-center text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Willkommen bei Support-Hero!
            </CardTitle>
            
            <p className="text-center text-slate-600 mt-2 text-sm">
              Dein KI-gestützter Kundensupport-Assistent
            </p>
          </CardHeader>

          <CardContent className="space-y-5 pb-6">
            {/* Language Selection */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                <Globe className="w-5 h-5 text-blue-600" />
                Wähle deine Sprache
              </label>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-full bg-white border-blue-300 h-11 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="de" className="text-base">🇩🇪 Deutsch</SelectItem>
                  <SelectItem value="en" className="text-base">🇬🇧 English</SelectItem>
                  <SelectItem value="es" className="text-base">🇪🇸 Español</SelectItem>
                  <SelectItem value="fr" className="text-base">🇫🇷 Français</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tour Description */}
            <div className="text-center py-2">
              <p className="text-slate-700 font-medium mb-4">
                Lass uns eine kurze Tour machen! Wir zeigen dir:
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-4 p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-slate-900 text-sm">E-Mail-Integration</p>
                    <p className="text-xs text-slate-600">Gmail oder Outlook verbinden</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-slate-900 text-sm">SOPs erstellen</p>
                    <p className="text-xs text-slate-600">KI-Regeln für Kundenanfragen</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BarChart className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-slate-900 text-sm">Dashboard & Analytics</p>
                    <p className="text-xs text-slate-600">Performance im Überblick</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-3">
              <Button
                className="w-full h-12 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all text-base"
                onClick={handleStartTour}
                disabled={saving}
              >
                <Rocket className="w-5 h-5 mr-2" />
                {saving ? 'Wird vorbereitet...' : 'Tour starten (2 Minuten)'}
              </Button>
              
              <Button
                variant="ghost"
                className="w-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-11"
                onClick={onDismiss}
              >
                Später erkunden
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}