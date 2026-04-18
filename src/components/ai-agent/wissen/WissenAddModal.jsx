import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowLeft } from 'lucide-react';
import WissenAddFormWebsite from './WissenAddFormWebsite';
import WissenAddFormQA from './WissenAddFormQA';
import WissenAddFormCSV from './WissenAddFormCSV';
import WissenAddFormPDF from './WissenAddFormPDF';
import WissenAddFormShopify from './WissenAddFormShopify';
import ShopifyLogo from '@/components/posteingang/sidebar/ShopifyLogo';

const options = [
  { key: 'website', title: 'Website-URL scannen', desc: 'Gib eine URL an und der Agent extrahiert automatisch Wissen daraus.' },
  { key: 'qa', title: 'Eigene Q&A erstellen', desc: 'Erstelle manuell eine Frage mit passender Antwort.' },
  { key: 'csv', title: 'CSV importieren', desc: 'Importiere viele Frage-Antwort-Paare auf einmal aus einer CSV-Datei.' },
  { key: 'pdf', title: 'PDF hochladen', desc: 'Lade ein PDF hoch — der Inhalt wird automatisch extrahiert.' },
  { key: 'shopify', title: 'Produkte synchronisieren', desc: 'Verbinde deinen Shopify-Shop für Produktwissen.', special: true, icon: <ShopifyLogo size={18} /> },
];

function OptionCard({ option, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ textAlign: 'left', padding: 16, background: option.special ? '#F8FAFC' : '#FFF', border: hov ? '1px solid #645CFF' : '1px solid #E2E8F0', borderRadius: 8, cursor: 'pointer', transition: 'all 120ms', ...(hov && !option.special ? { background: '#F8FAFC' } : {}) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {option.icon && option.icon}
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>{option.title}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 400, color: '#64748B', lineHeight: 1.5, marginTop: 4 }}>{option.desc}</div>
    </button>
  );
}

function isShopifyConnected() {
  try { return localStorage.getItem('shopify_connected') === 'true'; } catch { return false; }
}

export default function WissenAddModal({ onClose, onSourceAdded }) {
  const [page, setPage] = useState(null);
  const navigate = useNavigate();

  const handleShopifyClick = () => {
    if (!isShopifyConnected()) {
      onClose && onClose();
      navigate('/Integrations?integration=shopify');
      return;
    }
    setPage('shopify');
  };

  const activeOption = page ? options.find(o => o.key === page) : null;

  const handleSuccess = () => {
    onSourceAdded && onSourceAdded();
    onClose && onClose();
  };

  const renderForm = () => {
    switch (page) {
      case 'website':
        return <WissenAddFormWebsite
          onSuccess={handleSuccess}
          onCancel={() => setPage(null)}
          onSourceCreated={() => onSourceAdded && onSourceAdded()}
        />;
      case 'qa':
        return <WissenAddFormQA onSuccess={handleSuccess} onCancel={() => setPage(null)} />;
      case 'csv':
        return <WissenAddFormCSV onSuccess={handleSuccess} onCancel={() => setPage(null)} />;
      case 'pdf':
        return <WissenAddFormPDF onSuccess={handleSuccess} onCancel={() => setPage(null)} />;
      case 'shopify':
        return <WissenAddFormShopify />;
      default:
        return null;
    }
  };

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 60 }} onClick={onClose} />
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '100%', maxWidth: 720, maxHeight: '90vh', overflow: 'auto', background: '#FFFFFF', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 61, padding: 32 }}>
        {/* Close button */}
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
          <X size={18} color="#94A3B8" />
        </button>

        {!page ? (
          <>
            {/* Selection page */}
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: '0 0 6px' }}>Wissen hinzufügen</h2>
              <p style={{ fontSize: 14, fontWeight: 400, color: '#64748B', margin: 0 }}>Wähle eine Quelle, um den Agent mit neuem Wissen zu füttern.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {options.filter(o => !o.special).map(o => (
                <OptionCard key={o.key} option={o} onClick={() => setPage(o.key)} />
              ))}
            </div>
            {/* Shopify full width */}
            <div style={{ marginTop: 12 }}>
              <OptionCard option={options.find(o => o.special)} onClick={handleShopifyClick} />
            </div>
          </>
        ) : (
          <>
            {/* Form page header */}
            <button onClick={() => setPage(null)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#645CFF', fontSize: 13, fontWeight: 500, padding: 0, marginBottom: 20 }}>
              <ArrowLeft size={15} /> Zurück
            </button>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1E293B', margin: '0 0 6px' }}>{activeOption.title}</h2>
            </div>
            {renderForm()}
          </>
        )}
      </div>
    </>
  );
}