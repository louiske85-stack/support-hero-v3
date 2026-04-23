# Chargeflow — Onboarding & App Research

**Quelle:** `app.chargeflow.io` — eingeloggte Session von Louis Keßler (`louiske85@gmail.com`, Account-Name "emil Kessler", Admin, angelegt 22. Apr 2026). Erhoben via Playwright-CLI MCP-Extension am 22.04.2026.

Ziel: Die komplette User-Journey + App-Architektur von Chargeflow erfassen, um einen eigenen Dispute-Service zu bauen.

Alle Screenshots und Raw-Snapshots liegen in `./screens/`.

---

## 1. Onboarding (3 Schritte, "Skip" an jeder Stelle erlaubt)

Progress-Header oben in der Mitte: drei Stepper-Chips + "X / 3" Zähler. Links unten "Need help? Contact Us", rechts "Skip".

### Schritt 1 — Select Products (`screens/01-start.*`)
**Headline:** "First, Select Your Chargeflow Products"
**Sub:** "Choose the products that best fit your needs" / "Join 15,000+ businesses recovering revenue with Chargeflow's Automation, Prevent and Alerts!"

Vier Produkt-Cards, jede mit Checkbox + "LEARN MORE"-Link:

| Produkt | Status | Badge | Pricing | Beschreibung |
|---|---|---|---|---|
| **Automation** | checked + disabled (mandatory) | MOST POPULAR | Pay ONLY for results — 25% fee for recovered chargebacks | Boost your chargeback win rate hands-off, 4x ROI guaranteed, auto-activates after setup |
| **Prevent** | optional | NEW · REQUIRES SHOPIFY | $0.4 ~~$0.2~~ per transaction. First 1,000 scanned FREE | Block high-risk orders before they turn into disputes. Fully automated risk engine. |
| **Insights** | checked + disabled (mandatory) | — | FREE with every product selected | Bird's-eye view into payments and chargebacks in a single dashboard |
| **Alerts** | optional | LOWER YOUR DISPUTE RATE | $29 per deflected chargeback | Deflect 90% of chargebacks, auto-refunding risky disputes |

CTA: "Continue to Connect Integrations" → Schritt 2. Sekundär: "Or skip this step".

**Take-aways fürs eigene Produkt**
- Automation + Insights sind immer an — dort liegt der Pflicht-Value. Optional-Add-Ons (Prevent, Alerts) öffnen zusätzliche SKUs.
- "Pay-on-Performance" als Haupt-Narrativ: 25 % Erfolgsgebühr, $29 pro deflected, $0.2/tx für Scoring. Keine Monatsgebühr im Onboarding sichtbar.

### Schritt 2 — Connect Integrations (`screens/02-integrations.*`)
**Headline:** "Connect Your Integrations"
**Sub:** "Select at least one payment processor to unlock your unified dispute hub and insights in minutes."

**2a · Payment Processors (25 im Onboarding sichtbar)**
Shopify Payments, Klarna, PayPal, Stripe, Braintree, Adyen, Airwallex, WooPayments, AfterPay, Checkout.com, Affirm, Nuvei, NMI, Commerce Control, Maverick, Authorize.net, Sezzle, Square, Zenpayments, PayArc, Global Payments, Deposyt, Micamp, Mamopay, Chase Paymentech.

**2b · Data Enrichment (7)**
Gmail, Shopify, WooCommerce, Recharge, Chargebee, Zendesk, Gorgias (New).

Jede Kachel: Logo + Name + Plus-Icon ("click to connect"). Kein Connect-Modal im Onboarding — der Klick öffnet OAuth o. ä. in einem neuen Fenster.

CTA: "Continue to Add Your Payment Method" / "Or skip this step".

### Schritt 3 — Activate Your Account (Payment Method) (`screens/03-payment.*`)
**Headline:** "Activate Your Account — Almost there! Review your plan and add a card to activate."

Plan-Recap (vier Zeilen mit Icon):
- Insights — "No payment. Forever free with every product selected."
- Automation — "Pay-on-Recovery: 25% fee for won chargebacks." + "How it Works?"
- Prevent — "$0.4 ~~$0.2~~ per screened transaction*. 50% off until Sep 18! + First 1,000 transactions are FREE!" + "How it Works?"
- Alerts — "Pay-on-Deflection: $29 per deflected chargeback." + Badge "Paid via Credit Card" + "How it Works?"

