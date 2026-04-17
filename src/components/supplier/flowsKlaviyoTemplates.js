// Klaviyo-Templates — kommen via Klaviyo-API aus dem User-Account.
// Production: GET https://a.klaviyo.com/api/templates/ → Liste der Templates des Users.
// Hier sind 4 MOCK-Templates die so aussehen wie echte User-Templates aussehen würden
// (Marketing-Mails, Brand-Assets, Branded Designs).
//
// In Production sind das DIE TEMPLATES DIE DER USER SELBST IN KLAVIYO DESIGNED HAT —
// mit echten Produktfotos, bezahlten Fonts, Brand-Copy.

export const KLAVIYO_CATEGORIES = [
  { key: 'all',           label: 'Alle' },
  { key: 'transactional', label: 'Transaktional' },
  { key: 'notification',  label: 'Benachrichtigung' },
  { key: 'marketing',     label: 'Marketing' },
];

export const VARIABLE_AUTO_MAPPING = {
  customer: '$first_name',
  order:    'order_number',
  tracking: 'tracking_number',
  eta:      'estimated_delivery',
  carrier:  'carrier_name',
  shop:     '$organization',
  product:  'product_name',
  value:    'order_value',
  event:    'tracking_event',
};

const FONT_STACK = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO_STACK = `'SF Mono',Menlo,Monaco,Consolas,monospace`;

const wrap = (content, { bg = '#F1F5F9', preheader = '' } = {}) => `<!DOCTYPE html>
<html lang="de"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;padding:0;background-color:${bg};-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}
table{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
img{display:block;border:0;outline:none;-ms-interpolation-mode:bicubic;max-width:100%;height:auto;}
a{text-decoration:none;}
.preheader{display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;}
@media only screen and (max-width:600px){
  .container{width:100%!important;border-radius:0!important;}
  .px{padding-left:24px!important;padding-right:24px!important;}
  .h1{font-size:24px!important;line-height:1.3!important;}
}
</style></head>
<body style="margin:0;padding:0;background-color:${bg};font-family:${FONT_STACK};">
<span class="preheader">${preheader}</span>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:${bg};">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" class="container" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width:600px;background-color:#FFFFFF;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,0.06);">
${content}
</table>
</td></tr>
</table>
</body></html>`;

// ─── MOCK USER-DESIGNED KLAVIYO TEMPLATES ─────────────────────────────────────
// In Production: kommt 1:1 aus User's Klaviyo via API.
const TPL_USER_BLACKFRIDAY = wrap(`
<tr><td align="center" style="padding:36px 24px 0;">
<span style="font-family:Georgia,serif;font-size:28px;font-weight:700;letter-spacing:-0.02em;color:#FFFFFF;background-color:#0F172A;padding:8px 16px;border-radius:6px;">klair</span>
</td></tr>
<tr><td align="center" style="padding:32px 24px 16px;">
<div style="font-family:${FONT_STACK};font-size:11px;font-weight:700;color:#DC2626;text-transform:uppercase;letter-spacing:0.2em;">Black Friday 2026</div>
</td></tr>
<tr><td class="px" style="padding:0 40px 16px;text-align:center;">
<h1 class="h1" style="margin:0;font-family:Georgia,serif;font-size:48px;line-height:1.05;font-weight:700;color:#0F172A;letter-spacing:-0.03em;">-50%<br>auf alles</h1>
</td></tr>
<tr><td class="px" style="padding:8px 40px 28px;text-align:center;">
<p style="margin:0;font-family:${FONT_STACK};font-size:15px;line-height:1.6;color:#475569;">Nur dieses Wochenende. Alle Filter, alle Duschköpfe, alle Sets.</p>
</td></tr>
<tr><td style="padding:0 0 28px;">
<img src="https://picsum.photos/seed/klair-bf-hero/1200/600" alt="" width="600" style="display:block;width:100%;max-width:600px;height:auto;">
</td></tr>
<tr><td align="center" class="px" style="padding:0 40px 36px;">
<a href="#" style="display:inline-block;padding:18px 40px;background-color:#DC2626;color:#FFFFFF;text-decoration:none;border-radius:10px;font-family:${FONT_STACK};font-size:16px;font-weight:700;letter-spacing:0.01em;">Jetzt shoppen →</a>
</td></tr>
<tr><td align="center" style="padding:24px 40px 32px;background-color:#FAFBFC;border-top:1px solid #F1F5F9;">
<p style="margin:0;font-family:${FONT_STACK};font-size:11px;color:#94A3B8;">klair · Black Friday 2026 · gilt nur 25.-27.11.</p>
</td></tr>
`, { bg: '#FAFBFC', preheader: '-50% auf alles · Nur dieses Wochenende' });

