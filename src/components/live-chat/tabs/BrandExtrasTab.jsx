import React, { useState, useEffect } from 'react';
import { Instagram, Facebook, Youtube, Globe, Zap, Hash, Link2, Trash2, Plus } from 'lucide-react';
import { loadBrandExtras, saveBrandExtras } from '../widgetStore';
import { Section, Field, Toggle, InfoBanner, inputStyle } from './_shared.jsx';

const SOCIAL_TYPES = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram,   placeholder: 'https://instagram.com/…' },
  { key: 'facebook',  label: 'Facebook',  Icon: Facebook,    placeholder: 'https://facebook.com/…' },
  { key: 'tiktok',    label: 'TikTok',    Icon: Hash,         placeholder: 'https://tiktok.com/@…' },
  { key: 'youtube',   label: 'YouTube',   Icon: Youtube,     placeholder: 'https://youtube.com/@…' },
  { key: 'website',   label: 'Website',   Icon: Globe,       placeholder: 'https://deine-domain.de' },
  { key: 'custom',    label: 'Eigener',   Icon: Link2,       placeholder: 'https://…' },
];

export default function BrandExtrasTab({ onChange }) {
  const [bx, setBx] = useState(loadBrandExtras());
  useEffect(() => {
    saveBrandExtras(bx);
    try { window.dispatchEvent(new CustomEvent('sh:brand-extras:updated')); } catch {}
    onChange?.(bx);
  }, [bx, onChange]);

  const setLauncher = (k, v) => setBx(prev => ({ ...prev, customLauncher: { ...prev.customLauncher, [k]: v } }));
  const updateLink = (id, patch) => setBx(prev => ({
    ...prev, socialLinks: prev.socialLinks.map(l => l.id === id ? { ...l, ...patch } : l),
  }));
  const addLink = () => setBx(prev => ({
    ...prev,
    socialLinks: [...prev.socialLinks, { id: `sl${Date.now()}`, type: 'custom', url: '', enabled: true }],
  }));
  const removeLink = (id) => setBx(prev => ({ ...prev, socialLinks: prev.socialLinks.filter(l => l.id !== id) }));

  const launcher = bx.customLauncher;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <Section title="Social Media & Links" icon={Globe} hint="Deine Kanäle im Widget-Footer. Master-Toggle schaltet den ganzen Social-Bar an/aus.">
        <Toggle
          label="Social Media Links anzeigen"
          hint="Wenn aus, wird der Social-Bar im Widget-Footer komplett ausgeblendet — auch wenn einzelne Links aktiviert sind."
          value={bx.socialEnabled !== false}
          onChange={(v) => setBx(prev => ({ ...prev, socialEnabled: v }))}
        />
        {bx.socialEnabled !== false && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {bx.socialLinks.map(link => {
            const type = SOCIAL_TYPES.find(t => t.key === link.type) || SOCIAL_TYPES[5];
            const Icon = type.Icon;
            return (
              <div key={link.id} className="sh-smooth" style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 10,
                border: '1px solid #E5E7EB', background: '#FFFFFF',
              }}>
                <button
                  onClick={() => updateLink(link.id, { enabled: !link.enabled })}
                  className="sh-smooth"
                  style={{
                    width: 32, height: 18, borderRadius: 999, flexShrink: 0,
                    background: link.enabled ? '#645CFF' : '#CBD5E1',
                    position: 'relative', border: 'none', cursor: 'pointer',
                  }}
                >
                  <span style={{
                    position: 'absolute', top: 2, left: link.enabled ? 16 : 2,
                    width: 14, height: 14, borderRadius: '50%', background: '#FFFFFF',
                    transition: 'left 150ms ease', boxShadow: '0 1px 2px rgba(15,23,42,0.15)',
                  }} />
                </button>
                <span style={{
                  width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: '#F1F5F9', color: '#475569',
                }}>
                  <Icon size={14} strokeWidth={1.9} />
                </span>
                <select
                  value={link.type}
                  onChange={(e) => updateLink(link.id, { type: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer', width: 120, flexShrink: 0 }}
                >
                  {SOCIAL_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                </select>
                <input
                  value={link.url}
                  onChange={(e) => updateLink(link.id, { url: e.target.value })}
                  placeholder={type.placeholder}
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button
                  onClick={() => removeLink(link.id)}
                  className="sh-smooth"
                  style={{
                    width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                    background: '#FFFFFF', border: '1px solid #E5E7EB', cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    color: '#94A3B8',
                  }}
                  title="Löschen"
                >
                  <Trash2 size={13} strokeWidth={1.9} />
                </button>
              </div>
            );
          })}
          <button
            onClick={addLink}
            className="sh-smooth"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '9px 14px', borderRadius: 8,
              border: '1px dashed #CBD5E1', background: '#FFFFFF',
              cursor: 'pointer', color: '#645CFF', fontWeight: 600, fontSize: 12.5,
              fontFamily: 'inherit', marginTop: 4, alignSelf: 'flex-start',
            }}
          >
            <Plus size={14} strokeWidth={2.2} /> Link hinzufügen
          </button>
        </div>
        )}
      </Section>

      <Section title="Custom Launcher" icon={Zap} hint="Öffne das Widget aus einem Link oder Button auf deiner Seite.">
        <InfoBanner icon={Zap}>
          Öffne das Widget über einen beliebigen Button oder Link auf deiner Webseite — z.B. dein "Hilfe"-Menu oder einen "Kontakt"-Link im Footer. Nutze einen CSS-Selector.
        </InfoBanner>

        <Toggle
          label="Custom Launcher aktivieren"
          hint="Wenn aus, öffnet das Widget nur über den Standard-Bubble-Button."
          value={launcher.enabled}
          onChange={(v) => setLauncher('enabled', v)}
        />

        {launcher.enabled && (
          <>
            <Field label="CSS-Selector" hint='Das Widget öffnet sich bei Klick auf dieses Element. Beispiele: "#open-chat", ".help-button", "a[href=\"/hilfe\"]"'>
              <input
                value={launcher.selector}
                onChange={(e) => setLauncher('selector', e.target.value)}
                placeholder="#open-chat"
                style={{ ...inputStyle, fontFamily: 'monospace' }}
              />
            </Field>

            <Toggle
              label="Beim Seitenaufruf automatisch öffnen"
              hint="Widget öffnet sofort beim Laden — gut für Landing-Pages."
              value={launcher.openOnLoad}
              onChange={(v) => setLauncher('openOnLoad', v)}
            />

            <Toggle
              label="Auto-Greeting nach Verweildauer"
              hint="Das Widget öffnet sich automatisch mit einer Begrüßung, wenn der Besucher lange auf der Seite bleibt."
              value={launcher.autoGreet}
              onChange={(v) => setLauncher('autoGreet', v)}
            />

            {launcher.autoGreet && (
              <>
                <Field label="Verzögerung" hint="Nach wie vielen Sekunden das Greeting erscheinen soll.">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 280 }}>
                    <input
                      type="range" min={3} max={60} step={1}
                      value={launcher.greetDelay}
                      onChange={(e) => setLauncher('greetDelay', Number(e.target.value))}
                      style={{ flex: 1, accentColor: '#645CFF' }}
                    />
                    <div style={{ width: 70, textAlign: 'right', fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>
                      {launcher.greetDelay} Sek.
                    </div>
                  </div>
                </Field>
                <Field label="Greeting-Nachricht">
                  <textarea
                    value={launcher.greetMessage}
                    onChange={(e) => setLauncher('greetMessage', e.target.value)}
                    rows={2}
                    style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
                  />
                </Field>
              </>
            )}
          </>
        )}
      </Section>
    </div>
  );
}