**Card Information** — Stripe-iframe mit Card-Number / MM-YY / CVC + Stripe-Link-Autofill. Trust-Hinweis: "You will not be charged today! In order to activate the Chargeflow services, a payment method on-file is required. You can skip this and add a payment method later."

CTAs: "Finish Setup" (primär) / "Or skip this step" (sekundär) / "Any questions? Click here" (Intercom).

### Schritt 3b — "Not Fully Active" Soft-Wall beim Skip (`screens/04-skip-modal.yml`)
Headline: "Your Account Is Not Fully Active Yet." Sub: "Set up your payment method to activate your selected products across your account."
Video-Thumbnail "Chargeflow onboarding video thumbnail" (Walkthrough).
Zwei CTAs: "Set Up Payment Method" (primär) / "Go to Insights" (sekundär — führt ins Limited-Mode-Dashboard).

**UX-Pattern fürs eigene Produkt:** Payment-Skip ist kein hartes Gate — aber ein Extra-Screen reminder't, mit Video + Split zwischen "Nachholen" und "Trotzdem weiter". Erhöht Conversion ohne Reibung.

---

## 2. Intercom Product Tour — 9 Schritte (`screens/06-tour-01` bis `14-tour-09`)

Popover-Overlay, nummeriert "X of 9", Next/Snooze/Close. Jeder Schritt highlightet ein Sidebar- oder Dashboard-Element.

| # | Titel / Body |
|---|---|
| 1 | **Welcome to Chargeflow!** — "The Insights Dashboard gives you a clear view of your disputes and recovery performance 📊" |
| 2 | **Block risky transactions before they become chargebacks 🛡️** — "Prevent scores every transaction in real time and automatically blocks digital shoplifters." (highlightet Prevent-Sidebar) |
| 3 | **Recover chargebacks automatically with Automation, your revenue engine.** — "Just connect a provider and add a payment method to activate it. Most users recover 4x more starting day one 🚀" |
| 4 | **Alerts refund risky transactions to stop chargebacks before they happen.** — "Perfect for high-risk orders 🛡️" |
| 5 | **Connect Stripe, Shopify, or other providers to unlock full coverage.** — "More connections = more recovered revenue ⚡" |
| 6 | **Keep your account accurate and compliant.** — "Update your Business Details in Settings 🧾" |
| 7 | **Refer a friend and get $100 gift card when their managed chargeback volume reaches $1,500.** — "Your friend gets $1,000 in free chargeback management to get started 💰" (Referral "Get $100" in der Topbar) |
| 8 | **Need help?** — "Chat with us anytime 💬" (Intercom-Launcher) |
| 9 | **You're all set! 🎉** — "You're now ready to recover more, prevent disputes, and grow faster with Chargeflow 🚀" → Button "Done" |

**Muster:** Tour nutzt genau die neuen User-Signale: erst Value/Wow (Insights), dann je Pay-Produkt (Prevent/Auto/Alerts), dann Infrastruktur (Integrations + Settings), dann Referral + Support, Abschluss-Confetti. Für uns reproduzierbar in ~150 LOC mit Tour-Library (z. B. `driver.js`, Shepherd).

---

## 3. Haupt-App — Navigation & Seiten

**Topbar links:** Avatar + Business-Name ("emil Kessler"). **Topbar rechts:** "Get $100" (Referral), Bell, Help, Avatar-Menü.

**Sidebar-Navigation (8 Einträge):**
`Dashboard` · `Prevent BETA` · `Disputes` · `Alerts` · `Integrations` · `Notifications` · `Billing` · `Settings`

Intercom-Launcher fix unten rechts, Product-Tour-iframe eingeblendet bis "Done".

### 3.1 Dashboard (`screens/05-dashboard.yml`, URL `/dashboard`)
**Greeting:** "Good morning, Emil! ☀️ — Here's your disputes overview."

**Globale Filter:** Datum-Range (Default "Last 6 Months", Preset-Picker), Tab-Switch "All Disputes" ↔ "By Chargeflow".

**KPI-Kachel-Row (8 Stück, jede mit "ℹ️" Tooltip-Icon + Zwei-Spalten-Value):**
1. Active Disputes — Number of Cases / Total Value
2. Evidence Submitted — Cases / Total Value
3. Under Review — Cases / Total Value
4. Disputes Recovered — Cases / Revenue Recovered
5. Disputes Created — Cases / Total Value
6. Estimated Savings — Time Saved / Total Money Saved
7. Intentional Fraud Rate — Fraud Cases (% und absolut) / Total Value
8. Win Rate — Win Rate % / Value Recovery Rate %

