# Logo Library — Support Hero

Zentrale Library für alle Marken-Logos im Projekt. Alles, was hier liegt, ist via absoluten Pfad erreichbar, z.B. `/logos/integrations/shopify.svg`.

## Ordner-Struktur

```
public/logos/
├── integrations/   # E-Commerce & Workflow-Plattformen (Shopify, Base44, Zapier …)
├── channels/       # Kommunikations-Kanäle (WhatsApp, Gmail, Slack, Outlook …)
├── carriers/       # Versand-Dienstleister (DHL, DPD, UPS, Hermes …)
└── payment/        # Zahlungs-Anbieter (Stripe, PayPal, Klarna …)  ← aktuell ungenutzt
```

## Dateiformat

- **Bevorzugt:** SVG (vektoriell, beliebig skalierbar, klein)
- Fallback: PNG in 2× Auflösung (min. 128×128 px)
- **Namenskonvention:** kleinbuchstaben, Bindestrich bei Mehrwort-Namen
  - `shopify.svg`
  - `whatsapp.svg`
  - `google-drive.svg`
  - `meta-ads.png`

## Wie einbinden im Code

```jsx
<img src="/logos/channels/whatsapp.svg" alt="WhatsApp" width={22} height={22} />
```

Für einheitliches Aussehen gibt es die Komponente `LogoTile` (siehe `src/components/shared/LogoTile.jsx` – kommt noch) — alle Logos werden dort in ein rundes 22×22-Quadrat mit weißem BG und dünnem Rand gepackt.

## Erwartete Logos (aktuell genutzt)

| Kategorie      | Datei                       | Status |
|----------------|-----------------------------|--------|
| integrations   | `shopify.svg`               | 🔲     |
| integrations   | `base44.svg`                | 🔲     |
| channels       | `whatsapp.svg`              | 🔲     |
| channels       | `gmail.svg`                 | 🔲     |
| channels       | `outlook.svg`               | 🔲     |
| channels       | `slack.svg`                 | 🔲     |
| carriers       | `dhl.svg`                   | 🔲     |
| carriers       | `dpd.svg`                   | 🔲     |
| carriers       | `ups.svg`                   | 🔲     |
| carriers       | `hermes.svg`                | 🔲     |

Hake ab wenn hochgeladen.
