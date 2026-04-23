import React, { useState, useEffect } from 'react';
import { Globe, Shield, RefreshCw, FileCode, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';
import { loadKBDomain, saveKBDomain } from '../widgetStore';
import { Section, Field, Toggle, InfoBanner, inputStyle } from './_shared.jsx';

const SYNC_SOURCES = [
  { key: 'none',       label: 'Kein Sync',      hint: 'Artikel nur in Support Hero pflegen' },
  { key: 'notion',     label: 'Notion',         hint: 'Automatisch aus Notion-Datenbank ziehen' },
  { key: 'gitbook',    label: 'GitBook',        hint: 'Aus GitBook-Space synchronisieren' },
  { key: 'readme',     label: 'ReadMe',         hint: 'Aus ReadMe-Projekt ziehen' },
  { key: 'confluence', label: 'Confluence',     hint: 'Atlassian Confluence als Quelle' },
];

const SYNC_INTERVALS = [
  { key: 'manual', label: 'Nur manuell' },
  { key: 'hourly', label: 'Stündlich' },
  { key: 'daily',  label: 'Täglich' },
  { key: 'weekly', label: 'Wöchentlich' },
];

export default function HelpcenterDomainTab({ onChange }) {
  const [d, setD] = useState(loadKBDomain());
  useEffect(() => { saveKBDomain(d); onChange?.(d); }, [d, onChange]);

  const set = (k, v) => setD(prev => ({ ...prev, [k]: v }));
  const setSync = (k, v) => setD(prev => ({ ...prev, topicSync: { ...prev.topicSync, [k]: v } }));
  const setSeo = (k, v) => setD(prev => ({ ...prev, seo: { ...prev.seo, [k]: v } }));

  const fullUrl = d.customDomain
    ? `https://${d.customDomain}`
    : `https://${d.subdomain}.supporthero.app`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <Section title="Öffentliches Help-Center">
        <InfoBanner icon={Globe}>
          Veröffentlichte Artikel sind auch als eigenes Help-Center im Web erreichbar — als SEO-Traffic-Quelle und Deeplink-Ziel aus E-Mails.
        </InfoBanner>
        <Field label="Subdomain" hint="Automatisch verfügbar, kein DNS nötig.">
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, maxWidth: 420 }}>
            <input
              value={d.subdomain}
              onChange={(e) => set('subdomain', e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase())}
              style={{ ...inputStyle, borderRadius: '6px 0 0 6px', fontFamily: 'monospace' }}
            />
            <span style={{
              height: 32, padding: '0 12px',
              border: '1px solid #E5E7EB', borderLeft: 'none',
              borderRadius: '0 6px 6px 0', background: '#FAFBFC',
              display: 'inline-flex', alignItems: 'center',
              fontSize: 12.5, color: '#64748B', fontFamily: 'monospace',
            }}>
              .supporthero.app
            </span>
          </div>
        </Field>

        <Field label="Custom Domain" hint="Eigene Domain — z.B. help.alovo.de. DNS-CNAME zeigt auf supporthero.app">
          <input
            value={d.customDomain}
            onChange={(e) => set('customDomain', e.target.value)}
            placeholder="help.deine-domain.de"
            style={{ ...inputStyle, fontFamily: 'monospace' }}
          />
        </Field>

        <Toggle
          label="SSL/HTTPS erzwingen"
          hint="Empfohlen — Let's-Encrypt-Zertifikat wird automatisch ausgestellt."
          value={d.sslEnabled}
          onChange={(v) => set('sslEnabled', v)}
        />
        <Toggle
          label="sitemap.xml generieren"
          hint="Für SEO-Crawling und Indexierung bei Google."
          value={d.sitemapEnabled}
          onChange={(v) => set('sitemapEnabled', v)}
        />

        <div style={{
          padding: '14px 16px', borderRadius: 10,
          background: '#F8F7FC', border: '1px solid rgba(100,92,255,0.2)',
          display: 'flex', alignItems: 'center', gap: 28,
        }}>
          <CheckCircle2 size={16} color="#645CFF" strokeWidth={2} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>Live unter</div>
            <a href={fullUrl} target="_blank" rel="noreferrer" style={{
              fontSize: 12.5, color: '#645CFF', textDecoration: 'none', fontFamily: 'monospace',
              display: 'inline-flex', alignItems: 'center', gap: 4,
            }}>
              {fullUrl} <ExternalLink size={11} strokeWidth={2} />
            </a>
          </div>
        </div>
      </Section>

      <Section title="Topic-Sync">
        <InfoBanner icon={RefreshCw}>
          Artikel aus einer externen Quelle importieren. Änderungen werden automatisch übernommen — Support Hero rendert + verwaltet die Darstellung.
        </InfoBanner>

        <Toggle
          label="Topic-Sync aktivieren"
          hint="Artikel werden regelmäßig aus der externen Quelle aktualisiert."
          value={d.topicSync.enabled}
          onChange={(v) => setSync('enabled', v)}
        />

        {d.topicSync.enabled && (
          <>
            <Field label="Quelle">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {SYNC_SOURCES.filter(s => s.key !== 'none').map(s => {
                  const active = d.topicSync.source === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setSync('source', s.key)}
                      className="sh-smooth"
                      style={{
                        padding: '10px 6px', borderRadius: 8,
                        border: `1px solid ${active ? '#645CFF' : '#E5E7EB'}`,
                        background: active ? '#F8F7FC' : '#FFFFFF',
                        cursor: 'pointer', fontFamily: 'inherit',
                        fontSize: 12, fontWeight: active ? 600 : 500,
                        color: active ? '#645CFF' : '#334155',
                      }}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="API-Key / Token" hint="Wird verschlüsselt gespeichert. Berechtigung: Nur Lesen.">
              <input
                type="password"
                value={d.topicSync.apiKey}
                onChange={(e) => setSync('apiKey', e.target.value)}
                placeholder="sk_live_…"
                style={{ ...inputStyle, fontFamily: 'monospace' }}
              />
            </Field>

            <Field label="Sync-Intervall">
              <select value={d.topicSync.syncInterval} onChange={(e) => setSync('syncInterval', e.target.value)} style={{ ...inputStyle, cursor: 'pointer', maxWidth: 200 }}>
                {SYNC_INTERVALS.map(i => <option key={i.key} value={i.key}>{i.label}</option>)}
              </select>
            </Field>

            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 14px', borderRadius: 10,
              background: '#FAFBFC', border: '1px solid #F1F5F9',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                <AlertCircle size={14} color="#64748B" strokeWidth={1.9} />
                <div style={{ fontSize: 12, color: '#475569' }}>
                  Letzter Sync: <strong>{d.topicSync.lastSync ? new Date(d.topicSync.lastSync).toLocaleString('de-DE') : 'Noch nie'}</strong>
                </div>
              </div>
              <button
                onClick={() => setSync('lastSync', new Date().toISOString())}
                className="sh-smooth"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 6,
                  background: '#FFFFFF', border: '1px solid #E5E7EB',
                  cursor: 'pointer', fontWeight: 500, fontSize: 12, fontFamily: 'inherit',
                  color: '#334155',
                }}
              >
                <RefreshCw size={11} strokeWidth={2} /> Jetzt syncen
              </button>
            </div>
          </>
        )}
      </Section>

      <Section title="SEO">
        <Field label="Meta-Title" hint="Zeigt in Browser-Tab und Google-Suche.">
          <input value={d.seo.metaTitle} onChange={(e) => setSeo('metaTitle', e.target.value)} style={inputStyle} />
        </Field>
        <Field label="Meta-Description" hint="Max ~160 Zeichen für Google-Snippet.">
          <textarea
            value={d.seo.metaDescription}
            onChange={(e) => setSeo('metaDescription', e.target.value)}
            rows={2}
            maxLength={200}
            style={{ ...inputStyle, height: 'auto', padding: '8px 10px', resize: 'vertical', lineHeight: 1.5 }}
          />
        </Field>
        <Field label="Open-Graph-Bild URL" hint="Zeigt beim Teilen auf Social-Media. 1200×630px empfohlen.">
          <input
            value={d.seo.ogImage}
            onChange={(e) => setSeo('ogImage', e.target.value)}
            placeholder="https://cdn.deine-domain.de/og-help.jpg"
            style={inputStyle}
          />
        </Field>
      </Section>
    </div>
  );
}
