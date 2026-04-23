import React, { useState, useEffect } from 'react';
import {
  Monitor, Smartphone, ExternalLink, ChevronLeft,
  Lock, Signal, Wifi, Battery, RotateCw, Globe,
} from 'lucide-react';
import PortalPreviewContent from '@/components/returns-portal/PortalPreviewContent';

/**
 * Sticky Live-Preview für Retouren-Einstellungsseiten.
 *
 * Ersetzt die alte inline-PreviewSection. Zeigt das Portal entweder im
 * Mac-Browser-Chrome (Desktop) oder im iPhone-Frame (Mobile), mit
 * Step-Navigator + Live-Pulse-Indikator.
 *
 * Props:
 *   options, creditOptions  → werden 1:1 an PortalPreviewContent durchgereicht
 *   branding                → brandName / primaryColor / backgroundStyle / logoPreview / impressum / datenschutz / widerruf / shopDomain / portalPath
 *   stepNames               → Array<string> mit Step-Labels (erforderlich, mind. 1)
 *   previewStep / onPreviewStepChange  → controlled state 1-based
 *   lastUpdatedAt           → Zeitstempel, der eine kurze Live-Animation triggert
 */
export default function PortalLivePreview({
  options,
  creditOptions,
  branding = {},
  stepNames = ['Vorschau'],
  previewStep = 1,
  onPreviewStepChange = () => {},
  lastUpdatedAt,
}) {
  const [device, setDevice] = useState('desktop');
  const [pulseActive, setPulseActive] = useState(false);

  // Wenn sich die Step-Liste verkürzt, den aktuellen Step zurückziehen.
  useEffect(() => {
    if (previewStep > stepNames.length) {
      onPreviewStepChange(stepNames.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepNames.length]);

  // Pulse indicator
  useEffect(() => {
    if (!lastUpdatedAt) return;
    setPulseActive(true);
    const id = setTimeout(() => setPulseActive(false), 1400);
    return () => clearTimeout(id);
  }, [lastUpdatedAt]);

  const goPrev = () => onPreviewStepChange(Math.max(1, previewStep - 1));
  const goNext = () => onPreviewStepChange(Math.min(stepNames.length, previewStep + 1));

  return (
    <div
      style={{
        alignSelf: 'flex-start',
        minHeight: 720,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          height: 38,
          padding: '0 10px',
          background: '#FFFFFF',
          border: '1px solid rgba(226,232,240,0.8)',
          borderRadius: 10,
          flexShrink: 0,
        }}
      >
        {/* Live pulse */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 11,
            fontWeight: 500,
            color: '#64748B',
          }}
        >
          <span
            style={{
              position: 'relative',
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: pulseActive ? '#10B981' : '#A7F3D0',
              boxShadow: pulseActive
                ? '0 0 0 3px rgba(16,185,129,0.15)'
                : '0 0 0 0 rgba(16,185,129,0)',
              transition: 'background 150ms ease, box-shadow 300ms ease',
            }}
          />
          Live
        </div>

        {/* Step navigator */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            flex: 1,
            justifyContent: 'center',
            minWidth: 0,
          }}
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={previewStep === 1}
            title="Vorheriger Schritt"
            style={{
              width: 22, height: 22,
              border: 'none', borderRadius: 5,
              cursor: previewStep === 1 ? 'default' : 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent',
              color: previewStep === 1 ? '#CBD5E1' : '#64748B',
              transition: 'background 100ms ease',
            }}
            onMouseEnter={(e) => { if (previewStep !== 1) e.currentTarget.style.background = '#F1F5F9'; }}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={13} strokeWidth={1.8} />
          </button>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'baseline',
              gap: 6,
              fontSize: 11.5, fontWeight: 500,
              color: '#334155',
              minWidth: 140,
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: 10.5, color: '#94A3B8', fontVariantNumeric: 'tabular-nums' }}>
              {previewStep} / {stepNames.length}
            </span>
            <span style={{ color: '#E2E8F0' }}>·</span>
            <span style={{ color: '#1E293B', fontWeight: 600, letterSpacing: '-0.005em' }}>
              {stepNames[previewStep - 1]}
            </span>
          </div>
          <button
            type="button"
            onClick={goNext}
            disabled={previewStep === stepNames.length}
            title="Nächster Schritt"
            style={{
              width: 22, height: 22,
              border: 'none', borderRadius: 5,
              cursor: previewStep === stepNames.length ? 'default' : 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent',
              color: previewStep === stepNames.length ? '#CBD5E1' : '#64748B',
              transition: 'background 100ms ease',
              transform: 'rotate(180deg)',
            }}
            onMouseEnter={(e) => { if (previewStep !== stepNames.length) e.currentTarget.style.background = '#F1F5F9'; }}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={13} strokeWidth={1.8} />
          </button>
        </div>

        {/* Device toggle + open-in-new-tab */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            display: 'inline-flex',
            padding: 2,
            background: '#F1F5F9',
            borderRadius: 6,
            gap: 1,
          }}>
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              title="Desktop"
              style={{
                width: 22, height: 20,
                border: 'none', cursor: 'pointer', borderRadius: 4,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: device === 'desktop' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'desktop' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Monitor size={11} color="#475569" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              title="Mobile"
              style={{
                width: 22, height: 20,
                border: 'none', cursor: 'pointer', borderRadius: 4,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: device === 'mobile' ? '#FFFFFF' : 'transparent',
                boxShadow: device === 'mobile' ? '0 1px 2px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <Smartphone size={11} color="#475569" strokeWidth={1.8} />
            </button>
          </div>
          <button
            type="button"
            title="Portal in neuem Tab öffnen"
            style={{
              width: 24, height: 22,
              border: 'none', background: 'transparent',
              borderRadius: 5, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#64748B',
              transition: 'background 100ms ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ExternalLink size={12} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Portal frame */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          background: '#F1F5F9',
          borderRadius: 12,
          padding: device === 'mobile' ? '28px 20px' : 12,
          overflow: 'auto',
          display: 'flex',
          justifyContent: 'center',
          alignItems: device === 'mobile' ? 'center' : 'flex-start',
        }}
      >
        {device === 'desktop' ? (
          <div style={{
            width: '100%',
            background: '#FFFFFF',
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid #CBD5E1',
            boxShadow: '0 25px 50px -12px rgba(15,23,42,0.25)',
          }}>
            {/* Mac browser chrome */}
            <div style={{
              background: '#F1F5F9',
              borderBottom: '1px solid #E2E8F0',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ display: 'inline-flex', gap: 6, flexShrink: 0 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F56' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FFBD2E' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27C93F' }} />
              </span>
              <div style={{
                position: 'relative',
                flex: 1,
                marginLeft: 8,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 6,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 28px',
                fontSize: 11,
                color: '#475569',
                fontWeight: 500,
                overflow: 'hidden',
              }}>
                <Lock
                  size={12} color="#10B981" strokeWidth={2}
                  style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)' }}
                />
                <span style={{
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  maxWidth: '100%', textAlign: 'center',
                }}>
                  {(branding.shopDomain || 'ihre-domain.de') + '/' + (branding.portalPath || 'retourenportal')}
                </span>
              </div>
            </div>
            <div style={{ position: 'relative', height: 640 }}>
              <PortalPreviewContent
                key={`${device}-desk`}
                brandName={branding.brandName || 'Dein Shop'}
                primaryColor={branding.primaryColor || '#6366F1'}
                backgroundStyle={branding.backgroundStyle || 'weiss'}
                customBackground={branding.customBackground}
                logoPreview={branding.logoPreview}
                impressum={branding.impressum}
                datenschutz={branding.datenschutz}
                widerruf={branding.widerruf}
                isMobile={false}
                options={options}
                creditOptions={creditOptions}
                controlledStep={previewStep}
                demoMode
              />
            </div>
          </div>
        ) : (
          // Mobile iPhone frame
          <div style={{
            position: 'relative',
            width: 320,
            background: '#0F172A',
            borderRadius: 46,
            padding: 8,
            boxShadow: '0 25px 60px -15px rgba(15,23,42,0.55)',
          }}>
            <div style={{
              position: 'relative',
              background: '#FFFFFF',
              borderRadius: 38,
              overflow: 'hidden',
              height: 680,
            }}>
              {/* Status bar */}
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: 44,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 28px 0',
                zIndex: 30,
              }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>9:41</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Signal size={14} color="#0F172A" strokeWidth={2} />
                  <Wifi size={14} color="#0F172A" strokeWidth={2} />
                  <Battery size={20} color="#0F172A" strokeWidth={2} />
                </div>
              </div>

              {/* Dynamic Island */}
              <div style={{
                position: 'absolute',
                top: 10, left: '50%', transform: 'translateX(-50%)',
                width: 104, height: 28,
                background: '#0F172A',
                borderRadius: 999, zIndex: 40,
              }} />

              {/* URL Bar */}
              <div style={{
                position: 'absolute',
                top: 44, left: 0, right: 0,
                padding: '4px 12px 8px',
                zIndex: 20,
                background: 'rgba(248,250,252,0.9)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid #E2E8F0',
              }}>
                <div style={{
                  position: 'relative',
                  background: '#FFFFFF',
                  borderRadius: 8,
                  padding: '0 30px',
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #E2E8F0',
                }}>
                  <span style={{
                    position: 'absolute',
                    left: 10, top: '50%', transform: 'translateY(-50%)',
                    display: 'inline-flex', alignItems: 'center',
                  }}>
                    {branding.logoPreview
                      ? <img src={branding.logoPreview} alt="" style={{ width: 12, height: 12, objectFit: 'contain' }} />
                      : <Globe size={12} color="#94A3B8" strokeWidth={2} />}
                  </span>
                  <span style={{
                    fontSize: 11, color: '#64748B',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    maxWidth: '100%', textAlign: 'center',
                  }}>
                    {(branding.shopDomain || 'ihre-domain.de') + '/' + (branding.portalPath || 'retourenportal')}
                  </span>
                  <RotateCw
                    size={12} color="#94A3B8" strokeWidth={2}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </div>

              {/* Portal Content */}
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 88, overflow: 'hidden' }}>
                <PortalPreviewContent
                  key={`${device}-mob`}
                  brandName={branding.brandName || 'Dein Shop'}
                  primaryColor={branding.primaryColor || '#6366F1'}
                  backgroundStyle={branding.backgroundStyle || 'weiss'}
                  customBackground={branding.customBackground}
                  logoPreview={branding.logoPreview}
                  impressum={branding.impressum}
                  datenschutz={branding.datenschutz}
                  widerruf={branding.widerruf}
                  isMobile={true}
                  options={options}
                  creditOptions={creditOptions}
                  controlledStep={previewStep}
                  demoMode
                />
              </div>

              {/* Home Indicator */}
              <div style={{
                position: 'absolute',
                bottom: 6, left: '50%', transform: 'translateX(-50%)',
                width: 108, height: 4,
                background: '#0F172A',
                borderRadius: 999, zIndex: 30,
              }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
