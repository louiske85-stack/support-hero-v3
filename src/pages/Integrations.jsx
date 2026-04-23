import React, { useState, useMemo } from 'react';
import { Search, Settings, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import FilterDropdown from '@/components/integrations/FilterDropdown';
import ShopifyConnectModal from '@/components/shopify/ShopifyConnectModal';
import GmailOAuthConnect from '@/components/integrations/GmailOAuthConnect';
import IMAPSMTPForm from '@/components/integrations/IMAPSMTPForm';
import { X } from 'lucide-react';

// ── Integration Data ──────────────────────────────────────────────────────────

const INTEGRATIONS = [
  // ── E-Mail — echte Setup-Flows vorhanden ─────────────────────────────────
  { id: 'gmail',        category: 'E-Mail',     name: 'Gmail',           desc: 'Empfange und beantworte Support-Emails direkt in Support-Hero.',           status: 'available', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg' },
  { id: 'outlook',      category: 'E-Mail',     name: 'Outlook',         desc: 'Microsoft 365 / Outlook-Posteingang verbinden.',                            status: 'available', logo: '/logos/outlook.jpeg' },
  { id: 'imap',         category: 'E-Mail',     name: 'IMAP / SMTP',     desc: 'Beliebigen E-Mail-Provider per IMAP und SMTP anbinden.',                    status: 'available', logo: 'https://cdn-icons-png.flaticon.com/512/732/732200.png' },
  { id: 'klaviyo',      category: 'Marketing',  name: 'Klaviyo',         desc: 'E-Mail-Marketing, Flows und Segmentierung — Kampagnen & transaktionale Mails aus Support-Hero triggern.', status: 'available', logo: '/logos/integrations/klaviyo.png' },

  // ── E-Commerce ───────────────────────────────────────────────────────────
  { id: 'shopify',      category: 'E-Commerce', name: 'Shopify',         desc: 'Bestellungen, Kunden und Produkte live synchronisieren.',                   status: 'available', logo: '/logos/shopify.png' },
  { id: 'woocommerce',  category: 'E-Commerce', name: 'WooCommerce',     desc: 'WordPress-basierter Shop anbinden — Bestellungen und Produkte.',            status: 'soon',      logo: '/logos/woocommerce.png' },
  { id: 'shopware',     category: 'E-Commerce', name: 'Shopware',        desc: 'Shopware 6 Storefront anbinden.',                                           status: 'soon',      logo: 'https://cdn.worldvectorlogo.com/logos/shopware-2.svg' },

  // ── Zahlung & Disputes ───────────────────────────────────────────────────
  { id: 'paypal',       category: 'Zahlung',    name: 'PayPal',          desc: 'Disputes, Rückerstattungen und Zahlungsstatus direkt verwalten.',           status: 'soon',      logo: '/logos/paypal.png' },
  { id: 'klarna',       category: 'Zahlung',    name: 'Klarna',          desc: 'Klarna-Zahlungen, Teilrückerstattungen und Disputes.',                      status: 'soon',      logo: 'https://upload.wikimedia.org/wikipedia/commons/4/40/Klarna_Payment_Badge.svg' },
  { id: 'mollie',       category: 'Zahlung',    name: 'Mollie',          desc: 'Mollie-Zahlungen und Refunds im Support-Flow.',                             status: 'soon',      logo: '/logos/mollie.png' },
  { id: 'airwallex',    category: 'Zahlung',    name: 'Airwallex',       desc: 'Multi-Währung Zahlungen und FX für internationale Shops.',                  status: 'soon',      logo: '/logos/airwallex.png' },
  { id: 'adyen',        category: 'Zahlung',    name: 'Adyen',           desc: 'Enterprise-Zahlungsplattform mit Disputes und Tokens.',                     status: 'soon',      logo: '/logos/adyen.webp' },
  { id: 'shopify-pay',  category: 'Zahlung',    name: 'Shopify Payments',desc: 'Native Shopify-Zahlungen, Chargebacks und Refunds.',                        status: 'soon',      logo: '/logos/shopify.png' },

  // ── Kommunikation ────────────────────────────────────────────────────────
  { id: 'whatsapp',     category: 'Kommunikation', name: 'WhatsApp Business', desc: 'Kundennachrichten über die WhatsApp Business API bearbeiten.',         status: 'soon',      logo: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg' },

  // ── Kommentare (Social) ──────────────────────────────────────────────────
  { id: 'instagram',    category: 'Kommentare', name: 'Instagram',       desc: 'Kommentare und Direktnachrichten auf Instagram verwalten.',                 status: 'soon',      logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg' },
  { id: 'tiktok',       category: 'Kommentare', name: 'TikTok',          desc: 'Kommentare und Nachrichten auf TikTok verwalten.',                          status: 'soon',      logo: '/logos/tiktok.png' },
  { id: 'facebook',     category: 'Kommentare', name: 'Facebook',        desc: 'Kommentare und Messenger-Nachrichten auf Facebook verwalten.',              status: 'soon',      logo: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg' },

  // ── Versand & Tracking ───────────────────────────────────────────────────
  { id: 'dhl',          category: 'Versand',    name: 'DHL',             desc: 'Automatischer Tracking-Status und Retourenlabels.',                         status: 'soon',      logo: '/logos/dhl.png' },
  { id: 'dpd',          category: 'Versand',    name: 'DPD',             desc: 'DPD-Sendungsverfolgung und Zustelldaten.',                                  status: 'soon',      logo: '/logos/dpd.png' },
  { id: 'hermes',       category: 'Versand',    name: 'Hermes',          desc: 'Hermes-Paketdienst: Tracking und Zustellstatus.',                           status: 'soon',      logo: '/logos/hermes.png' },

  // ── Helpdesk / Migration ─────────────────────────────────────────────────
  { id: 'zendesk',      category: 'Helpdesk',   name: 'Zendesk',         desc: 'Tickets, Kunden und Makros aus Zendesk übernehmen — nahtlose Migration.',   status: 'soon',      logo: '/logos/integrations/zendesk.jpg' },
];

const CATEGORIES = ['Alle', 'E-Mail', 'Marketing', 'E-Commerce', 'Helpdesk', 'Zahlung', 'Kommunikation', 'Kommentare', 'Versand'];

const FEATURED = ['shopify', 'gmail', 'whatsapp', 'paypal'];

const POPULARITY_ORDER = [
  'shopify', 'gmail', 'outlook', 'whatsapp', 'paypal', 'klarna', 'stripe',
  'imap', 'woocommerce', 'instagram', 'messenger', 'airwallex', 'adyen',
  'mollie', 'amazon-pay', 'shopify-pay', 'zendesk', 'dhl', 'dpd', 'sendcloud',
  'slack', 'teams', 'trustpilot', 'trustedshops', 'ga4', 'klaviyo',
  'livechat', 'discord', 'telegram', 'tiktok', 'shopware', 'hermes',
  'gls', 'ups', 'fedex', 'google-biz', 'meta-pixel',
];

// ── Logo Component ────────────────────────────────────────────────────────────

function IntegrationLogo({ integration, size = 28 }) {
  const [imgError, setImgError] = useState(false);
  const initials = integration.initials || integration.name.slice(0, 2).toUpperCase();

  if (integration.logo && !imgError) {
    return (
      <img
        src={integration.logo}
        alt={integration.name}
        width={size}
        height={size}
        style={{ objectFit: 'contain', borderRadius: 6, flexShrink: 0 }}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: 6, background: '#F6F8FA',
      border: '1px solid #E3E3E0', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: size * 0.36, fontWeight: 600,
      color: '#425466', flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

// ── Status Dot ────────────────────────────────────────────────────────────────

function StatusIndicator({ status }) {
  if (status === 'connected') {
    return <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#0CBF64', flexShrink: 0 }} />;
  }
  if (status === 'soon') {
    return (
      <span style={{ fontSize: 11, fontWeight: 500, color: '#8898AA', background: '#F6F8FA', border: '1px solid #E3E3E0', borderRadius: 4, padding: '2px 7px' }}>
        Bald
      </span>
    );
  }
  return <Settings size={15} color="#D1D5DB" />;
}

// ── Integration Card (small) ─────────────────────────────────────────────────

function IntegrationCard({ integration, onClick }) {
  const [hov, setHov] = useState(false);
  const isConnected = integration.status === 'connected';
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF',
        border: `1px solid ${hov ? '#D1D5DB' : '#E3E3E0'}`,
        borderRadius: 10,
        padding: '16px 18px',
        cursor: integration.status === 'soon' ? 'default' : 'pointer',
        transition: 'border-color 0.12s, box-shadow 0.12s',
        opacity: integration.status === 'soon' ? 0.65 : 1,
        boxShadow: hov ? '0 2px 8px rgba(0,0,0,0.04)' : 'none',
        display: 'flex', flexDirection: 'column', gap: 8,
        position: 'relative',
      }}
    >
      {/* Green blinking dot for connected */}
      {isConnected && (
        <div style={{
          position: 'absolute', top: 12, right: 12,
          width: 8, height: 8, borderRadius: '50%', background: '#0CBF64',
          animation: 'integrationPulse 2s ease-in-out infinite',
        }} />
      )}
      {/* Soon badge top-right */}
      {integration.status === 'soon' && (
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 500, color: '#8898AA', background: '#F6F8FA', border: '1px solid #E3E3E0', borderRadius: 4, padding: '2px 7px' }}>
            Bald
          </span>
        </div>
      )}
      {/* Top row: logo + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <IntegrationLogo integration={integration} size={28} />
        <span style={{ fontSize: 14, fontWeight: 600, color: '#0A2540' }}>{integration.name}</span>
      </div>
      {/* Description + puzzle icon in same row */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <div style={{ fontSize: 13, color: '#697386', lineHeight: 1.5, flex: 1 }}>
          {integration.desc}
        </div>
        {integration.status !== 'soon' && (
          <div style={{
            width: 30, height: 30, borderRadius: 8, flexShrink: 0,
            border: '1px solid #E3E3E0', background: hov ? '#F6F8FA' : '#FFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.12s',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M20.5 11H19V7a2 2 0 00-2-2h-4V3.5a2.5 2.5 0 00-5 0V5H4a2 2 0 00-2 2v3.8h1.5a2.5 2.5 0 010 5H2V20a2 2 0 002 2h3.8v-1.5a2.5 2.5 0 015 0V22H17a2 2 0 002-2v-4h1.5a2.5 2.5 0 000-5z" stroke="#8898AA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Featured Card (large) ─────────────────────────────────────────────────────

function FeaturedCard({ integration, onClick }) {
  const [hov, setHov] = useState(false);
  const categoryLabel = integration.category;
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: '#FFFFFF',
        border: `1px solid ${hov ? '#D1D5DB' : '#E3E3E0'}`,
        borderRadius: 8,
        padding: 20,
        cursor: 'pointer',
        transition: 'border-color 0.12s',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <IntegrationLogo integration={integration} size={36} />
        <span style={{ fontSize: 11, fontWeight: 500, color: '#697386', background: '#F6F8FA', border: '1px solid #E3E3E0', borderRadius: 4, padding: '2px 8px' }}>
          {categoryLabel}
        </span>
      </div>
      <div style={{ marginTop: 14, fontSize: 16, fontWeight: 600, color: '#0A2540' }}>{integration.name}</div>
      <div style={{ marginTop: 4, fontSize: 13, color: '#697386', lineHeight: 1.5 }}>{integration.desc}</div>
    </div>
  );
}

// ── Floating Logo ─────────────────────────────────────────────────────────

function FloatingLogo({ src, boxSize, top, left, right }) {
  const [broken, setBroken] = useState(false);
  const iconSize = Math.round(boxSize * 0.55);
  const pos = { position: 'absolute', top: `${top}%`, zIndex: 0, pointerEvents: 'none' };
  if (left !== undefined) pos.left = left;
  if (right !== undefined) pos.right = right;
  return (
    <div style={{
      ...pos,
      width: boxSize, height: boxSize,
      background: '#FFFFFF',
      borderRadius: Math.round(boxSize * 0.2),
      boxShadow: '0 2px 12px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.04)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {broken ? (
        <div style={{
          width: iconSize, height: iconSize, borderRadius: Math.round(iconSize * 0.2),
          background: '#F1F5F9', color: '#94A3B8',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: Math.round(iconSize * 0.35), fontWeight: 600,
        }}>?</div>
      ) : (
        <img src={src} alt="" width={iconSize} height={iconSize} style={{ objectFit: 'contain' }} onError={() => setBroken(true)} />
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

const pulseStyle = document.createElement('style');
if (!document.getElementById('integration-pulse-style')) {
  pulseStyle.id = 'integration-pulse-style';
  pulseStyle.textContent = `@keyframes integrationPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.85); } }`;
  document.head.appendChild(pulseStyle);
}

export default function Integrations() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('Alle');
  const [search, setSearch] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('az');

  const shopifyConnected = (() => { try { return localStorage.getItem('shopify_connected') === 'true'; } catch { return false; } })();
  const integrationsWithStatus = useMemo(() => INTEGRATIONS.map(i =>
    i.id === 'shopify' ? { ...i, status: shopifyConnected ? 'connected' : 'available' } : i
  ), [shopifyConnected]);

  const featured = FEATURED.map(id => integrationsWithStatus.find(i => i.id === id)).filter(Boolean);

  const filtered = useMemo(() => {
    let list = integrationsWithStatus;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(i => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q));
    }
    if (activeCategory !== 'Alle') {
      list = list.filter(i => i.category === activeCategory);
    }
    if (statusFilter !== 'all') {
      list = list.filter(i => i.status === statusFilter);
    }
    // Sort
    list = [...list];
    if (sortOrder === 'az') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === 'za') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortOrder === 'popular') {
      list.sort((a, b) => {
        const ai = POPULARITY_ORDER.indexOf(a.id);
        const bi = POPULARITY_ORDER.indexOf(b.id);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      });
    } else if (sortOrder === 'recent') {
      list.sort((a, b) => {
        if (a.status === 'connected' && b.status !== 'connected') return -1;
        if (a.status !== 'connected' && b.status === 'connected') return 1;
        return a.name.localeCompare(b.name);
      });
    }
    return list;
  }, [search, activeCategory, statusFilter, sortOrder, integrationsWithStatus]);

  const groupedCategories = useMemo(() => {
    if (activeCategory !== 'Alle') {
      return [{ name: activeCategory, items: filtered }];
    }
    return CATEGORIES.filter(c => c !== 'Alle').map(cat => ({
      name: cat,
      items: filtered.filter(i => i.category === cat),
    })).filter(g => g.items.length > 0);
  }, [filtered, activeCategory]);

  const [setupModal, setSetupModal] = useState(null); // 'shopify' | 'gmail' | 'imap'

  const handleCardClick = (integration) => {
    if (integration.status === 'soon') return;
    if (integration.id === 'shopify') setSetupModal('shopify');
    else if (integration.id === 'gmail') setSetupModal('gmail');
    else if (integration.id === 'imap') setSetupModal('imap');
    else if (integration.id === 'outlook') navigate(createPageUrl('OutlookSetup'));
  };

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', width: '100%', padding: '32px 40px', background: '#FFFFFF', minHeight: '100vh' }}>

      {/* ── Hero ── */}
      <div style={{ textAlign: 'center', marginBottom: 40, position: 'relative', overflow: 'visible', paddingTop: 56, paddingBottom: 64 }}>
        {/* Floating logos — Mix aus Kern-Integrationen */}
        {/* LEFT SIDE */}
        <FloatingLogo src="/logos/shopify.png" boxSize={80} top={-6} left="8%" />
        <FloatingLogo src="https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg" boxSize={52} top={26} left="1%" />
        <FloatingLogo src="/logos/outlook.jpeg" boxSize={58} top={54} left="12%" />
        <FloatingLogo src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" boxSize={54} top={80} left="3%" />
        <FloatingLogo src="/logos/mollie.png" boxSize={48} top={108} left="10%" />
        {/* RIGHT SIDE — mirrored */}
        <FloatingLogo src="/logos/paypal.png" boxSize={56} top={-4} right="8%" />
        <FloatingLogo src="/logos/tiktok.png" boxSize={60} top={26} right="1%" />
        <FloatingLogo src="https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg" boxSize={54} top={54} right="12%" />
        <FloatingLogo src="/logos/dhl.png" boxSize={58} top={80} right="3%" />
        <FloatingLogo src="/logos/adyen.webp" boxSize={48} top={108} right="10%" />

        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#0A2540', margin: 0, position: 'relative', zIndex: 1 }}>Integrationen</h1>
        <p style={{ fontSize: 14, color: '#697386', marginTop: 8, marginBottom: 20, position: 'relative', zIndex: 1 }}>
          Verbinde Support-Hero mit deinen Lieblingstools.
        </p>
        {/* Search */}
        <div style={{ position: 'relative', width: 400, margin: '0 auto', zIndex: 1 }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Integration suchen..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocus(true)}
            onBlur={() => setSearchFocus(false)}
            style={{
              width: '100%', height: 40, paddingLeft: 38, paddingRight: 16,
              border: `1px solid ${searchFocus ? '#635BFF' : '#E3E3E0'}`,
              borderRadius: 8, fontSize: 14, color: '#0A2540',
              outline: 'none', background: '#FFFFFF', boxSizing: 'border-box',
              boxShadow: searchFocus ? '0 0 0 3px #F0EEFF' : 'none',
              transition: 'border-color 0.12s, box-shadow 0.12s',
            }}
          />
        </div>
      </div>

      {/* ── Featured ── */}
      {!search && (
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#0A2540', marginBottom: 16 }}>Empfohlen</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {featured.map(i => (
              <FeaturedCard key={i.id} integration={i} onClick={() => handleCardClick(i)} />
            ))}
          </div>
        </div>
      )}

      {/* ── Categories + Grid ── */}
      <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>

        {/* Sidebar Categories */}
        <div style={{ width: 180, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#0A2540' }}>Categories</span>
            <FilterDropdown
              statusFilter={statusFilter}
              sortOrder={sortOrder}
              onStatusChange={setStatusFilter}
              onSortChange={setSortOrder}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '8px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontSize: 14, fontWeight: activeCategory === cat ? 500 : 400,
                  color: activeCategory === cat ? '#635BFF' : '#697386',
                  background: activeCategory === cat ? '#F0EEFF' : 'transparent',
                  transition: 'background 0.1s, color 0.1s',
                }}
                onMouseEnter={e => { if (activeCategory !== cat) e.currentTarget.style.background = '#F6F8FA'; }}
                onMouseLeave={e => { if (activeCategory !== cat) e.currentTarget.style.background = 'transparent'; }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Integration Grid */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {groupedCategories.length === 0 ? (
            <div style={{ padding: '48px 0', textAlign: 'center', color: '#8898AA', fontSize: 14 }}>
              Keine Integrationen gefunden.
            </div>
          ) : groupedCategories.map(group => (
            <div key={group.name} style={{ marginBottom: 36 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 16, fontWeight: 600, color: '#0A2540' }}>{group.name}</span>
                {activeCategory === 'Alle' && (
                  <button
                    onClick={() => setActiveCategory(group.name)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#8898AA', display: 'flex', alignItems: 'center', gap: 4 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#0A2540'}
                    onMouseLeave={e => e.currentTarget.style.color = '#8898AA'}
                  >
                    See all
                  </button>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {group.items.map(integration => (
                  <IntegrationCard key={integration.id} integration={integration} onClick={() => handleCardClick(integration)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {setupModal === 'shopify' && (
        <ShopifyConnectModal
          onClose={() => setSetupModal(null)}
          onConnected={() => { try { localStorage.setItem('shopify_connected', 'true'); } catch {} setSetupModal(null); }}
        />
      )}
      {setupModal === 'gmail' && (
        <SimpleSetupModal title="Gmail verbinden" onClose={() => setSetupModal(null)}>
          <GmailOAuthConnect onConnected={() => setSetupModal(null)} />
        </SimpleSetupModal>
      )}
      {setupModal === 'imap' && (
        <SimpleSetupModal title="IMAP / SMTP verbinden" onClose={() => setSetupModal(null)}>
          <IMAPSMTPForm onConnected={() => setSetupModal(null)} />
        </SimpleSetupModal>
      )}
    </div>
  );
}

function SimpleSetupModal({ title, children, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.4)' }} />
      <div style={{ position: 'relative', width: 'min(560px, 92vw)', maxHeight: '88vh', overflow: 'auto', background: '#FFF', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid #F1F5F9' }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#0F172A' }}>{title}</span>
          <button onClick={onClose} style={{ width: 28, height: 28, border: 'none', background: 'transparent', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={16} color="#64748B" />
          </button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}