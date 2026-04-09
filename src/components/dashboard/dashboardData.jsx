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