**Chart-Widgets (8 Stück, jedes mit "Was this widget helpful? 👍👎💬"):**
- Win Rate Trend (Win Rate vs. Recovery Rate, Linienchart — mit "New"-Badge)
- Disputes by Reason (By Value / By Count)
- Disputes by Month (By Value / By Count)
- Repeat Disputers (All Time, "We couldn't find any repetitive disputers" Empty-State, "New"-Badge)
- Disputes by Processor (By Value / By Count)
- Disputes by Category (By Value / By Count)
- Disputes by Card Network (By Value / By Count)
- Disputes by Country (Map oder Liste)

Alle Widgets haben Export-/Filter-Icons in der Ecke.

### 3.2 Disputes (`screens/15-disputes.yml`, URL `/disputes`)
**Action-Banner oben:** gelb, "Pending — Automate Now" (aktiviert Automation).

**Zwei Tabs:** "Disputes" / "Automation Optimization 17%".

**Disputes Pipeline** (Kanban-Counter-Strip, 4 Stages):
Optimize Dispute → Processing → Bank Review → Buyer Review

**Status-Filter-Chips (11):**
All Disputes · Optimize Dispute · Processing · Open · Buyer Review · Bank Review · Won · Lost · Appealable · Insured · Prevented

**Controls:** Filter-Button · Zeitraum ("All Time") · Volltextsuche · Export.

**Empty-State:** "No search results found — Try again with a different search query"

### 3.3 Prevent (`screens/16-prevent.yml`, URL `/prevent`)
Beta-Banner: "Prevent is currently in beta. We're working on improving your experience and product performance." + Feedback Thumbs-up/down.

**Analyzed Transactions Overview** (4 KPIs):
1. Total Analyzed Transactions — Count / Monetary Value
2. Loss Prevented — Count / Monetary Value
3. Missed Savings — Count / Monetary Value
4. Potential Risk Exposure — Level (Low/Medium/High)

**Transactions Pipeline (4 Stages):**
Pending → Open → In Verification → Closed Orders

**Table-Columns:** Source · Date · Order ID · Customer · Email · Amount · **Recommendation** · Status
**Sub-Filters:** All · Flagged · Pending · Open · In Verification · Closed Orders
"Last updated less than a minute ago" + Refresh-Button.
Suche: "Search by order ID, customer, or email".

**Rechte Seiten-Rail — Produktbeschreibung:**
- Key Benefits: "Stop Digital Shoplifters Before It's Too Late" · "Reduce Financial Losses with Automated Flows" · "Powered by a Global Network of 15,000+ Merchants"
- How It Works: 3 Steps (Data collection → Risk assessment → Rules-based cancel/verify/approve)
- "Prevent Early Access is currently available only for Shopify stores."
- CTA: "Sign up for Early Access" + "First 1,000 transactions FREE!"
- Pricing: "$0.4 ~~$0.2~~ per scanned transaction, 50% off until Sep 18!" + "Contact Sales" für high-volume

**Intercom-Nudge (Yuval):** Workflow Automation mit 3 Actions:
- ✅ Proceed — Auto-approve low-risk orders so they ship faster
- ⏸️ On Hold — pause high-risk orders for review before fulfillment
- ❌ Cancel — Block the riskiest orders and refund automatically

Link: "Set your first rule" → `/prevent/settings`.

### 3.4 Alerts (`screens/17-alerts.yml`, URL `/alerts`)
**Filter:** Datum (Default Last 90 Days) · Processors · Descriptors.

**Charts:**
- Chargebacks Prevention Trend (Last 90 Days)
- Alerts by Reason (Last 90 Days)

**Tabelle:** 10 Spalten (unbeschriftet in der Snapshot-Leerzeile, Header werden sichtbar wenn Daten da sind). Filter-Defaults: `Status: Pending, Refund Initiated, Prevented`.

Alerts hat also (mind.) 3 Stati: **Pending · Refund Initiated · Prevented**.

### 3.5 Integrations (`screens/18-integrations.yml`, URL `/integrations`)

**4 Kategorien (Tabs):** Payment Processors · Platforms · Subscriptions · Customer Communication.

**Toggle:** "Hide Coming Soon". Suche: "Search for integration…".

