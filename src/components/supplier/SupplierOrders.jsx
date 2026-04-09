import React, { useState } from 'react';

const orders = [
  { id: '#DE-1069', shop: 'Shower Store', customer: 'Max Müller', carrier: 'DHL', tracking: '003404...', sla: '+4 Tage', slaColor: '#DF1B41', status: 'In Transit', statusColor: '#367CED', statusBg: '#EFF4FE' },
  { id: '#DE-1070', shop: 'Klair Shop', customer: 'Anna Schmidt', carrier: 'DPD', tracking: '987123...', sla: 'Pünktlich', slaColor: '#0CBF64', status: 'Pickup required', statusColor: '#DF1B41', statusBg: '#FDF0F2' },
  { id: '#DE-1071', shop: 'Heimwert', customer: 'Peter Koch', carrier: 'DHL', tracking: '112233...', sla: 'Pünktlich', slaColor: '#0CBF64', status: 'Zugestellt', statusColor: '#0CBF64', statusBg: '#EEFBF4' },
  { id: '#DE-1052', shop: 'Klair Shop', customer: 'Lisa Weber', carrier: 'Hermes', tracking: '556677...', sla: '+7 Tage', slaColor: '#DF1B41', status: 'Keine Updates', statusColor: '#E5993E', statusBg: '#FEF7EC' },
  { id: '#DE-1031', shop: 'Blood Pressure', customer: 'Tom Fischer', carrier: 'DHL', tracking: '889900...', sla: '+2 Tage', slaColor: '#DF1B41', status: 'Customs', statusColor: '#697386', statusBg: '#F0F0EE' },
];

export default function SupplierOrders() {
  const [shop, setShop] = useState('all');
  const [status, setStatus] = useState('all');
  const [carrier, setCarrier] = useState('all');

  const filtered = orders.filter(o =>
    (shop === 'all' || o.shop === shop) &&
    (status === 'all' || o.status === status) &&
    (carrier === 'all' || o.carrier === carrier)
  );

  return (
    <div style={card}>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <select style={sel} value={shop} onChange={e => setShop(e.target.value)}>
          <option value="all">Alle Shops</option>
          <option value="Shower Store">Shower Store</option>
          <option value="Klair Shop">Klair Shop</option>
          <option value="Heimwert">Heimwert</option>
          <option value="Blood Pressure">Blood Pressure Store</option>
        </select>
        <select style={sel} value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">Alle Status</option>
          <option value="In Transit">In Transit</option>
          <option value="Zugestellt">Delivered</option>
          <option value="Pickup required">Pickup Required</option>
          <option value="Keine Updates">Keine Updates</option>
          <option value="Customs">Customs</option>
        </select>
        <select style={sel} value={carrier} onChange={e => setCarrier(e.target.value)}>
          <option value="all">Alle Carrier</option>
          <option value="DHL">DHL</option>
          <option value="DPD">DPD</option>
          <option value="Hermes">Hermes</option>
        </select>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['Order-ID', 'Shop', 'Kunde', 'Carrier', 'Tracking', 'SLA', 'Status', 'Aktion'].map(h => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filtered.map((o, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
              <td style={td}><span style={{ fontWeight: 600, color: '#0A2540' }}>{o.id}</span></td>
              <td style={td}>{o.shop}</td>
              <td style={td}>{o.customer}</td>
              <td style={td}>{o.carrier}</td>
              <td style={{ ...td, color: '#8898AA', fontFamily: 'monospace' }}>{o.tracking}</td>
              <td style={{ ...td, color: o.slaColor, fontWeight: 600 }}>{o.sla}</td>
              <td style={td}>
                <span style={{ background: o.statusBg, color: o.statusColor, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{o.status}</span>
              </td>
              <td style={td}>
                <button style={actionBtn}>Details →</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const card = { background: '#fff', border: '1px solid #E3E3E0', borderRadius: 12, padding: '20px 24px' };
const sel = { border: '1px solid #E3E3E0', borderRadius: 8, padding: '7px 12px', fontSize: 13, color: '#425466', background: '#fff', cursor: 'pointer' };
const th = { textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8898AA', textTransform: 'uppercase', letterSpacing: '0.04em', paddingBottom: 10, borderBottom: '2px solid #E3E3E0' };
const td = { padding: '11px 8px', borderBottom: '1px solid #F0F0EE', fontSize: 13, color: '#425466' };
const actionBtn = { background: 'none', border: 'none', color: '#635BFF', fontSize: 13, cursor: 'pointer', fontWeight: 500, padding: 0 };