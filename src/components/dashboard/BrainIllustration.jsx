import React from 'react';

const styles = `
@keyframes lift{0%,100%{transform:translateY(0)}35%{transform:translateY(-12px)}50%{transform:translateY(-12px)}85%{transform:translateY(0)}}
`;

export default function BrainIllustration() {
  const cx = 40;
  const headY = 16;
  const headR = 10;
  const bodyTop = headY + headR;
  const bodyBot = bodyTop + 18;
  const shoulderY = bodyTop + 3;

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(90deg, #F0FDF4 0%, #EEF2FF 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      <style>{styles}</style>

      <svg width="80" height="70" viewBox="0 0 80 70" fill="none">
        {/* Legs */}
        <line x1={cx} y1={bodyBot} x2={cx - 8} y2={bodyBot + 12} stroke="#374151" strokeWidth="2" strokeLinecap="round" />
        <line x1={cx} y1={bodyBot} x2={cx + 8} y2={bodyBot + 12} stroke="#374151" strokeWidth="2" strokeLinecap="round" />

        {/* Body */}
        <line x1={cx} y1={bodyTop} x2={cx} y2={bodyBot} stroke="#374151" strokeWidth="2" strokeLinecap="round" />

        {/* Lifting group */}
        <g style={{ animation: 'lift 2.4s ease-in-out infinite' }}>
          {/* Arms */}
          <line x1={cx} y1={shoulderY} x2={cx - 15} y2={shoulderY - 8} stroke="#374151" strokeWidth="2" strokeLinecap="round" />
          <line x1={cx} y1={shoulderY} x2={cx + 15} y2={shoulderY - 8} stroke="#374151" strokeWidth="2" strokeLinecap="round" />

          {/* Barbell bar */}
          <line x1={cx - 20} y1={shoulderY - 10} x2={cx + 20} y2={shoulderY - 10} stroke="#374151" strokeWidth="2.5" strokeLinecap="round" />

          {/* Left weight */}
          <rect x={cx - 25} y={shoulderY - 18} width="8" height="16" rx="2" fill="#6366F1" />

          {/* Right weight */}
          <rect x={cx + 17} y={shoulderY - 18} width="8" height="16" rx="2" fill="#6366F1" />
        </g>

        {/* Head */}
        <circle cx={cx} cy={headY} r={headR} fill="#6366F1" />
        <rect x={cx - 5} y={headY - 2} width="10" height="7" rx="1" fill="none" stroke="#fff" strokeWidth="1.2" />
        <path d={`M${cx - 5} ${headY - 1.5} L${cx} ${headY + 2} L${cx + 5} ${headY - 1.5}`} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}