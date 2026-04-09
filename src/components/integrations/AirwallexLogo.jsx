import React from 'react';

const AIRWALLEX_LOGO_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/480446278_Airwallex_idR0x8_uVs_1.png';

export default function AirwallexLogo({ className }) {
  return (
    <img
      src={AIRWALLEX_LOGO_URL}
      alt="Airwallex"
      className={(className ? className + ' ' : '') + 'object-contain'}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}