**Sonderbanner oben:** "Chargeflow Flows" (New · "Takes less than 2 minutes") — "Supercharge your workflows by connecting Chargeflow to 8,000+ apps with our seamless, ready-to-use Zaps!" → Zapier-Bridge.

Jede Kategorie ist ein Grid mit Kacheln: Logo · Name · ggf. Status-Badge ("New", "Coming soon") · Button ("Connect" / "Notify me" / "Get Started").

**Payment Processors (27+ mit "Show more"):**
Shopify Payments, Klarna, PayPal, Stripe, Braintree, Adyen, Airwallex (New), WooPayments (New), AfterPay, Checkout.com, Affirm, Nuvei, NMI, Commerce Control, Maverick, Authorize.net (New), Sezzle, Square, Zenpayments, PayArc, Global Payments, Deposyt, Micamp, Mamopay, Chase Paymentech, Finix Payments, …

**Platforms:**
- **Chargeflow API** (New, "Get Started" + Link zu `docs.chargeflow.io/docs/getting-started`)
- Shopify · WooCommerce (New)
- Coming soon: Magento, BigCommerce, Wix, SquareSpace, Amazon, Ebay, Walmart, PrestaShop, Square, Volusion, Etsy, Salesforce

**Subscriptions:** Recharge · Chargebee · Recurly (Coming soon)

**Customer Communication:** Gmail (New) · Gorgias · Zendesk · Intercom (Coming soon) · HelpScout (Coming soon)

> **Wichtig fürs eigene Produkt:** Der Wert von Chargeflow hängt an der Breite dieser Liste. "You can add more than one integration (platform or payment processor) from the same type" — Multi-Account pro Processor wird explizit beworben.

### 3.6 Notifications (`screens/21-notifications.yml`, URL `/notifications`)

**3 Tabs:** Automation · Alerts · Coming Soon.

**Active (Automation):** Dispute Won.
**Active (Alerts, "For Alerts Customers Only"):** New Alert Prevented · Alerts Weekly Report.
**Coming Soon:** Evidence Submitted · Weekly Summary · Additional Evidence Needed · Insights & Recommendations · Milestone Reached · Chargeback Ratio Increase.

### 3.7 Billing (`screens/20-billing.yml`, URL `/billing`)

**3 Tabs:** Products · Payment Methods · Promotion.

