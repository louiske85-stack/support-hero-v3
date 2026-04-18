import React from 'react';

const SHOPIFY_LOGO_URL = 'https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/0efea3036_image.png';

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