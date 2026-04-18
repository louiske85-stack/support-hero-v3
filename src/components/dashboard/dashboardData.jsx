// Mock data generator for dashboard KPIs and chart based on selected date range

const RANGE_HEADINGS = {
  today: 'Heute',
  yesterday: 'Gestern',
  '7d': 'Letzte 7 Tage',
  '30d': 'Letzte 30 Tage',
  '90d': 'Letzte 90 Tage',
  '180d': 'Letzte 180 Tage',
  '365d': 'Letzte 365 Tage',
  custom: 'Benutzerdefiniert',
};

const RANGE_COMPARISON = {
  today: 'vs. Gestern',
  yesterday: 'vs. Vorgestern',
  '7d': 'vs. Vorwoche',
  '30d': 'vs. Vormonat',
  '90d': 'vs. Vorquartal',
  '180d': 'vs. Vorhalbjahr',
  '365d': 'vs. Vorjahr',
  custom: 'vs. Vorperiode',
};

function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getHeading(range) {
  return RANGE_HEADINGS[range] || 'Letzte 30 Tage';
}

export function getComparisonLabel(range) {
  return RANGE_COMPARISON[range] || RANGE_COMPARISON['30d'];
}

const HUB_KPI_DATA = {
  today:     { lc: { g: '18', r: '16', q: '89', gC: 12, rC: 9, qC: 4 },   em: { b: '7',  r: '5',  q: '71', bC: -3, rC: 5, qC: 8 } },
  yesterday: { lc: { g: '22', r: '19', q: '86', gC: 8,  rC: 6, qC: 2 },   em: { b: '9',  r: '7',  q: '78', bC: -2, rC: 4, qC: 6 } },
  '7d':      { lc: { g: '142', r: '126', q: '89', gC: 12, rC: 9, qC: 4 }, em: { b: '58', r: '44', q: '76', bC: -3, rC: 5, qC: 8 } },
  '30d':     { lc: { g: '612', r: '541', q: '88', gC: 14, rC: 11, qC: 5 },em: { b: '247', r: '189', q: '77', bC: 2, rC: 7, qC: 9 } },
  '90d':     { lc: { g: '1.847', r: '1.632', q: '88', gC: 18, rC: 15, qC: 6 }, em: { b: '724', r: '558', q: '77', bC: 6, rC: 9, qC: 11 } },
  '180d':    { lc: { g: '3.612', r: '3.178', q: '88', gC: 22, rC: 19, qC: 7 }, em: { b: '1.412', r: '1.089', q: '77', bC: 9, rC: 12, qC: 13 } },
  '365d':    { lc: { g: '7.284', r: '6.412', q: '88', gC: 31, rC: 28, qC: 9 }, em: { b: '2.847', r: '2.194', q: '77', bC: 14, rC: 17, qC: 16 } },
};

export function getHubKpis(range) {
  const d = HUB_KPI_DATA[range] || HUB_KPI_DATA['7d'];
  return {
    liveChat: [
      { label: 'Gespräche',     value: d.lc.g, change: d.lc.gC, spark: [30, 45, 38, 55, 48, 68, 62, 75, 70, 82] },
      { label: 'Gelöst',        value: d.lc.r, change: d.lc.rC, spark: [25, 40, 35, 50, 45, 62, 58, 70, 66, 78] },
      { label: 'Lösungsquote',  value: d.lc.q, suffix: '%', change: d.lc.qC, spark: [50, 55, 52, 60, 58, 72, 68, 78, 82, 89] },
    ],
    email: [
      { label: 'Bearbeitet',    value: d.em.b, change: d.em.bC, spark: [70, 65, 60, 55, 50, 58, 52, 48, 55, 58] },
      { label: 'Gelöst',        value: d.em.r, change: d.em.rC, spark: [35, 38, 40, 36, 42, 45, 40, 43, 42, 44] },
      { label: 'Lösungsquote',  value: d.em.q, suffix: '%', change: d.em.qC, spark: [40, 45, 50, 48, 55, 60, 65, 68, 72, 76] },
    ],
  };
}