const TPL_USER_VIPWELCOME = wrap(`
<tr><td align="center" style="padding:48px 24px 32px;">
<span style="font-family:Georgia,serif;font-size:28px;font-weight:700;letter-spacing:-0.02em;color:#0F172A;">klair</span>
<div style="margin-top:8px;font-family:${FONT_STACK};font-size:10px;font-weight:700;color:#A78BFA;text-transform:uppercase;letter-spacing:0.25em;">VIP Member</div>
</td></tr>
<tr><td class="px" style="padding:0 40px 16px;text-align:center;">
<h1 class="h1" style="margin:0;font-family:Georgia,serif;font-size:36px;line-height:1.2;font-weight:700;color:#0F172A;letter-spacing:-0.022em;">Willkommen im inneren Kreis</h1>
</td></tr>
<tr><td class="px" style="padding:8px 40px 32px;text-align:center;">
<p style="margin:0;font-family:${FONT_STACK};font-size:15px;line-height:1.7;color:#475569;">Hi {{customer}},<br><br>du bist jetzt VIP — das heißt: 14 Tage früher Zugang zu neuen Drops, exklusive Rabatte und Premium-Support.</p>
</td></tr>
<tr><td style="padding:0 40px 32px;">
<table cellspacing="0" cellpadding="0" border="0" width="100%" style="background:linear-gradient(135deg,#1E1B4B 0%,#3B0764 100%);border-radius:12px;">
<tr><td style="padding:32px;text-align:center;">
<div style="font-family:Georgia,serif;font-size:20px;font-weight:700;color:#FFFFFF;margin-bottom:8px;">Dein VIP-Code</div>
<div style="display:inline-block;padding:14px 28px;background-color:#FFFFFF;color:#0F172A;border-radius:8px;font-family:${MONO_STACK};font-size:18px;font-weight:700;letter-spacing:0.1em;">VIP-2026</div>
<div style="font-family:${FONT_STACK};font-size:12px;color:#A78BFA;margin-top:12px;">unbegrenzt einsetzbar · 15% extra</div>
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:8px 40px 36px;">
<a href="#" style="display:inline-block;padding:15px 32px;background-color:#0F172A;color:#FFFFFF;text-decoration:none;border-radius:10px;font-family:${FONT_STACK};font-size:15px;font-weight:600;">VIP-Drops entdecken</a>
</td></tr>
<tr><td align="center" style="padding:24px 40px 32px;background-color:#FAFBFC;border-top:1px solid #F1F5F9;">
<p style="margin:0;font-family:${FONT_STACK};font-size:11px;color:#94A3B8;">klair · VIP-Programm · Bei Fragen: vip@klair.de</p>
</td></tr>
`, { bg: '#FAFBFC', preheader: 'VIP-Status aktiviert · Code: VIP-2026' });

