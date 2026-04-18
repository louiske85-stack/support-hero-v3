import React, { useState } from 'react';
import { ChevronDown, ChevronRight, BarChart3 } from 'lucide-react';
import pl from '@/lib/pluralize';

const row = { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 };
const label = { color: '#64748B' };
const value = { color: '#1E293B', fontWeight: 500 };
const divider = { borderTop: '1px solid #F1F5F9', margin: '6px 0' };

export default function CrawlStatsPanel({ stats, scannedDomains }) {
  const [open, setOpen] = useState(false);
  if (!stats) return null;

  return (
    <div style={{ background: '#FFF', border: '1px solid #E2E8F0', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '14px 24px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#1E293B' }}
      >
        <BarChart3 size={14} color="#94A3B8" />
        Scan-Details
        <span style={{ marginLeft: 'auto', color: '#94A3B8' }}>
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>
      </button>
      {open && (
        <div style={{ padding: '0 24px 16px' }}>
          <div style={row}>
            <span style={label}>Sitemap gefunden</span>
            <span style={value}>{stats.sitemap_found ? 'Ja' : 'Nein'}{stats.sitemap_url ? ` · ${stats.sitemap_url}` : ''}</span>
          </div>
          {stats.sitemap_count > 0 && (
            <div style={row}>
              <span style={label}>URLs aus Sitemap</span>
              <span style={value}>{stats.sitemap_count}</span>
            </div>
          )}
          {stats.link_crawl_count > 0 && (
            <div style={row}>
              <span style={label}>URLs aus Link-Crawl</span>
              <span style={value}>{stats.link_crawl_count}</span>
            </div>
          )}
          <div style={row}>
            <span style={label}>Gesamt URLs entdeckt</span>
            <span style={value}>{stats.total_urls_discovered || 0}</span>
          </div>
          <div style={divider} />
          <div style={row}>
            <span style={label}>Erfolgreich gescannt</span>
            <span style={{ ...value, color: '#16A34A' }}>{stats.pages_extracted || 0}</span>
          </div>
          <div style={row}>
            <span style={label}>Übersprungen (zu wenig Inhalt)</span>
            <span style={value}>{stats.pages_skipped || 0}</span>
          </div>
          {(stats.pages_no_qa || 0) > 0 && (
            <div style={row}>
              <span style={label}>Keine Q&A extrahiert</span>
              <span style={value}>{stats.pages_no_qa}</span>
            </div>
          )}
          <div style={row}>
            <span style={label}>Fehlgeschlagen</span>
            <span style={{ ...value, color: (stats.pages_failed || 0) > 0 ? '#EF4444' : '#1E293B' }}>{stats.pages_failed || 0}</span>
          </div>
          <div style={divider} />
          <div style={row}>
            <span style={label}>Gesamt Q&A extrahiert</span>
            <span style={{ ...value, color: '#645CFF' }}>{stats.total_qa_pairs || 0}</span>
          </div>
          <div style={row}>
            <span style={label}>Durchschnitt Q&A pro Seite</span>
            <span style={value}>{stats.avg_qa_per_page || '—'}</span>
          </div>
          {stats.previous_qa_count > 0 && (
            <div style={row}>
              <span style={label}>Vorheriger Scan</span>
              <span style={value}>{pl(stats.previous_qa_count, 'Q&A-Paar', 'Q&A-Paare')}</span>
            </div>
          )}
          {scannedDomains && scannedDomains.length > 0 && (
            <>
              <div style={divider} />
              <div style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4, marginBottom: 6 }}>Domains</div>
              {scannedDomains.map(d => (
                <div key={d.domain} style={{ ...row, paddingLeft: 8 }}>
                  <span style={label}>{d.domain}{d.is_main ? ' (Haupt)' : ''}</span>
                  <span style={value}>{pl(d.page_count, 'Seite', 'Seiten')} · {pl(d.qa_count, 'Q&A-Paar', 'Q&A-Paare')}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}