import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Building2 } from 'lucide-react';
import SettingsShell, { inputStyle, Label, PrimaryBtn } from '../SettingsShell';
import { loadBrands, saveBrands } from '../settingsStore';

export default function BrandsTab() {
  const [brands, setBrands] = useState(() => loadBrands());

  useEffect(() => { saveBrands(brands); }, [brands]);

  const addBrand = () => setBrands([...brands, {
    id: `b-${Date.now().toString(36)}`,
    name: 'Neue Marke', primaryColor: '#645CFF', fromEmail: '', active: true,
  }]);
  const updateBrand = (id, patch) => setBrands(brands.map(b => b.id === id ? { ...b, ...patch } : b));
  const deleteBrand = (id) => setBrands(brands.filter(b => b.id !== id));

  return (
    <SettingsShell
      title="Marken (Brands)"
      description="Wenn du mehrere Shops / Marken unter einem Workspace betreibst — jede Marke hat eigenes Absender-Profil und eigenes Widget-Styling."
      headerExtra={<PrimaryBtn size="sm" onClick={addBrand}><Plus size={11} strokeWidth={2} />Marke</PrimaryBtn>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {brands.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: '#94A3B8', fontSize: 13, border: '1px dashed #E5E7EB', borderRadius: 8 }}>
            Noch keine Marken angelegt.
          </div>
        )}
        {brands.map(b => (
          <div key={b.id} style={{
            padding: 14, borderRadius: 10,
            border: '1px solid #E5E7EB', background: '#FFFFFF',
            display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 14, alignItems: 'flex-start',
          }}>
            {/* Color + Icon */}
            <div style={{
              width: 44, height: 44, borderRadius: 10,
              background: b.primaryColor, color: '#FFFFFF',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Building2 size={18} strokeWidth={1.8} />
            </div>

            {/* Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
                <div>
                  <Label>Marken-Name</Label>
                  <input value={b.name} onChange={(e) => updateBrand(b.id, { name: e.target.value })}
                    style={inputStyle} />
                </div>
                <div>
                  <Label>Primär-Farbe</Label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input type="color"
                      value={b.primaryColor}
                      onChange={(e) => updateBrand(b.id, { primaryColor: e.target.value })}
                      style={{ ...inputStyle, width: 40, padding: 2, cursor: 'pointer' }} />
                    <input value={b.primaryColor}
                      onChange={(e) => updateBrand(b.id, { primaryColor: e.target.value })}
                      style={inputStyle} />
                  </div>
                </div>
              </div>
              <div>
                <Label>Absender-Adresse</Label>
                <input value={b.fromEmail} onChange={(e) => updateBrand(b.id, { fromEmail: e.target.value })}
                  placeholder="support@marke.de" style={inputStyle} />
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#475569' }}>
                <input type="checkbox" checked={b.active} onChange={(e) => updateBrand(b.id, { active: e.target.checked })} />
                Aktiv (Conversations dieser Marke werden normal behandelt)
              </label>
            </div>

            {/* Delete */}
            <button
              onClick={() => { if (confirm(`Marke „${b.name}" löschen?`)) deleteBrand(b.id); }}
              title="Löschen"
              style={{
                width: 30, height: 30, borderRadius: 5, border: 'none',
                background: 'transparent', color: '#CBD5E1', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = '#FEF2F2'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#CBD5E1'; e.currentTarget.style.background = 'transparent'; }}
            ><Trash2 size={13} strokeWidth={1.8} /></button>
          </div>
        ))}
      </div>
    </SettingsShell>
  );
}