const TPL_USER_NEWSLETTER = wrap(`
<tr><td align="center" style="padding:32px 24px 0;">
<span style="font-family:Georgia,serif;font-size:24px;font-weight:700;letter-spacing:-0.02em;color:#0F172A;">klair</span>
</td></tr>
<tr><td align="center" style="padding:8px 24px 24px;">
<div style="font-family:${FONT_STACK};font-size:10.5px;font-weight:600;color:#94A3B8;text-transform:uppercase;letter-spacing:0.18em;">Newsletter · April 2026</div>
</td></tr>
<tr><td style="padding:0;">
<img src="https://picsum.photos/seed/klair-newsletter-april/1200/600" alt="" width="600" style="display:block;width:100%;max-width:600px;height:auto;">
</td></tr>
<tr><td class="px" style="padding:32px 40px 12px;">
<h1 class="h1" style="margin:0;font-family:Georgia,serif;font-size:32px;line-height:1.2;font-weight:700;color:#0F172A;letter-spacing:-0.022em;">Frühjahrs-Refresh: 3 neue Filter</h1>
</td></tr>
<tr><td class="px" style="padding:8px 40px 24px;">
<p style="margin:0;font-family:${FONT_STACK};font-size:15px;line-height:1.7;color:#475569;">Hi {{customer}},<br><br>diesen Monat haben wir drei neue Premium-Filter rausgebracht — speziell für hartes Wasser, sensible Haut und besseren Wasserdruck.</p>
</td></tr>
<tr><td class="px" style="padding:0 40px 28px;">
<table cellspacing="0" cellpadding="0" border="0" width="100%">
<tr>
<td width="33%" style="padding:0 8px 0 0;">
<div style="background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
<div style="height:120px;background:linear-gradient(135deg,#7DD3FC,#0EA5E9);"></div>
<div style="padding:12px 14px;">
<div style="font-family:${FONT_STACK};font-size:12px;font-weight:600;color:#0F172A;">Aqua Pure</div>
<div style="font-family:${FONT_STACK};font-size:11px;color:#64748B;">€34,99</div>
</div>
</div>
</td>
<td width="33%" style="padding:0 4px;">
<div style="background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
<div style="height:120px;background:linear-gradient(135deg,#FBBF24,#F59E0B);"></div>
<div style="padding:12px 14px;">
<div style="font-family:${FONT_STACK};font-size:12px;font-weight:600;color:#0F172A;">Soft Skin</div>
<div style="font-family:${FONT_STACK};font-size:11px;color:#64748B;">€39,99</div>
</div>
</div>
</td>
<td width="33%" style="padding:0 0 0 8px;">
<div style="background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
<div style="height:120px;background:linear-gradient(135deg,#6EE7B7,#10B981);"></div>
<div style="padding:12px 14px;">
<div style="font-family:${FONT_STACK};font-size:12px;font-weight:600;color:#0F172A;">Power Boost</div>
<div style="font-family:${FONT_STACK};font-size:11px;color:#64748B;">€44,99</div>
</div>
</div>
</td>
</tr>
</table>
</td></tr>
<tr><td align="center" class="px" style="padding:0 40px 36px;">
<a href="#" style="display:inline-block;padding:14px 28px;background-color:#0F172A;color:#FFFFFF;text-decoration:none;border-radius:10px;font-family:${FONT_STACK};font-size:14px;font-weight:600;">Alle Neuheiten ansehen</a>
</td></tr>
<tr><td align="center" style="padding:24px 40px 32px;background-color:#FAFBFC;border-top:1px solid #F1F5F9;">
<p style="margin:0;font-family:${FONT_STACK};font-size:11px;color:#94A3B8;">klair Newsletter · Du erhältst diese Mail weil du eingetragen bist.</p>
</td></tr>
`, { preheader: '3 neue Filter · Frühjahrs-Refresh' });