export function getKpiData(range) {
  const data = {
    today: { rate: '94%', rateTrend: '+2.1%', tickets: '127', ticketsTrend: '+12%', retouren: '3', retourenTrend: '-1', disputes: '0', disputesTrend: '0', gespart: '€187', gespartTrend: '+8%' },
    yesterday: { rate: '89%', rateTrend: '-1.3%', tickets: '142', ticketsTrend: '+5%', retouren: '5', retourenTrend: '+2', disputes: '1', disputesTrend: '+1', gespart: '€203', gespartTrend: '+11%' },
    '7d': { rate: '91%', rateTrend: '+3.8%', tickets: '847', ticketsTrend: '+6%', retouren: '12', retourenTrend: '+3', disputes: '2', disputesTrend: '-1', gespart: '€1.280', gespartTrend: '+14%' },
    '30d': { rate: '91%', rateTrend: '+4.2%', tickets: '2.847', ticketsTrend: '+8%', retouren: '48', retourenTrend: '+3', disputes: '7', disputesTrend: '-2', gespart: '€4.280', gespartTrend: '+18%' },
    '90d': { rate: '88%', rateTrend: '+5.1%', tickets: '8.234', ticketsTrend: '+12%', retouren: '134', retourenTrend: '+8', disputes: '19', disputesTrend: '-4', gespart: '€12.450', gespartTrend: '+22%' },
    '180d': { rate: '86%', rateTrend: '+7.3%', tickets: '16.892', ticketsTrend: '+15%', retouren: '287', retourenTrend: '+12', disputes: '41', disputesTrend: '-3', gespart: '€24.100', gespartTrend: '+25%' },
    '365d': { rate: '84%', rateTrend: '+9.8%', tickets: '34.521', ticketsTrend: '+18%', retouren: '612', retourenTrend: '+15', disputes: '89', disputesTrend: '+2', gespart: '€51.800', gespartTrend: '+31%' },
  };

  const d = data[range] || data['30d'];
  const comp = RANGE_COMPARISON[range] || RANGE_COMPARISON['30d'];

  return [
    { label: 'Automatisierungsrate', value: d.rate, trend: `${d.rateTrend} ${comp}`, positive: d.rateTrend.startsWith('+') },
    { label: 'Tickets', value: d.tickets, trend: `${d.ticketsTrend} ${comp}`, positive: d.ticketsTrend.startsWith('+') },
    { label: 'Retouren', value: d.retouren, trend: `${d.retourenTrend} ${comp}`, positive: true },
    { label: 'Disputes', value: d.disputes, trend: `${d.disputesTrend} ${comp}`, positive: d.disputesTrend.startsWith('-') || d.disputesTrend === '0' },
    { label: 'Gespart durch KI', value: d.gespart, trend: `${d.gespartTrend} ${comp}`, positive: d.gespartTrend.startsWith('+') },
  ];
}

export function getChartData(range) {
  const rng = seededRandom(42);
  const gen = (base, variance, count) =>
    Array.from({ length: count }, () => Math.round(base + (rng() - 0.4) * variance));

  switch (range) {
    case 'today':
    case 'yesterday': {
      const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
      const ein = gen(8, 10, 24);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return hours.map((h, i) => ({ label: h, eingehend: ein[i], automatisiert: auto[i] }));
    }
    case '7d': {
      const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
      const ein = gen(55, 40, 7);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return days.map((d, i) => ({ label: d, eingehend: ein[i], automatisiert: auto[i] }));
    }
    case '30d': {
      const labels = Array.from({ length: 4 }, (_, i) => `KW ${i + 1}`);
      const ein = gen(220, 80, 4);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return labels.map((l, i) => ({ label: l, eingehend: ein[i], automatisiert: auto[i] }));
    }
    case '90d': {
      const months = ['Jan', 'Feb', 'Mär'];
      const ein = gen(850, 200, 3);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return months.map((m, i) => ({ label: m, eingehend: ein[i], automatisiert: auto[i] }));
    }
    case '180d': {
      const months = ['Okt', 'Nov', 'Dez', 'Jan', 'Feb', 'Mär'];
      const ein = gen(900, 250, 6);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return months.map((m, i) => ({ label: m, eingehend: ein[i], automatisiert: auto[i] }));
    }
    case '365d': {
      const months = ['Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez', 'Jan', 'Feb', 'Mär'];
      const ein = gen(950, 300, 12);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return months.map((m, i) => ({ label: m, eingehend: ein[i], automatisiert: auto[i] }));
    }
    default: {
      const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
      const ein = gen(55, 40, 7);
      const auto = ein.map(v => Math.round(v * (0.82 + rng() * 0.12)));
      return days.map((d, i) => ({ label: d, eingehend: ein[i], automatisiert: auto[i] }));
    }
  }
}