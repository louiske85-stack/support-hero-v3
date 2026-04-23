# Chargeflow — Deep Scan

Ergänzt `README.md`. Erhoben am 22.04.2026 via Playwright-CLI + Browser-Extension. Jeder Unterabschnitt verweist auf das Raw-Snapshot in `./deep/`.

Session-Fingerabdruck (für Reverse-Engineering):
- Business-Name: `emil Kessler`
- Owner-Email: `louiske85@gmail.com`
- Owner-Full-Name: `Louis Keßler Keßler`
- Business-URL: `https://amazon.de/`
- Account-ID (Mongo-style): `69e86456baab15261e375eeb`
- Rolle: `Admin`
- Erstellt: `Apr 22nd, 2026`
- Währung: `USD` (nicht änderbar nach Anlage)
- Account-Status nach Deep-Scan: **API-Key generiert und aktiv** — `API Access Key: pidC7welPW9ZStuBypyIF9bnO6Y8rhFWSIhD4pOg` (Secret masked). Kann unter Settings → Developers widerrufen werden. Kein Payment-Method hinterlegt.

---

## 1. Topbar-Chrome (jede Seite)

### 1.1 Account-Switcher (oben links — Logo + Name + Chevron)
Dropdown beim Klick auf den Chevron (`ref=e13`) zeigt:
- Avatar-Kreis (letter avatar)
- **Business Name** (emil Kessler)
- **Email** (louiske85@gmail.com)
- **Business-URL** (amazon.de — clickable)
- **Account-ID** (Mongo ObjectId — copyable, wahrscheinlich für Support)
- Link **Settings** (→ `/settings`)
- Link **Sign out** (ID `option-sign-out`)
- Section **"Your Customer Success Manager"** mit Button **"Schedule a meeting"** (öffnet Calendly o. ä.)
- Footer: **Terms of Service** · **Privacy Policy**

→ Screen: `deep/topbar-01-account-switcher.png`

### 1.2 Navbar-Actions rechts
In dieser Reihenfolge:
1. **Get $100** (Button, führt zu `/referral-program`)
2. **Feedback & Roadmap** (Icon 1, Tooltip "Feedback & Roadmap" — öffnet ProductFeedback-Board)
3. **Chat with us** (Icon 2, Tooltip "Chat with us" — öffnet Intercom Messenger)
4. **Help Center** (Icon 3, Tooltip "Help Center" — öffnet `help.chargeflow.io` in neuem Tab)

→ Screen: `deep/topbar-04-feedback-roadmap.png`

### 1.3 Referral-Program-Page (`/referral-program`)
- Hero **"REFERRAL PROGRAM / Refer & Earn"** + "How it works"-Link
- Copy: "Refer business leaders like yourself who aim to recover lost revenue and focus on their business growth. We will recover & prevent their disputes, and you both get rewarded."
- Zwei Reward-Cards:
  - **You get $100** — "Redeem via Visa card, Venmo, or donate to charity when they become a customer."
  - **Your friend gets $1,000** — "Your referred friend will get $1,000 in free managed chargebacks—risk-free."
