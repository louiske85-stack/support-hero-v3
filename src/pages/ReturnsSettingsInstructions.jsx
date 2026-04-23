import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

/**
 * Anleitungen wurde in Portal-Texte integriert.
 * Alte Links leiten direkt auf die zusammengeführte Seite weiter.
 */
export default function ReturnsSettingsInstructions() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(createPageUrl('ReturnsSettingsLanguage'), { replace: true });
  }, [navigate]);
  return null;
}
