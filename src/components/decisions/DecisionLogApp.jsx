import React, { useState } from 'react';
import DecisionSidebar from './DecisionSidebar';
import DecisionFeed from './DecisionFeed';
import DecisionDetail from './DecisionDetail';

// ── Mock data ──────────────────────────────────────────────────────────────
const MOCK_DECISIONS = [
  {
    id: '1',
    customerName: 'Laura Meier',
    customerEmail: 'l.meier@gmail.com',
    subject: 'Meine Bestellung ist beschädigt angekommen',
    ticketId: '#9821',
    sop: 'SOP #12 — Beschädigte Ware',
    sopId: 12,
    action: 'Teilerstattung',
    actionDetail: 'Teilerstattung (30%)',
    status: 'auto',
    confidence: 94,
    executionTime: 6.2,
    timestamp: new Date(Date.now() - 42000),
    aiResponse: `Sehr geehrte Frau Meier,\n\nvielen Dank für Ihre Nachricht und Ihr Vertrauen in unseren Shop.\n\nEs tut uns sehr leid zu hören, dass Ihre Bestellung beschädigt angekommen ist. Das entspricht nicht unserem Qualitätsstandard.\n\nAls Ausgleich für die Unannehmlichkeiten haben wir Ihnen eine Teilerstattung in Höhe von 30% des Bestellwertes gutgeschrieben. Der Betrag wird innerhalb von 2–3 Werktagen auf Ihrem Konto erscheinen.\n\nFalls Sie weitere Unterstützung benötigen, stehen wir Ihnen gerne zur Verfügung.\n\nMit freundlichen Grüßen,\nIhr Support-Team`,
    customerLTV: 142.50,
    customerOrders: 3,
    customerSince: '07.11.2024',
    refundAmount: 14.25,
    orderValue: 47.50,
    orderId: '#DE-7821',
  },
  {
    id: '2',
    customerName: 'Thomas Bauer',
    customerEmail: 't.bauer@web.de',
    subject: 'Wo ist mein Paket? Bereits 12 Tage unterwegs',
    ticketId: '#9820',
    sop: 'SOP #7 — Lieferverzögerung',
    sopId: 7,
    action: 'Info-Antwort',
    actionDetail: 'Info-Antwort',
    status: 'auto',
    confidence: 88,
    executionTime: 4.8,
    timestamp: new Date(Date.now() - 180000),
    aiResponse: `Lieber Herr Bauer,\n\nvielen Dank für Ihre Anfrage bezüglich Ihrer Bestellung.\n\nWir haben Ihre Sendung überprüft und können Ihnen mitteilen, dass es leider zu einer Verzögerung beim Versanddienstleister gekommen ist. Ihre Bestellung befindet sich aktuell im Zustellzentrum und sollte innerhalb der nächsten 1–2 Werktage zugestellt werden.\n\nTracking-Nummer: DE123456789\n\nWir bitten um Entschuldigung für die Unannehmlichkeiten.\n\nMit freundlichen Grüßen,\nIhr Support-Team`,
    customerLTV: 89.90,
    customerOrders: 2,
    customerSince: '14.03.2025',
    refundAmount: null,
    orderValue: 59.90,
    orderId: '#DE-7819',
  },
  {
    id: '3',
    customerName: 'Sabine Koch',
    customerEmail: 'sabine.koch@outlook.de',
    subject: 'Artikel entspricht nicht der Beschreibung - Rückgabe',
    ticketId: '#9818',
    sop: 'SOP #3 — Retoure & Rückgabe',
    sopId: 3,
    action: 'Vollerstattung',
    actionDetail: 'Vollerstattung',
    status: 'draft',
    confidence: 71,
    executionTime: 8.1,
    timestamp: new Date(Date.now() - 720000),
    aiResponse: `Sehr geehrte Frau Koch,\n\nvielen Dank für Ihre Nachricht.\n\nWir bedauern, dass der Artikel nicht Ihren Erwartungen entspricht. Gerne nehmen wir das Produkt zurück und erstatten Ihnen den vollen Kaufpreis.\n\nBitte senden Sie den Artikel innerhalb von 14 Tagen an folgende Adresse zurück:\n\nMuster GmbH\nRetourenstraße 1\n12345 Berlin\n\nSobald wir die Rücksendung erhalten haben, werden wir die vollständige Erstattung veranlassen.\n\nMit freundlichen Grüßen,\nIhr Support-Team`,
    customerLTV: 312.80,
    customerOrders: 7,
    customerSince: '22.06.2023',
    refundAmount: 89.99,
    orderValue: 89.99,
    orderId: '#DE-7815',
  },
  {
    id: '4',
    customerName: 'Michael Hofmann',
    customerEmail: 'm.hofmann@gmx.de',
    subject: 'Beschwerde über Kundenservice - Rechtsabteilung',
    ticketId: '#9817',
    sop: null,
    sopId: null,
    action: null,
    actionDetail: null,
    status: 'escalated',
    confidence: 31,
    executionTime: 3.2,
    timestamp: new Date(Date.now() - 1800000),
    aiResponse: null,
    customerLTV: 55.00,
    customerOrders: 1,
    customerSince: '01.02.2026',
    refundAmount: null,
    orderValue: 55.00,
    orderId: '#DE-7810',
  },
  {
    id: '5',
    customerName: 'Anna Fischer',
    customerEmail: 'anna.fischer@t-online.de',
    subject: 'Falscher Artikel geliefert - Ersatz gewünscht',
    ticketId: '#9816',
    sop: 'SOP #5 — Falscher Artikel',
    sopId: 5,
    action: 'Ersatzlieferung',
    actionDetail: 'Ersatzlieferung',
    status: 'auto',
    confidence: 97,
    executionTime: 5.5,
    timestamp: new Date(Date.now() - 2700000),
    aiResponse: `Liebe Frau Fischer,\n\nvielen Dank für Ihre Nachricht. Wir entschuldigen uns aufrichtig für den Fehler bei Ihrer Lieferung.\n\nWir haben sofort eine Ersatzlieferung mit dem korrekten Artikel veranlasst. Die neue Sendung wird innerhalb von 2–3 Werktagen bei Ihnen eintreffen.\n\nDen falsch gelieferten Artikel dürfen Sie behalten — bitte werfen Sie diesen nicht weg, unser Logistikteam wird sich dazu separat melden.\n\nMit freundlichen Grüßen,\nIhr Support-Team`,
    customerLTV: 208.40,
    customerOrders: 5,
    customerSince: '19.09.2024',
    refundAmount: null,
    orderValue: 34.99,
    orderId: '#DE-7808',
  },
  {
    id: '6',
    customerName: 'Klaus Werner',
    customerEmail: 'k.werner@yahoo.de',
    subject: 'Produktfrage vor dem Kauf',
    ticketId: '#9814',
    sop: null,
    sopId: null,
    action: null,
    actionDetail: null,
    status: 'no-sop',
    confidence: 22,
    executionTime: 2.1,
    timestamp: new Date(Date.now() - 5400000),
    aiResponse: null,
    customerLTV: 0,
    customerOrders: 0,
    customerSince: null,
    refundAmount: null,
    orderValue: null,
    orderId: null,
  },
];