**Products (Überblick mit „Learn More"-Button pro Produkt):**
- Chargeflow Automation — "Pay only **25%** for recovered disputes" — "Unlock 4x more revenue with AI-powered Automation and save valuable time."
- Chargeflow Alerts — "Starting from **$29** / prevented dispute" — "Prevent 90% of chargebacks and lower your dispute rate with auto-refunding risky disputes."
- Chargeflow Prevent — "**$0.4 ~~$0.2~~** / analyzed transaction" — "Stop friendly fraud, block digital shoplifters & prevent the next chargeback before it happens."

**Payment Methods:** Liste + "Add a Payment Method"-Button (Stripe-Flow).

### 3.8 Settings (`screens/19-settings.yml`, URL `/settings`)

**6 Tabs:** Business Details · Account Details · Team Management · Developers · Account Deactivation · Password.

**Business Details:**
- Business Name (prefilled "emil Kessler")
- Contact Email (prefilled "louiske85@gmail.com")
- Full Name (prefilled "Emil Kessler")
- Save (disabled bis Änderung)

**Account:**
- Phone Number (Ländercode-Flag-Dropdown + Inputfield, Placeholder "1 (702) 123-4567")
- Currency (USD — United States Dollar, disabled)

**Team Management:**
- Tabelle: Name · Email · Role · Date Created · Status · ⋮
- Aktueller User: "Louis Keßler Keßler · louiske85@gmail.com · Admin · Apr 22nd, 2026 · Active"
- "Add User"-Button
- Rollen (implizit): Admin · (weitere via Modal)

**Developers:**
- API Access Keys — "Generate Keys"-Button · Link auf `docs.chargeflow.io/reference`
- Webhook Endpoints — Combobox + "Add Webhook" (disabled bis API-Key)

**Account Deactivation:** Roter "Click here to deactivate your account"-Button + Hinweis "Chargeflow will no longer handle your disputes".

**Password:** "Change Password"-Button.

---

## 4. Datenmodell — Entities, die wir brauchen

Abgeleitet aus den sichtbaren Feldern/Filtern/Pipelines:

### `Organization` / `Business`
- `id`, `business_name`, `contact_email`, `full_name` (Owner), `phone`, `currency`, `created_at`, `status` (Active/Deactivated)
- `plan`: { `automation`: bool (mandatory), `insights`: bool (mandatory), `prevent`: bool, `alerts`: bool }
- `billing`: payment methods (Stripe), promo codes

### `User`
- `id`, `org_id`, `name`, `email`, `role` (Admin, …), `date_created`, `status` (Active/Invited/…)

### `Integration`
- `id`, `org_id`, `category` (`payment_processor` | `platform` | `subscription` | `customer_communication`)
- `provider` (Stripe, PayPal, Shopify, Gmail, …)
- `status` (Connected, Pending, Error, Coming Soon)
- `credentials` (encrypted), `account_ref`, `connected_at`
- **Multi-instance fähig** (mehrere Stripe-Accounts pro Org)

### `Dispute` (Kern-Entity)
- `id`, `org_id`, `integration_id`, `external_id` (Processor-seitig)
- `order_id`, `order_ref`
- `customer` { name, email, ip, country, … }
- `amount`, `currency`
- `reason_code`, `reason_category` (Fraud, Product not received, Unrecognized, …)
- `card_network` (Visa, MC, Amex, …)
- `processor` (Stripe, PayPal, …)
- `stage` (`optimize` | `processing` | `bank_review` | `buyer_review` | `open` | `won` | `lost` | `appealable` | `insured` | `prevented`)
- `created_at`, `evidence_deadline`, `closed_at`
- `evidence` { submitted_at, docs[], narrative }
- `outcome` { won_amount, recovered_at, insured, … }
- `intent` (friendly / unauthorized / service-issue — für Fraud-Rate)

### `PreventTransaction`
- `id`, `integration_id`, `order_id`, `customer`, `amount`, `date`, `source`
- `risk_score`, `recommendation` (proceed/on_hold/cancel)
- `stage` (`pending` | `open` | `in_verification` | `closed`)
- `action_taken` (auto_approved | held | cancelled), `outcome`

### `PreventRule` (Workflow Automation)
- `id`, `org_id`, `name`, `condition` (risk_score, amount, country, product, …)
- `action` (proceed | on_hold | cancel)
- `priority`, `enabled`, `triggered_count`

### `Alert`
- `id`, `org_id`, `processor`, `descriptor`, `reason`
- `status` (`pending` | `refund_initiated` | `prevented`)
- `date`, `amount`, `created_chargeback_ref`

### `Notification` (User-pref)
- `id`, `user_id`, `category` (automation | alerts | …), `type` (dispute_won, new_alert_prevented, weekly_report, …), `enabled`, `channels` (email/in-app)

### `Webhook`
- `id`, `org_id`, `url`, `events[]`, `secret`, `last_delivery`, `status`

### `ApiKey`
- `id`, `org_id`, `label`, `key_prefix`, `created_by`, `created_at`, `last_used`, `scope`

### `ReferralProgram`
- Pro User Code; reward: `$100` gift card @ `$1,500` managed volume; referred user bekommt `$1,000 free management`.

### KPI-Aggregationen (pro Org + Zeitraum)
Für das Dashboard brauchen wir Materialized Views oder eine KPI-Service-Ebene:
`active_disputes`, `evidence_submitted`, `under_review`, `disputes_recovered`, `disputes_created`, `estimated_savings.time`, `estimated_savings.money`, `fraud_rate`, `win_rate`, `value_recovery_rate`.

Chart-Dimensionen: by_reason, by_month, by_processor, by_category, by_card_network, by_country, repeat_disputers. Alle mit By-Value + By-Count-Toggle.

---

## 5. Pricing-Modell (vollständig)

| SKU | Einheit | Preis | Intro | Mandatory |
|---|---|---|---|---|
| Insights | — | FREE | — | Ja |
| Automation | pro gewonnenem Chargeback | 25 % des zurückgeholten Betrags | — | Ja |
| Alerts | pro deflected Chargeback | $29 flat | — | Nein |
| Prevent | pro analysierter Transaction | $0.2 (statt $0.4, 50 % off) | Erste 1 000 tx gratis, Aktion bis Sep 18 | Nein (nur Shopify) |

Abrechnung: Credit Card on file (Stripe). "You will not be charged today" beim Add-Card-Onboarding.

Referral: $100 Gift-Card, wenn Referred-User > $1 500 managed Chargeback-Volume erreicht; Referred-User startet mit $1 000 free management.

---

## 6. Tech-Signale (für das Reverse-Engineering)

- **Frontend:** SPA (React o. ä.), clientseitiges Routing (alle Sidebar-Links `/disputes`, `/prevent`, …). Seite bleibt mounted, lädt nur Content.
- **Payment:** Stripe Elements (iframe unter `/onboarding` Schritt 3). Stripe Link aktiv (Autofill-Button eingebunden).
- **Support:** Intercom Messenger (iframe `intercom-tour-frame`, Launcher fix unten rechts, Tour-Steps via `data-testid="tour-next-step-button"`).
- **Auth:** OAuth-Options (Shopify, Google, Microsoft) + Email-Passwort. App-Domain `app.chargeflow.io`, Docs `docs.chargeflow.io`, Marketing `www.chargeflow.io`.
- **SEO-State nach Login:** `document.title` spiegelt Business-Name + Seite ("emil Kessler - Chargeflow", "Disputes - Chargeflow", …) → guter UX-Signal für Multi-Tab-User.

---

## 7. Konkrete Empfehlungen für unseren Dispute-Service

1. **Onboarding als 3-Step Wizard bauen**, nicht mehr. Payment am Ende und skipbar (Soft-Wall + Walkthrough-Video statt hartes Gate). Mandatory-Produkte (Automation+Insights) im ersten Schritt bereits checked+disabled.
2. **Dispute Pipeline** muss mindestens 10 Stati abbilden (Optimize, Processing, Bank Review, Buyer Review, Open, Won, Lost, Appealable, Insured, Prevented). Unsere `SupplierFlowsView`-Pipeline-Patterns passen 1:1 — wir können das Kanban-KPI-Strip-Layout übernehmen.
3. **Integrations-Katalog** ist das Differenzierungs-Asset. Start-Shortlist: Stripe · PayPal · Shopify · WooCommerce · Klarna · Braintree. "Notify me" als Coming-Soon-Capture für alles andere. Kategorien: Payment · Platform · Subscription · Customer Comms.
4. **Multi-Account pro Processor** von Tag 1 im Datenmodell vorsehen (Chargeflow wirbt damit aktiv).
5. **KPI-Dashboard**: 8 Karten + 8 Charts reicht für den Wow-Moment. "By Value / By Count"-Toggle überall. Zeitraum-Filter global. "Was this widget helpful?" ist ein eleganter Feedback-Hook für spätere Iteration.
6. **Pricing-UX:** Success-Fee (25 %) + Flat-Fee (Alerts $29) + Per-Unit (Prevent $0.2/tx). Kein monthly Base. "You will not be charged today!" als Vertrauens-Anker.
7. **Prevent/Rules-Engine**: 3-Action-Modell (Proceed/On-Hold/Cancel) ist simpel genug für V1. Rechte-Rail zeigt Product-Marketing + "Sign up for Early Access" solange Beta.
8. **Alerts-Status-Set** minimal: Pending · Refund Initiated · Prevented.
9. **Produkt-Tour** mit 9 Schritten: Dashboard → jedes Pay-Produkt → Integrations → Settings → Referral → Support → Done 🎉. Intercom oder Shepherd.js.
10. **Developer-Tab**: API-Keys + Webhooks. Docs-Link prominent. Webhook erst aktivierbar wenn API-Key existiert.
11. **Referral-Programm** als Akquise-Hebel: User-facing "Get $100"-Button in der Topbar, Reward-Trigger an Volumen-Meilenstein koppeln.
12. **Empty-States** durchgängig mit Helper-Copy und "Clear filters" / "Try again"-Next-Action — nie nur "No data".

---

## 8. Nicht abgedeckt (offen für weitere Session)
- Dispute-Detail-View (es gab keine echten Disputes im Test-Account)
- Evidence-Submission-Flow
- Prevent-Rule-Builder im Detail (nur der "Set your first rule"-Link ist sichtbar)
- Integration-Connect-Flow pro Provider (OAuth / API-Key-Modal)
- Alerts-Onboarding (Provider-Zertifikate, Descriptors)
- Team-Invite-Modal (Rollen-Set, Permissions)
- Mobile-View

Nächste Session: Echte Dispute anlegen (per Stripe-Test-Mode) und End-to-End-Evidence-Flow screenshoten.