- Email-Input + **Send**-Button (1-Klick-Invite)
- 4 Share-Icons (Facebook / X / LinkedIn / E-Mail, Reihenfolge rein grafisch)
- **Milestone Gifts** (Tier-System 1 · 5 · 10 · 20 Referrals):
  - 5 Referrals → Apple AirPods Pro
  - 10 Referrals → iPhone 16 Plus 256 GB
  - 20 Referrals → MacBook Pro (M3, 14", 16 GB, 256 GB SSD)
  - Carousel-Pfeil ">" für weitere Tiers

→ Screen: `deep/topbar-02-referral.png`

---

## 2. Dashboard (`/dashboard`) — Detail-Tiefen

### 2.1 Greeting (dynamisch)
- Vormittag: "Good morning, Emil! ☀️" (Uhrzeit-abhängig, Name aus `full_name`)
- Sub: "Here's your disputes overview."

### 2.2 Globale Filter-Leiste
- **Date-Range-Picker** (Default "Last 6 Months"). Presets (9):
  `Today · This Week · Last 7 Days · This Month · Last 30 Days · Last 90 Days · This Year · Last 6 Months · Custom`
  - "Custom" öffnet 2-Monats-Kalender mit "Go to the Previous/Next Month"-Pfeilen + **Apply**-Button.
- **View-Toggle** (data-testids):
  - `all-disputes-filter` — alle Disputes (Default)
  - `by-chargeflow-filter` — nur von Chargeflow gemanagte

→ Screen: `deep/dashboard-01-date-picker.png` · Snapshot: `dashboard-01-date-picker.yml`

### 2.3 KPI-Karten (8 Stück, jede mit ℹ-Icon)
Struktur `{label} → {metric1} / {metric2}`:
| Karte | Metrik 1 | Metrik 2 |
|---|---|---|
| Active Disputes | Number of Cases | Total Value |
| Evidence Submitted | Number of Cases | Total Value |
| Under Review | Number of Cases | Total Value |
| Disputes Recovered | Number of Cases | **Revenue Recovered** |
| Disputes Created | Number of Cases | Total Value |
| Estimated Savings | **Time Saved** (Minuten) | Total Money Saved |
| Intentional Fraud Rate | Fraud Cases (Prozent + absolut) | Total Value |
| Win Rate | Win Rate % | **Value Recovery Rate** % |

Jede Karte hat ein ℹ-Icon, das bei Hover einen Tooltip mit Definition zeigt (z. B. was "Under Review" genau bedeutet).

### 2.4 Chart-Widgets (8 Stück)
Alle mit Header (Name + ℹ-Icon + "Last 6 Months"), Toggle "By Value / By Count", Options-Icons (⋯ / Export), und Footer "Was this widget helpful? 👍 👎 💬".

| Widget | Besonderheit |
|---|---|
| Win Rate Trend | Badge "New", Linechart Win Rate vs Recovery Rate |
| Disputes by Reason | Donut/Bar |
| Disputes by Month | Bar |
| Repeat Disputers | Badge "New", eigene Empty-Illustration, "All Time" statt Range |
| Disputes by Processor | Donut/Bar |
| Disputes by Category | Donut/Bar |
| Disputes by Card Network | Donut/Bar |
| Disputes by Country | Choropleth-Map (keine By-Value/By-Count-Toggle) |

Empty-State: *"No data to display — There have been no disputes in the selected period."*

---

## 3. Disputes (`/disputes`) — Detail-Tiefen

### 3.1 Action-Banner oben
**Button "Pending — Automate Now"** (gelb mit rechts Pfeil). Wird bei fehlender Automation eingeblendet.

### 3.2 Zwei Tabs
- **Disputes** (Default) — Liste/Pipeline
- **Automation Optimization 17%** → navigiert zu `/disputes/optimization?referrer=disputes_page` (siehe §3.6)

### 3.3 Pipeline-Strip
Kanban-Counter mit 4 Stages (Read-Only, anklickbar?):
`Optimize Dispute → Processing → Bank Review → Buyer Review`

### 3.4 Status-Filter-Chips oberhalb der Tabelle (11)
`All Disputes · Optimize Dispute · Processing · Open · Buyer Review · Bank Review · Won · Lost · Appealable · Insured · Prevented`

### 3.5 Filter-Panel (Button „Filter" rechts neben Zeitraum-Picker)
Data-testid `expand-widget-filters`. Öffnet eine Filter-Chip-Row mit 7 Dropdowns (jeweils ein Stack aus Icon + Label + Chevron):

| Chip (UI-Label) | data-testid | Optionen |
|---|---|---|
| Status | `filter-header-option-status_names` | 10 Checkboxes: Processing, Open, Buyer Review, Bank Review, Won, Lost, Appealable, Optimize Dispute, Insured, Prevented |
| Response Due | `filter-header-option-response_due_days` | 3 Checkboxes: 1-3 Days · 4-7 Days · 7+ Days |
| Reason | `filter-header-option-reason` | 9 Checkboxes: Not Received, Not As Described, Credit Not Processed, Duplicate Charge, Unauthorized Charge, Canceled Recurring Charge, Fraudulent, Unrecognized, Other |
| Processor | `filter-header-option-processor` | dynamisch aus verbundenen Integrationen |
| Stage | `filter-header-option-stage` | 4 Werte (entsprechend Pipeline) |
| Amount | `filter-header-option-amount` | Range-Slider (Min/Max) |
| State (UI) / `managed_by_chargeflow` | `filter-header-option-managed_by_chargeflow` | 2 Werte: All Disputes · By Chargeflow |

→ Snapshot: `deep/disputes-01-filter-panel.yml` · `disputes-02-status-filter.yml` · `disputes-03-response-due-filter.yml` · `disputes-04-reason-filter.yml` · `disputes-05-processor-filter.yml`

### 3.6 **Automation Optimization** (`/disputes/optimization`) — der versteckte Wizard
Dies ist der Business-Profile-Wizard, der Chargeflow die Daten liefert, um **personalisierte Rebuttal-Letters** zu schreiben. Sidebar mit 6 Sektionen + Gesamt-Score (%):

#### Total Optimization Score
- **17 %** Overall Completion (aktuell)
- "Complete the sections below to tailor and optimize your automation, and boost your optimization score."

| # | Sektion | Status | Mandatory? |
|---|---|---|---|
| 1 | Business Profile | 38 % | ja |
| 2 | Business Policies | 0 % | ja |
| 3 | Checkout Process | 0 % | ja |
| 4 | Verifications | — | **Optional** |
| 5 | Visual Evidence | — | **Optional** |
| 6 | Tools | — | **Optional** |

**Auto-Save-Indicator** ("Auto-Saved ✓") in der rechten unteren Ecke nach jeder Änderung.

#### 3.6.1 Business Profile (`disputes-06-automation-optimization.yml`)
Explainer: "Emphasizing your credibility and reputation — We will incorporate your business information to craft a tailored rebuttal letter that includes essential details, enhancing your credibility and strengthening your reputation with the issuing bank."

- **General information**
  - Business Name (Text, placeholder "e.g., Tesla, Inc.")
  - Business URL (Text, placeholder "e.g., https://www.tesla.com/")
  - Business Description (Textarea, max **1.000 chars**, Counter "0/1,000", langer Placeholder mit Tesla-Beispiel)
- **Business Logo** — Upload (PNG/JPEG/JPG, max **1 MB**, Drag-and-Drop oder "Choose File") + "Example header"-Vorschaubild
- **Business Contact Information**
  - Support Email Address (ℹ-Tooltip)
  - Support Phone number (ℹ-Tooltip, "Optional", Länder-Vorwahl-Picker)
- **Industry** — Combobox (single-select, searchable)
- **"What type of products or services do you sell?"** — Multi-Select Chips: Physical Goods · Digital Goods · Physical Service · Digital Service · Other
- **"What payment models does your business offer?"** — Multi-Select Chips: Subscription · Single Payment · Trial Period · Top Ups · Other

#### 3.6.2 Business Policies (`disputes-07-business-policies.yml`)
Explainer: "Adhering to your policies — We will incorporate your business policies into the rebuttal letter to deliver a strong, valid response to the buyer's claim, significantly enhancing the chances of a favorable resolution."

- **Which business policies are available on your website?** — Multi-Select Chips: Shipping · Cancellation · Refund · Return · Subscription · Gaming · Other
- **Business policy URLs** — dynamische Liste (ein Input pro ausgewählter Policy). Default sichtbar: **T&C Policy** (Placeholder "e.g., mybusinessurl.com/terms-and-conditions-policy")

#### 3.6.3 Checkout Process (`disputes-08-checkout-process.yml`)
Explainer: "Proving an informed buyer purchase — We will incorporate details from your checkout process to demonstrate that the buyer journey is transparent and includes all necessary information for a safe and informed purchase."

4 Multi-Select-Gruppen:
1. **"What elements are available on your website BEFORE the checkout process?"** (12 Chips): T&C Agreement · Product Details · Pricing · Shipping Details · Cancellation Details · Reviews · Order Protection · Stock Availability · FAQ · Size Guide · Support Channels · Other
2. **"What elements are available AFTER the checkout process?"** (11 Chips): Order Confirmation · Digital Receipt · Product Care · Order Modification · Subscription Confirmation · Support Channels · Tracking Information · Est. Delivery Date · Refund Policy · Return Policy · Confirmation Email · Other
3. **"Which form of protection or insurance do you offer for orders?"** (8 Chips): Order Protection · Refund Guarantee · Extended Warranty · Damage Protection · Subscription Freeze · Subscription Transfer · Lifetime Repair · Lifetime Replacement · Other
4. **"When do you ask customers to agree to your Terms & Conditions?"** (3 Chips): Account Creation · Checkout Process · Subscription Sign Up · Other

#### 3.6.4 Verifications (`disputes-09-verifications.yml`) — Optional
Explainer: "Fighting dishonest fraud claims"

3 gleiche Multi-Select-Gruppen für drei Zeitpunkte — je 5 Chips + Other:
- **During sign-up**: Email · Phone · Confirmation Call · Address · Identity Verification
- **After the first purchase**: same 5
- **After every purchase**: same 5

#### 3.6.5 Visual Evidence (`disputes-11-visual-evidence.yml`) — Optional
Explainer: "Strengthening automation with visual evidence — Visual evidence helps us rest our case and provides solid proof to fight invalid dispute claims."

4 File-Upload-Slots, jeder mit "Example"-ℹ-Link und Drop-Zone (PNG/JPEG/JPG, max 1 MB):
1. Order or Subscription Confirmation
2. Payment Receipt Email
3. Refund Confirmation Email
4. Account Creation Confirmation

#### 3.6.6 Tools (`disputes-10-tools.yml`) — Optional
Explainer: "Getting to know your tech stack — We are constantly working to add new integrations to ramp up your disputes with data and improve your win rates. Let us know which platforms you use so we can notify you when they are available."

7 Multi-Select-Chip-Gruppen (Logo + Name):
- **Payment Processors** (14 + Other): Stripe · PayPal · Klarna · Afterpay · Nuvei · Braintree · Affirm · Adyen · Sezzle · Shopify Payments · WooPayments · Wix Payments · Airwallex · Maverick
- **Sale Channels** (9 + Other): Shopify · Wix · WooCommerce · BigCommerce · Magento · eBay · Amazon · Walmart · TikTok
- **Marketing Platforms** (6 + Other): Google · Facebook · Instagram · TikTok · Taboola · Outbrain
- **Customer Communication Platforms** (7 + Other): Gmail · Gorgias · Zendesk · Intercom · HelpScout · Amaze · Kustomer
- **User Activity Logs** (5 + Other): Amplitude · Mixpanel · FullStory · Hotjar · LogRocket
- **Subscription Platforms** (4 + Other): Recharge · Chargebee · Recurly · Stripe Billing
- **Fraud Prevention** (5 + Other): Forter · Riskified · Signifyd · Kount · SEON

> **Take-away:** Chargeflow sammelt hier >100 strukturierte Datenpunkte über den Merchant, um die AI-Rebuttals zu füttern. Das ist der Moat. Unser eigener Service braucht exakt diesen Data-Capture-Layer — sonst generiert das LLM generische Briefe.

### 3.7 Tabellen-Controls
Unterhalb der Status-Chips:
- **Filter** (data-testid `expand-widget-filters`)
- **All Time**-Zeitraum-Button (gleicher Picker wie Dashboard)
- **Search**-Feld ("Search here…")
- **Export**-Button (vermutlich CSV-Download; nicht getestet)

### 3.8 Disputes-Tabelle
Empty-State: *"No search results found — Try again with a different search query"* + Illustration.
Columns (bei Daten): Source · Date · Order ID · Customer · Email · Amount · Reason · Stage · Status + Kontext-Menü.

---

## 4. Prevent (`/prevent`) — Detail-Tiefen

### 4.1 Beta-Banner (oben)
"Prevent is currently in beta. We're working on improving your experience and product performance." + **Thumbs-up/down-Feedback** inline + X zum Dismissen.

### 4.2 Analyzed Transactions Overview (4 KPIs)
Gleiche Struktur wie Dashboard:
| KPI | Metrik 1 | Metrik 2 |
|---|---|---|
| Total Analyzed Transactions | Count | Monetary Value |
| Loss Prevented | Count | Monetary Value |
| Missed Savings | Count | Monetary Value |
| Potential Risk Exposure | **Level** (Low/Medium/High) | — |

### 4.3 Transactions Pipeline (4 Stages)
`Pending → Open → In Verification → Closed Orders`

### 4.4 Sub-Filter-Tabs (oberhalb Tabelle)
`All · Flagged · Pending · Open · In Verification · Closed Orders` + "Last updated less than a minute ago" + Refresh-Button

### 4.5 Tabelle
Columns: **Source · Date · Order ID · Customer · Email · Amount · Recommendation · Status**
Suche: "Search by order ID, customer, or email"
Empty: *"No Transactions Found — We couldn't find any transactions matching your search. Double-check your filters or try using a different keyword."* + **Clear filters**-Button.

### 4.6 Right Sidebar — Marketing + CTA (nur wenn Prevent nicht aktiv)
- Header: **CHARGEFLOW PREVENT** + "Prevent the next chargeback…"
- Collapse: **Key Benefits** (3): Stop Digital Shoplifters · Reduce Financial Losses with Automated Flows · Powered by a Global Network of 15,000+ Merchants
- Collapse: **How It Works** (3): Data collection → Risk assessment → Rules cancel/verify/approve
- **"Prevent Early Access is currently available only for Shopify stores."** + CTA **Sign up for Early Access** + Badge "First 1,000 transactions FREE!"
- Pricing: **$0.4 → $0.2 per scanned transaction, 50 % off until Sep 18!** + "Expecting high-volume? **Contact Sales** for exclusive pricing."
- Link Terms of Use

→ Anmerkung: Rule-Builder unter `/prevent/settings` ist nur aktiv, wenn Shopify verbunden + Prevent-Produkt gebucht. Aus dem Intercom-Nudge (Yuval) bekannt: 3 Actions **Proceed · On Hold · Cancel**.

---

## 5. Alerts (`/alerts`) — Detail-Tiefen

### 5.1 Header-Filter
- **Date-Range** (Default "Jan 22, 2026 - Apr 22, 2026" = Last 90 Days)
- **Processors**-Dropdown (dynamisch, leer bei 0 Integrationen)
- **Descriptors**-Dropdown (dynamisch)

### 5.2 Charts (2)
- **Chargebacks Prevention Trend** — Last 90 Days
- **Alerts by Reason** — Last 90 Days

Empty-State: "No data to display — There have been no disputes in the Last 90 Days."

### 5.3 Tabelle + Filter-Panel
**Filter-Chips (5):**
| Chip | Optionen |
|---|---|
| Card Brand | dynamic (Visa / MC / Amex / …) |
| Reason | 5 Checkboxes: Fraud · Processing Error · Authorization · Service · General |
| Status | 4 Checkboxes (3 preselected): **Pending · Refund Initiated · Prevented · Alerted** |
| Descriptor | dynamic |
| Processors | dynamic |

Controls: Filter · Zeitraum · Suche · Export · **Clear all filters**

Tabelle hat 10 Spalten (Skeleton-Rows in der Leerdarstellung).

### 5.4 Marketing-Rail (rechts, bei inaktivem Alerts)
- Bulletpoints: "Alerts automatically refunds disputed transactions, avoiding 90 % of all chargebacks before they happen."
- 3 Benefits + 3 How-It-Works-Steps (Identify → Auto-refund → Prevented)
- Stat-Banner: **"You could have prevented 44 disputes in the past 30 days with Chargeflow Alerts"** (dynamisch je Merchant)

---

## 6. Integrations (`/integrations`) — Connect-Flows

### 6.1 Globale Controls
- **Toggle "Hide Coming Soon"** (Default aus)
- **Suche** "Search for integration…"
- 4 Tab-Buttons (Ankerlinks): Payment Processors · Platforms · Subscriptions · Customer Communication

### 6.2 Chargeflow Flows (Zapier)
- Banner: New · "Takes less than 2 minutes"
- "Supercharge your workflows by connecting Chargeflow to 8,000+ apps with our seamless, ready-to-use Zaps!"
- **View Zaps**-Button (öffnet Zapier-App-Seite in neuem Tab)

### 6.3 Verified Connect-Flows (OAuth-Muster)
| Integration | Auth | Redirect-URL | Scopes |
|---|---|---|---|
| **Stripe** | OAuth v2 | `https://app.chargeflow.io/onboarding/integrations/stripe` | `read_write` (client_id `ca_Hw5gclzUeemGsJmsohk5lvVlYxUtcejV`) |
| **PayPal** | OAuth | `https://app.chargeflow.io/onboarding/integrations/paypal` | `openid`, `disputes/read-seller`, `disputes/update-seller`, `disputes/read-buyer`, `applications/webhooks` (client_id `AZf6bOC2aQrSy…`) |
| **Shopify** | Shopify-Login | `accounts.shopify.com/lookup?...&verify=…` | Standard Shopify OAuth |
| **Gmail** | Google OAuth | — | Lesezugriff auf Emails für Evidence-Sammeln |
| **Chargeflow API** | API-Key | `/settings` (Developers-Tab) | Docs unter `docs.chargeflow.io/reference` und `docs.chargeflow.io/docs/getting-started` |

→ Screen: `deep/integrations-01-stripe-oauth.png`

### 6.4 Integrationen-Vollständige Liste (Stand 22.04.2026)

**Payment Processors (27)** — sichtbar nach "Show more":
Shopify Payments · Klarna · PayPal · Stripe · Braintree · Adyen · Airwallex (New) · WooPayments (New) · AfterPay · Checkout.com · Affirm · Nuvei · NMI · Commerce Control · Maverick · Authorize.net (New) · Sezzle · Square · Zenpayments · PayArc · Global Payments · Deposyt · Micamp · Mamopay · Chase Paymentech · Finix Payments · (+ Show more)

**Platforms (15)** — Active 3: **Chargeflow API** (New, "Get Started"), Shopify, WooCommerce (New)
Coming soon (12): Magento · BigCommerce · Wix · SquareSpace · Amazon · Ebay · Walmart · PrestaShop · Square · Volusion · Etsy · Salesforce

**Subscriptions (3):** Recharge · Chargebee · Recurly (Coming soon)

**Customer Communication (5):** Gmail (New) · Gorgias · Zendesk · Intercom (Coming soon) · HelpScout (Coming soon)

**Kachel-Zustände:** Logo + Name + ggf. Badge ("New" / "Coming soon") + Button (**Connect** / **Notify me** / **Get Started**).

---

## 7. Settings (`/settings`) — Detail-Tiefen

Sidebar mit 6 Ankerlinks (einzelne Sections auf einer langen Seite, **keine** separaten Routen):
`Business Details · Account Details · Team Management · Developers · Account Deactivation · Password`

### 7.1 Business Details
Form mit **Save**-Button (disabled bis Änderung). Prefill aus Onboarding:
- Business Name (Text) — "emil Kessler"
- Contact Email (Text) — "louiske85@gmail.com"
- Full Name (Text) — "Emil Kessler"

### 7.2 Account
- **Phone Number** (Länderflagge-Dropdown + Input, Placeholder "1 (702) 123-4567", Default "+1" US)
- **Currency** — disabled (USD - United States Dollar). **Nicht änderbar nach Account-Creation.**

### 7.3 Team Management
Tabelle (Columns: Name · Email · Role · Date Created · Status · ⋮) mit Pagination-Footer ("Showing 1 - 1 of 1 users").
**Add User**-Button → Modal (`deep/settings-01-add-user.yml`):
- Titel: **"Add a new user"**
- Felder: **Name** (Input), **Email** (Input)
- **Confirm and Send Invite**-Button

*Hinweis:* Rolle wird **nicht** im Invite-Modal gesetzt — vermutlich kann der eingeladene User dann die Rolle in der Tabelle via Row-Menü geändert werden (nicht getestet, Default-Rolle wahrscheinlich "User"/"Operator", Owner ist "Admin").

### 7.4 Developers
Zwei Sub-Boxen:

#### 7.4.1 API Access Keys (`deep/settings-02-generate-keys.yml`)
Nach Klick auf **Generate Keys** zeigt die Section:
- **API Access Key** — 40-Zeichen-Public-Key (copyable, e. g. `pidC7welPW9ZStuBypyIF9bnO6Y8rhFWSIhD4pOg`)
- **API Secret Key** — Eye-Icon-Toggle zum Anzeigen, copy + warn "You won't be able to see them again"
- **Enforce HMAC for API requests (Enhanced Security)** — Toggle
- **Revoke**-Button (roter Button → bestätigen)
- Warning-Card: "Keep your API keys safe — Store these keys securely, such as a password manager or secret store."
- Link "Chargeflow API Reference" → `docs.chargeflow.io/reference`

#### 7.4.2 Webhook Endpoints (`deep/settings-03-add-webhook.yml`, `settings-04-webhook-events.yml`)
Nur sichtbar wenn API-Key existiert. **Add Webhook**-Button öffnet Drawer mit zwei Tabs:
- **Webhooks Details**:
  - **Add URL link** (Text, Placeholder "https://example.com/endpoint", Erklärung "A post request will be sent to this URL every time an event is triggered in Chargeflow.")
  - **What update should we send?** — Combobox (Multi-Select), Events (5 getestet):
    1. `webhook.test`
    2. `dispute.created`
    3. `alerts.created`
    4. `alerts.updated`
    5. `alerts.transaction.linked`
  - Sub-Info: "A secret that will be used to sign each request. Used to verify the webhook is sent from Chargeflow."
- **Events and Logs** (zweiter Tab — Runtime-Log pro Delivery, nicht getestet)
- Buttons: **Save** (disabled bis URL+Events) · **Cancel**

Nach Save erscheint Webhook in Liste als zweites Sub-Feature-Panel: **API Events / Events and Logs — "Get a detailed record of all your API events."**

### 7.5 Account Deactivation (`deep/settings-06-deactivate.yml`)
- Erklärung: "After deactivating your account, Chargeflow will no longer handle your disputes"
- Roter Button **"Click here to deactivate your account"** → öffnet Typeform-ähnliches Iframe:
  - Headline: **"Hey Emil, we're sorry to see you go. Your experience and satisfaction are important to us. Before we say goodbye, let's quickly sort out any loose ends."**
  - **Start**-Button + "Takes 3 minutes"-Chip
  - → Retention-Survey, nicht sofortige Löschung

### 7.6 Password (`deep/settings-05-change-password.yml`)
**Change Password**-Button → Drawer:
- **Current Password** (masked input)
- **New Password** (masked input)
- **Confirm Password** (masked input)
- **Save**-Button (keine Strength-Meter im Snapshot sichtbar)

---

## 8. Billing (`/billing`) — Detail-Tiefen

Drei Sidebar-Ankerlinks: **Products · Payment Methods · Promotion**.

### 8.1 Products
Drei Read-Only-Cards mit Icon + Pricing-Badge + Name + Beschreibung + **Learn More**-Button:
- **Chargeflow Automation** — "Pay only **25 %** for recovered disputes" · "Unlock 4x more revenue with Chargeflow AI-powered Automation and save valuable time." · Learn More → `/disputes`
- **Chargeflow Alerts** — "Starting from **$29** / prevented dispute" · "Prevent 90 % of chargebacks and lower your dispute rate with auto-refunding risky disputes." · Learn More → `/alerts`
- **Chargeflow Prevent** — "**$0.4 ~~$0.2~~** / analyzed transaction" · "Stop friendly fraud, block digital shoplifters & prevent the next chargeback before it happens." · Learn More → `/prevent`

### 8.2 Payment Methods
- Empty-State mit **Add a Payment Method**-Button (öffnet Stripe-Setup-Flow, vermutlich via Stripe Elements oder Checkout — wie Onboarding Schritt 3)

### 8.3 Promotion (`deep/billing-01-promotion.yml`)
- Section "Promotion Section" — "Use a coupon code to redeem your discount"
- Label **Coupon** + Textbox "Enter coupon code…" + **Apply**-Button

---

## 9. Notifications (`/notifications`) — Detail-Tiefen

Drei Sidebar-Ankerlinks: **Automation · Alerts · Coming Soon** (alle auf einer Seite).

Header: "Notifications — Choose what messages you'd like to receive from Chargeflow."

Jeder Eintrag: Label + Beschreibung + **einzelner Toggle-Switch** (single-channel, vermutlich E-Mail; keine Email/Push-Differenzierung im DOM).

### 9.1 Automation / Dispute Management
- **Dispute Won** (`name="wonDispute"`) — "Receive a notification when a dispute is won."

### 9.2 Alerts (Badge "For Alerts Customers Only")
- **New Alert Prevented** — "We will notify you each time a new alert is prevented."
- **Alerts Weekly Report** — "Receive a weekly summary of your Alerts status."

### 9.3 Coming Soon (disabled/Preview mit Badge "Coming soon")
Intro: "Get a sneak peek at upcoming notification settings aimed at enhancing your dispute-tracking."
- **Evidence Submitted** — "Receive a notification when an evidence is submitted."
- **Weekly Summary** — "Receive a notification with a weekly summary."
- **Additional Evidence Needed** — "Receive a notification when a dispute is missing some necessary evidence."
- **Insights & Recommendations** — "Receive notifications on unusual disputes patterns or activity that requires your attention."
- **Milestone Reached** — "Receive a notification when you reach new milestones within your Chargeflow account."
- **Chargeback Ratio Increase** — "Receive a notification when your chargeback ratio increases."

---

## 10. Dritt-Services & Embeddings — Tech-Stack-Evidence

| Was | Wo | Wie |
|---|---|---|
| **Stripe Elements** | Onboarding Step 3, Billing Add-Payment | `<iframe>` unter `stripe.com`, Link Autofill |
| **Stripe Connect** | Integrations → Stripe | OAuth v2 Flow, client_id `ca_Hw5gclzUeemGsJmsohk5lvVlYxUtcejV`, Scope `read_write` |
| **PayPal OAuth** | Integrations → PayPal | Scopes `openid`, `disputes/*`, `applications/webhooks` |
| **Shopify OAuth** | Integrations → Shopify, Prevent-Early-Access | `accounts.shopify.com/lookup?…&verify=…` |
| **Intercom Messenger** | Überall | iframes `intercom-messenger-frame`, `intercom-tour-frame`, Product-Tour via `data-testid="tour-next-step-button"` |
| **Intercom Product Tour** | First-Login Dashboard | 9 Steps, manuell „Next"/„Done"/„Snooze" |
| **Zapier** | Integrations → Chargeflow Flows | Button "View Zaps" → Zapier-App (`8,000+ apps`) |
| **Typeform-style Deactivation Survey** | Settings → Deactivate | iframe-embedded, 3-Minuten-Flow |
| **Chargeflow API / Docs** | Settings → Developers | `docs.chargeflow.io/reference`, `docs.chargeflow.io/docs/getting-started` |
| **Help Center** | Topbar Icon 3 | `help.chargeflow.io` |

### 10.1 SPA-State-Clues
- `document.title` wechselt pro Route: "emil Kessler - Chargeflow" (Dashboard) · "Disputes - Chargeflow" · "Billing - Chargeflow" · "Settings - Chargeflow" etc.
- Alle Navigationen bleiben im gleichen React-Root (`#navbar-container` mit zwei children: links-Nav + rechts-Actions).
- Styled-Components-Klassennamen (`sc-XYZ ABC`) → verrät Styled-Components (kein Tailwind).

### 10.2 Wichtige DOM-Signale (Reverse-Engineering-Referenz)
- `data-testid="all-disputes-filter"` / `by-chargeflow-filter` — Dashboard-View-Toggle
- `data-testid="expand-widget-filters"` — Filter-Panel öffnen/schließen (generisch)
- `data-testid="filter-header-option-{feld}"` — Pro Filter-Chip (status_names, response_due_days, reason, processor, stage, amount, managed_by_chargeflow)
- `#navbar-container` — globale Top-Nav
- `#wonDispute` + `name="wonDispute"` — Notification-Toggle-Pattern
- `#option-Settings` / `#option-sign-out` — Account-Switcher-Menu-Items

---

## 11. Ergänztes Datenmodell (jetzt wirklich vollständig)

Zusätzlich zu §4 im README:

### 11.1 `BusinessProfile` (für Rebuttal-Generierung)
```
business_name, business_url, business_description (1000 chars max),
business_logo_url (PNG/JPEG/JPG, 1MB),
support_email, support_phone_country, support_phone_number,
industry (single-select),
product_types: [physical_goods, digital_goods, physical_service, digital_service, other],
payment_models: [subscription, single_payment, trial_period, top_ups, other]
```

### 11.2 `BusinessPolicy`
```
types: [shipping, cancellation, refund, return, subscription, gaming, other],
urls: { [policy_type]: url }
```

### 11.3 `CheckoutProfile`
```
pre_checkout_elements: [t_and_c, product_details, pricing, shipping_details, cancellation_details, reviews, order_protection, stock_availability, faq, size_guide, support_channels, other],
post_checkout_elements: [order_confirmation, digital_receipt, product_care, order_modification, subscription_confirmation, support_channels, tracking_information, est_delivery_date, refund_policy, return_policy, confirmation_email, other],
protections: [order_protection, refund_guarantee, extended_warranty, damage_protection, subscription_freeze, subscription_transfer, lifetime_repair, lifetime_replacement, other],
t_and_c_moments: [account_creation, checkout_process, subscription_sign_up, other]
```

### 11.4 `VerificationProfile`
```
at_signup: [email, phone, confirmation_call, address, identity, other],
after_first_purchase: [...same 5...],
after_every_purchase: [...same 5...]
```

### 11.5 `VisualEvidence` (Global + pro Dispute)
```
order_confirmation_screenshot, payment_receipt_email, refund_confirmation_email, account_creation_confirmation
```

### 11.6 `ToolStack` (Tech-Stack-Inventar, nur für AI-Rebuttal-Kontext)
```
payment_processors: string[], sale_channels: string[],
marketing_platforms: string[], communication_platforms: string[],
user_activity_logs: string[], subscription_platforms: string[],
fraud_prevention: string[]
```

### 11.7 `Webhook`
```
url, events: ['webhook.test', 'dispute.created', 'alerts.created', 'alerts.updated', 'alerts.transaction.linked'],
signing_secret, status, last_delivery
```

### 11.8 `ApiKey`
```
id, label, access_key (40 char public), secret_key (one-time view),
hmac_enforced: bool, created_at, created_by, revoked_at
```

### 11.9 `Notification`
```
user_id,
channels: { dispute_won, new_alert_prevented, alerts_weekly_report },
coming_soon_preview: { evidence_submitted, weekly_summary, additional_evidence_needed, insights_and_recommendations, milestone_reached, chargeback_ratio_increase }
```

### 11.10 `ReferralProgram`
```
user_referral_code, referral_link,
milestones: { 5: 'AirPods Pro', 10: 'iPhone 16 Plus', 20: 'MacBook Pro M3 14"' },
reward_per_referral: '$100 (Visa/Venmo/Charity)',
referred_user_reward: '$1000 free managed chargebacks',
trigger_threshold: '$1500 managed chargeback volume'
```

---

## 12. Für unseren Dispute-Service — Konkrete zusätzliche Empfehlungen

Diese ergänzen §7 im README:

1. **Bau „Automation Optimization" als ZWEITEN Wizard** (nach dem 3-Step-Onboarding). Das ist die Datenbasis für personalisierte Rebuttal-Briefe. Score-Gamification (Prozent pro Section + Overall) erhöht Completion-Rate.
2. **Datenfelder buchstäblich 1:1 klauen** (§11) — diese Optionen sind von Chargeflow bereits real-world getestet, welche Felder im Rebuttal-Brief nützlich sind. Minimum-Lifecycle V1: `BusinessProfile` + `BusinessPolicy` + `CheckoutProfile` reicht für 80 % der Briefe.
3. **Webhooks schlank starten**: `dispute.created` + `dispute.updated` + `dispute.won` + `dispute.lost` reichen für V1. HMAC-Signing optional toggle-bar.
4. **Date-Range-Picker mit 9 Presets** (§2.2) — direkt übernehmen, inkl. "Last 6 Months" als Default (statt "Last 30 Days"; Chargebacks haben Monate-lange Lifecycles).
5. **Filter-Panel-Pattern:** expandierbare Chip-Row mit je einem Multi-Select-Dropdown pro Dimension. Jeder Chip hat ein `filter-header-option-{field}` testid. Sehr guter Pattern für Compose + Unit-Tests.
6. **Intercom-ähnlicher Product-Tour** als separates iframe — separates System neben der App, weil Tour-Steps oft geändert werden (A/B-Test, Copy-Tweaks ohne Deploy).
7. **Retention-Survey vor Deactivation** (Typeform-Style) — 3-Minuten-Flow statt sofortige Löschung. Churn-Reason-Capture.
8. **Account-Switcher oben-links inkl. Account-ID** — `ObjectId` sichtbar machen für Support-Tickets. Gut für BigCo-B2B.
9. **Referral-Programm mit Milestone-Gifts** — $100 pro Referral + Gifts bei 5/10/20 Referrals + Receive-$1000-managed-chargebacks für Referred-User. Growth-Loop mit unfair-seeming Reward-Größe ist ein starkes Muster.
10. **Notifications als einzelner Toggle pro Typ** (kein Email/Push-Switch) — simpel halten. Email-only reicht für V1. "Coming Soon"-Section als Roadmap-Signal.
11. **Get-Started-Button auf API-Card** → navigiert zu Settings/Developers (Deep-Link statt separater Page). Saubere Lösung.
12. **Stripe + PayPal + Shopify OAuth als Muss**, alles andere als "Notify me"-Coming-Soon capturen (Lead-Capture für Go-to-Market).
13. **`currency` nicht mehr änderbar nach Anlage** — Chargeflow's Design-Entscheidung. Single-currency pro Org vereinfacht alles nachgelagerte (Dashboard, Abrechnung, Reports).
14. **Auto-Saved-Indicator** bei allen langen Formularen (Automation Optimization). "Keine Save-Buttons"-UX reduziert Abbruchrate.
15. **Ember-Style Empty-States mit Illustrationen** (Repeat Disputers, No search results, No Transactions Found) — jedes Empty-State hat eine eigene Illustration + copy + next-action-button ("Clear filters", "Try again"). Niemals nur "No data".

---

## 13. Offene Beobachtungen / nicht abgedeckt

- **Dispute-Detail-View** (Row-Click-Behavior) — kein Test-Dispute verfügbar, Row-Click-Flow nicht verifiziert.
- **Evidence-Submission-Flow** — nur Settings-seitig bekannt (Visual Evidence Section), operatives Evidence-per-Dispute-Upload unbekannt.
- **Prevent-Rule-Builder-UI** — blockiert hinter Shopify-Connect.
- **Team-Invite-Role-Mapping** — Modal fragt nur Name+Email, Rolle-Dropdown möglicherweise in Row-Menü.
- **Integration-Connect-Modal** für Processors, die **nicht** OAuth verwenden (z. B. NMI, Authorize.net) — sehen vermutlich nach API-Key-Formular aus, nicht getestet.
- **HMAC-Toggle-Flow** — wie Chargeflow die Header-Signatur baut (ungetestet).
- **Alerts-Setup-Flow** nach Processor-Connect — wie erfolgt Descriptor-Registrierung?
- **Dunning + Retry-Logik** für Payment-Method-Failures — nicht im UI sichtbar.
- **Mobile-View** — nicht getestet.
- **Billing-Invoices-Page** — nicht verlinkt, vermutlich nur sichtbar nach erster Zahlung.

Nächste Session-Kandidaten:
1. Test-Dispute via Stripe-Test-Mode anlegen → Dispute-Detail + Evidence-Flow + Row-Actions.
2. Shopify-Test-Store anbinden → Prevent-Rule-Builder + Early-Access-Journey.
3. Chargeflow-API-Key verwenden → Endpoints live ausprobieren, Webhook live triggern.

---

*API-Key nicht widerrufen (Session-Artefakt). Bei Bedarf in Settings → Developers → Revoke.*