export default function DecisionLogApp() {
  const [activeFilter, setActiveFilter] = useState('alle');
  const [statusFilter, setStatusFilter] = useState('alle');
  const [confidenceFilter, setConfidenceFilter] = useState('alle');
  const [actionFilter, setActionFilter] = useState('alle');
  const [selectedId, setSelectedId] = useState('1');

  const filtered = MOCK_DECISIONS.filter((d) => {
    // View filter
    if (activeFilter === 'auto' && d.status !== 'auto') return false;
    if (activeFilter === 'draft' && d.status !== 'draft') return false;
    if (activeFilter === 'escalated' && d.status !== 'escalated') return false;
    if (activeFilter === 'no-sop' && d.status !== 'no-sop') return false;

    // Status filter
    if (statusFilter !== 'alle' && d.status !== statusFilter) return false;

    // Confidence filter
    if (confidenceFilter === 'hoch' && d.confidence < 90) return false;
    if (confidenceFilter === 'mittel' && (d.confidence < 70 || d.confidence >= 90)) return false;
    if (confidenceFilter === 'niedrig' && d.confidence >= 70) return false;

    // Action filter
    if (actionFilter !== 'alle' && d.action !== actionFilter) return false;

    return true;
  });

  const counts = {
    alle: MOCK_DECISIONS.length,
    auto: MOCK_DECISIONS.filter(d => d.status === 'auto').length,
    draft: MOCK_DECISIONS.filter(d => d.status === 'draft').length,
    escalated: MOCK_DECISIONS.filter(d => d.status === 'escalated').length,
    'no-sop': MOCK_DECISIONS.filter(d => d.status === 'no-sop').length,
  };

  const selected = MOCK_DECISIONS.find(d => d.id === selectedId) || null;

  return (
    <div className="h-[calc(100vh-64px)] flex overflow-hidden bg-white">
      <DecisionSidebar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        confidenceFilter={confidenceFilter}
        onConfidenceFilter={setConfidenceFilter}
        actionFilter={actionFilter}
        onActionFilter={setActionFilter}
        counts={counts}
      />
      <DecisionFeed
        decisions={filtered}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <DecisionDetail decision={selected} />
    </div>
  );
}