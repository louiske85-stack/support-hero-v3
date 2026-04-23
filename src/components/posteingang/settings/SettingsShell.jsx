import React from 'react';
import { X } from 'lucide-react';

// Gemeinsame Shell für alle Settings-Tabs: Header mit Title + Description,
// scrollbarer Content-Bereich. Jeder Tab rendert seinen Content als Children.
export default function SettingsShell({ title, description, children, headerExtra }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{
        padding: '20px 28px 16px',
        borderBottom: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16,
      }}>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#0F172A', margin: 0, lineHeight: 1.3 }}>{title}</h2>
          {description && (
            <p style={{ fontSize: 12.5, color: '#64748B', margin: '4px 0 0', lineHeight: 1.5 }}>{description}</p>
          )}
        </div>
        {headerExtra}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px 32px' }}>
        {children}
      </div>
    </div>
  );
}

export function SectionGroup({ title, hint, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: '#6B7280',
        textTransform: 'uppercase', letterSpacing: '.05em',
        marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #F1F5F9',
      }}>{title}</div>
      {hint && <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 12, lineHeight: 1.5 }}>{hint}</div>}
      {children}
    </div>
  );
}

export function ToggleRow({ label, hint, value, onChange }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '10px 0', borderBottom: '1px solid #F1F5F9',
    }}>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 32, height: 18, borderRadius: 999, flexShrink: 0,
          background: value ? '#645CFF' : '#CBD5E1',
          position: 'relative', border: 'none', cursor: 'pointer',
          transition: 'background 150ms', marginTop: 2,
        }}>
        <span style={{
          position: 'absolute', top: 2, left: value ? 16 : 2,
          width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
          transition: 'left 150ms', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
        }} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: '#334155', fontWeight: 500 }}>{label}</div>
        {hint && <div style={{ fontSize: 11.5, color: '#94A3B8', marginTop: 2, lineHeight: 1.4 }}>{hint}</div>}
      </div>
    </div>
  );
}

export const inputStyle = {
  height: 32, padding: '0 10px',
  border: '1px solid #E5E7EB', borderRadius: 6,
  fontSize: 12.5, color: '#334155', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  background: '#FFFFFF', width: '100%',
};

export function Label({ children }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: '#6B7280',
      textTransform: 'uppercase', letterSpacing: '.05em',
      marginBottom: 6,
    }}>{children}</div>
  );
}

export function PrimaryBtn({ children, onClick, size = 'md', disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        height: size === 'sm' ? 28 : 32,
        padding: size === 'sm' ? '0 10px' : '0 14px',
        border: 'none', borderRadius: 6,
        background: disabled ? '#CBD5E1' : '#645CFF',
        color: '#FFFFFF',
        fontSize: size === 'sm' ? 12 : 12.5, fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
      }}>{children}</button>
  );
}

export function GhostBtn({ children, onClick, size = 'md' }) {
  const [hov, setHov] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        height: size === 'sm' ? 28 : 32,
        padding: size === 'sm' ? '0 10px' : '0 14px',
        border: '1px solid #E5E7EB', borderRadius: 6,
        background: hov ? '#F8FAFC' : '#FFFFFF',
        color: '#475569',
        fontSize: size === 'sm' ? 12 : 12.5, fontWeight: 500,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5,
      }}>{children}</button>
  );
}