const TPL_USER_BIRTHDAY = wrap(`
<tr><td align="center" style="padding:48px 24px 16px;">
<span style="font-family:Georgia,serif;font-size:24px;font-weight:700;letter-spacing:-0.02em;color:#0F172A;">klair</span>
</td></tr>
<tr><td align="center" style="padding:24px 24px 24px;">
<div style="font-size:64px;line-height:1;">🎂</div>
</td></tr>
<tr><td class="px" style="padding:0 40px 16px;text-align:center;">
<h1 class="h1" style="margin:0;font-family:Georgia,serif;font-size:36px;line-height:1.2;font-weight:700;color:#0F172A;letter-spacing:-0.022em;">Happy Birthday, {{customer}}!</h1>
</td></tr>
<tr><td class="px" style="padding:8px 40px 32px;text-align:center;">
<p style="margin:0;font-family:${FONT_STACK};font-size:15px;line-height:1.7;color:#475569;">Heute ist dein Tag — und wir feiern mit dir. Hier ist ein kleines Geschenk:</p>
</td></tr>
<tr><td class="px" style="padding:0 40px 32px;">
<table cellspacing="0" cellpadding="0" border="0" width="100%" style="background:linear-gradient(135deg,#FEF3C7 0%,#FDE68A 100%);border-radius:12px;border:1px solid #FCD34D;">
<tr><td style="padding:32px;text-align:center;">
<div style="font-family:${FONT_STACK};font-size:11px;font-weight:700;color:#B45309;text-transform:uppercase;letter-spacing:0.18em;margin-bottom:8px;">Dein Geburtstags-Code</div>
<div style="display:inline-block;padding:16px 32px;background-color:#FFFFFF;color:#B45309;border-radius:10px;font-family:${MONO_STACK};font-size:22px;font-weight:700;letter-spacing:0.15em;border:2px dashed #FCD34D;">BDAY-25</div>
<div style="font-family:${FONT_STACK};font-size:13px;color:#92400E;margin-top:14px;font-weight:500;">25% auf alles · gültig 7 Tage</div>
</td></tr>
</table>
</td></tr>
<tr><td align="center" class="px" style="padding:8px 40px 36px;">
<a href="#" style="display:inline-block;padding:15px 32px;background-color:#0F172A;color:#FFFFFF;text-decoration:none;border-radius:10px;font-family:${FONT_STACK};font-size:15px;font-weight:600;">Geschenk einlösen 🎁</a>
</td></tr>
<tr><td align="center" style="padding:24px 40px 32px;background-color:#FAFBFC;border-top:1px solid #F1F5F9;">
<p style="margin:0;font-family:${FONT_STACK};font-size:11px;color:#94A3B8;">klair · Schöner Tag, viel Freude — wir denken an dich</p>
</td></tr>
`, { bg: '#FFFBEB', preheader: 'Happy Birthday — 25% Code für dich 🎁' });

// ─── TEMPLATE LIBRARY ─────────────────────────────────────────────────────────
// In Production: dynamisch via Klaviyo-API. Hier Mock-Liste.
export const KLAVIYO_TEMPLATES = [
  { id: 'kt-bf-2026',         name: 'Black Friday 2026',           category: 'marketing',    updated: '2026-03-28', type: 'html_template', html: TPL_USER_BLACKFRIDAY },
  { id: 'kt-vip-welcome',     name: 'VIP Customer Welcome',         category: 'marketing',    updated: '2026-03-20', type: 'html_template', html: TPL_USER_VIPWELCOME },
  { id: 'kt-newsletter-apr',  name: 'Newsletter — April Edition',  category: 'marketing',    updated: '2026-04-01', type: 'html_template', html: TPL_USER_NEWSLETTER },
  { id: 'kt-birthday',        name: 'Customer Birthday',           category: 'marketing',    updated: '2026-02-14', type: 'html_template', html: TPL_USER_BIRTHDAY },
];

// Sample-Daten für Live-Preview (Variablen-Replacement)
export const SAMPLE_VARS = {
  customer: 'Sophie Richter',
  order: '1428',
  tracking: 'DHL-12345-67890',
  eta: '17.04.2026',
  carrier: 'DHL',
  shop: 'Klair Shop',
  product: 'klair Filter Duschkopf',
  value: '39,99',
  event: 'In Sortierzentrum Köln',
};

export function fillTemplateVars(html, vars = SAMPLE_VARS) {
  return (html || '').replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}
