import React, { useState } from 'react';
import { Mail } from 'lucide-react';

// Gmail PNG loader: primary src "/logos/gmail.png", remote srcSet fallback, then icon fallback
export default function GmailLogo({ className }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <Mail className={className || 'h-5 w-5 text-slate-700'} />;
  return (
    <img
      src="/logos/gmail.png"
      srcSet="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/e89f69cd2_Gmail_idrA5FDGTH_1.png 1x"
      alt="Gmail"
      className={className || 'h-7 w-7 object-contain'}
      onError={() => setBroken(true)}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}