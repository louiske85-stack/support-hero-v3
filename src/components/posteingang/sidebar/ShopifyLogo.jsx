import React from 'react';

export default function ShopifyLogo({ size = 16 }) {
  return (
    <img
      src="https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/0efea3036_image.png"
      alt="Shopify"
      width={size}
      height={size}
      style={{ flexShrink: 0, objectFit: 'contain' }}
    />
  );
}