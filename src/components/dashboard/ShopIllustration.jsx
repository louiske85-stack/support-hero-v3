import React from 'react';

const styles = `
@keyframes pkg1{0%{transform:translateX(0);opacity:0}5%{opacity:1}85%{opacity:1}100%{transform:translateX(110px);opacity:0}}
@keyframes dashScroll{from{stroke-dashoffset:0}to{stroke-dashoffset:-16}}
`;

function Pkg({ label, delay }) {
  return (
    <div style={{
      position: 'absolute', left: 28, top: -7,
      width: 30, height: 14, background: '#FFFFFF',
      border: '1px solid #F3F4F6', borderRadius: 3,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 6, fontWeight: 500, color: '#B0B6C0', fontFamily: 'Inter, sans-serif',
      letterSpacing: 0.2,
      animation: `pkg1 4.5s ease-in-out ${delay}s infinite`,
      opacity: 0,
      boxShadow: '0 0.5px 1px rgba(0,0,0,0.04)',
    }}>
      {label}
    </div>
  );
}

export default function ShopIllustration() {
  return (
    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #F0FDF4 0%, #EEF2FF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <style>{styles}</style>
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        {/* Shopify logo */}
        <div style={{ flexShrink: 0, zIndex: 2 }}>
          <svg width="32" height="36" viewBox="0 0 109 124" fill="none">
            <path d="M95.8 23.4c-.1-.6-.6-1-1.1-1-.5 0-10.2-1.5-10.2-1.5s-6.8-6.7-7.5-7.4c-.7-.7-2.1-.5-2.6-.3-.1 0-1.4.4-3.6 1.1-2.1-6.2-5.9-11.8-12.5-11.8h-.6C55.9.5 53.7 0 51.8 0 35.5 0 27.6 20 25.1 30.2c-6.4 2-11 3.4-11.5 3.6-3.6 1.1-3.7 1.2-4.2 4.6C9 41 0 111.5 0 111.5l75.6 13 34.3-8.5S95.9 24 95.8 23.4zM67.4 16.3l-5.8 1.8c0-3.1-.4-7.5-1.8-11.2 4.4.9 6.6 5.8 7.6 9.4zm-9.8 3c-3.9 1.2-8.2 2.5-12.5 3.9 2.4-9.2 7-13.7 11-15.4 1.5 3.3 1.5 8.2 1.5 11.5zm-8-17.6c.7 0 1.3.3 2 .7-5.2 2.5-10.8 8.7-13.2 21.2l-9.9 3.1C31.2 17.7 37.5 1.7 49.6 1.7z" fill="#95BF47"/>
            <path d="M94.7 22.4c-.5 0-10.2-1.5-10.2-1.5s-6.8-6.7-7.5-7.4c-.3-.3-.6-.4-1-.4l-4.7 95.9 34.3-8.5S95.9 24 95.8 23.4c-.1-.6-.6-1-1.1-1z" fill="#5E8E3E"/>
            <path d="M58.4 39.2l-4.8 14.3s-4.2-2.2-9.3-2.2c-7.5 0-7.9 4.7-7.9 5.9 0 6.5 16.9 9 16.9 24.2 0 12-7.6 19.7-17.8 19.7-12.3 0-18.5-7.6-18.5-7.6l3.3-10.8s6.5 5.5 11.9 5.5c3.5 0 5-2.8 5-4.8 0-8.5-13.9-8.8-13.9-22.8C23.3 48.7 32 37 46.4 37c5.5 0 12 2.2 12 2.2z" fill="#fff"/>
          </svg>
        </div>

        {/* Conveyor belt */}
        <div style={{ position: 'relative', width: 140, height: 2, margin: '0 12px' }}>
          <svg width="140" height="2" style={{ position: 'absolute', top: 0, left: 0 }}>
            <line x1="0" y1="1" x2="140" y2="1" stroke="#D1D5DB" strokeWidth="1.5" strokeDasharray="4 4" style={{ animation: 'dashScroll 1.5s linear infinite' }} />
          </svg>
          <Pkg label="#3245" delay={0} />
          <Pkg label="#3246" delay={1.5} />
          <Pkg label="#3247" delay={3} />
        </div>

        {/* SupportHero logo */}
        <div style={{ flexShrink: 0, zIndex: 2, width: 24, height: 24, borderRadius: 6, overflow: 'hidden' }}>
          <img src="https://media.base44.com/images/public/69b7d671fa508b29e944fdb4/efbb796bf_image.png" alt="SH" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      </div>
    </div>
  );
}