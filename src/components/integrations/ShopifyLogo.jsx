import React from 'react';

const SHOPIFY_LOGO_URL = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/c5c104205_image.png';

export default function ShopifyLogo({ className }) {
  return (
    <img
      src={SHOPIFY_LOGO_URL}
      alt="Shopify"
      className={(className ? className + ' ' : '') + 'object-contain'}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}