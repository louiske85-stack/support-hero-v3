# Rich Panel — Feature-Inventar

Scan: 2026-04-18 · Quelle: Live-Session über Playwright MCP Extension (Account: Louis Keßler / Alovo, Free Trial)

---

## Top-Nav (Sidebar)

| Icon | Route | Zweck |
|---|---|---|
| Home | `/home` | Onboarding-Dashboard mit Setup-Tasks + %-Progress |
| Conversations | `/conversations` | Inbox / Helpdesk |
| Configure | `/configure` | Widget- & Self-Service-Konfiguration |
| Analytics | `/analytics` | Reports & Dashboards |
| People | `/insights/people` | Kunden-CRM |
| Campaigns | `/campaigns/all-campaigns/all` | Outbound Chat- & Ticket-Kampagnen |
| Channels | `/channels/emails` | Kanal-Settings |

Unter Nav-Leiste: Trial-Countdown mit "Upgrade now"-CTA.

---

## 1. Home / Onboarding-Dashboard

Pattern: "Hi, Louis" + Progress-Bar (`0% complete`) + 3 durchnummerierte Aufgaben als Akkordeon:

1. **Connect channels** — Card-Row mit 7 Kanälen (Email, Facebook, Instagram, Whatsapp, SMS, Aircall, JustCall) + "Connect"-Button je Card + "View more channels"-Link + "Mark as complete"
2. **Setup Customer Widget** — "Set appearance" + "View Widget settings" + Mark as complete
3. **Invite teammates** — "Invite users" + "View users"

Richtig gutes Muster für unser Onboarding.

---

## 2. Conversations (Inbox)

### Struktur

**3-Spalten-Layout:**
- Links: View-Tree (Folder-Browser)
- Mitte: Conversation-Liste
- Rechts: Conversation-Detail + Kunden-Sidebar

### View-Tree (links, kollabierbare Sections)

- **Default**
  - Live Chat (count)
  - My Inbox (count / count)
  - Mentions
  - All
  - Unassigned
  - Drafts
  - Outbox
- **Tasks** — All Tasks, My Tasks
- **Channels** — Emails, Facebook, Instagram, Whatsapp, Aircall, JustCall, SMS (jeweils mit Count)
- **Shared Views** — Awaiting Reply, Trash

Oben: **Compose** + **Search conversations**.

### Conversation-Liste (Mitte)

- Status-Tabs: `Open (N) / Snoozed / Closed`
- **Add Filter** (Builder) + **Newest**-Sort-Dropdown
- Cards: Sender + Customer-Badge, Betreff, Preview-Text, Status-Badge, Brand (z.B. "Alovo"), Assignee mit Avatar "Me", Relativzeit (3h)

### Conversation-Detail (Mitte-Rechts)

- Breadcrumb-Header mit Sender-Name
- Thread mit Customer-Nachrichten + Agent-Antworten
- **Activity Log** inline: "Task Bot · Default rule performed assignment on Apr 18, 09:09 AM" + "Show 1 other activity messages" (kollabierbar)
- Reply-Editor unten mit **"Type # to add a macro"**-Hint (Macros via Keyboard)

### Kunden-Sidebar (ganz rechts)

- Customer Profile mit **Timeline-Button** + **"Edit widgets"** (widgets sind konfigurierbar!)
- Widgets/Sections:
  - Customer Profile
  - **Orders** (Shopify/E-Com)
  - **Draft Orders**
  - **Subscriptions**
  - **Summary**
  - **Other Conversations** (Kunden-Historie)
  - **Notes**

→ **Cool:** Widget-System für den rechten Panel. User kann pro Brand/Workflow einstellen, welche Widgets erscheinen.

---

## 3. Configure (Widget & Self-Service)

**Zweispalten-Layout:** Links Navi, Rechts Live-Preview des Chat-Widgets.

### Linke Navi (Sections)

- **GETTING STARTED**
  - Greetings & styling
  - Configure Modules
- **KNOWLEDGE BASE**
  - General Topics
  - Order Topics
- **LIVE CHAT**
  - Collect customer data
- **SETTINGS**
  - Widget Position
  - Helpcenter Domains
  - Topic Sync
- **HELP** — Self-service guide

### Styling-Optionen (Greetings & styling)

- Greet your customers (Intro-Message)
- Widget colors
- Fonts
- Team avatars
- Custom Launcher (Button/Link triggert Chat)
- Social media links

Oben: **"Make widget visible"** Toggle + **"Preview widget"** Button + Brand-Selector + Language-Selector (English).

Live-Preview zeigt: "Hi There 👋, We are Alovo, feel free to ask us any questions." + "Usually replies in A few hours" + Start-a-conversation-Button + "Powered by Richpanel".

---

## 4. Analytics / Reports

**Links: Dashboard-Tree**
- Benchmarks
- Dashboards:
  - Executive Summary ← Default-View
  - Conversation Distribution
  - Team Performance Summary
  - Self Service
  - CSAT
  - Voice Summary
  - Sidekick AI
  - Social Media AI
- All Reports

**Rechts: Dashboard-Content**
- Toolbar: Breakdown by, Add filters, Last 7 days, No comparison, Day-Granularität
- Widgets z.B.:
  - Conversation Summary (New, Closed, Backlog)
  - **Revenue from Agents** (CX Revenue, CX Conversion Rate) ← `Revenue influenced by agents. Counts sales made by customers within 14 days of talking to support.`

→ **Top-Feature**: Revenue-Attribution. Sie trackken, wie viel Umsatz über Support-Gespräche kam (14d-Attribution).

---

## 5. People / Insights

`/insights/people` — **Kunden-CRM**

- Summary-Cards oben: Customers, Orders, Revenue, AOV, Avg. total spent
- Power Search
- Kunden-Tabelle mit CSV-Download
- "+ Add Data Source" (führt zu `/apps/browse-apps`)

Zweck: zentrale Kundenliste mit Ecommerce-KPIs pro Kunde.

---

## 6. Campaigns

`/campaigns/all-campaigns/all` — **Outbound-Campaigns**

- Tabs: All campaigns / Chat campaigns / Ticket campaigns
- Create-Campaign-Modal mit Radio:
  - **Chat** — "Engage site visitors and direct them to FAQs or start a chat"
  - **Ticket** — "Create a task or a follow-up for your agents when customer performs certain actions"
- Tabelle: Name / Type / Status / Updated at / Schedule
- Default: "Greet website visitors" (Chat, Paused)

→ Use Case unterschiedlich zu unseren Flows: Rich Panel-Campaigns sind **Outbound-Akquise / Proaktive Chats**, unsere Flows sind mehr **Transactional/Support-Automation**. Beides wertvoll.

---

## 7. Settings

Sehr voller Settings-Bereich. Sidebar-Sections:

### 7.1 Channels (10!)
Email, SMS, Facebook/Instagram, Aircall, WhatsApp, Attentive, Hello Rep, Talkdesk, JustCall, Klaviyo, TikTok Shop

### 7.2 Integrations
- My Integrations (`/apps/connected-apps`)
- **API Keys** (`/api-settings`)
- **MCP Integration** (`/settings/mcp`) ← Model Context Protocol (für LLM-Tools!)

### 7.3 Data
- Tags
- Conversation fields
- Customer fields
- Agent forms

### 7.4 Automation
- **Automation Rules** (`/rules`) — klassisches If/Then-Rule-System
- Assignment
- **Task Bots** (`/task-bots`) — Chat-Bots mit Quick-Reply-Buttons
- Spam Filtering Bots
- Follow up on snooze

### 7.5 Intelligence Center (AI)
- **Sidekick settings** (`/sidekick`) — AI-Agent

### 7.6 Users & Teams
- Users, Teams, Agent Shifts, **Audit Logs**, Permissions

### 7.7 Organisation
- General
- Helpdesk settings
- **Business hours**
- **Brands** — Multi-Brand-Support (mehrere Marken in einem Workspace!)
- **Satisfaction Survey** — CSAT-Setup
- **Macros** — Canned Responses (Title / Message / Brand) · via `#` im Reply-Editor
- Billing

### 7.8 Installation
- **Helpdesk importer** — Daten von Zendesk/Gorgias importieren
- Mobile App

### 7.9 Preferences
- Profile, Notifications, Inbox Preferences, 2FA

### 7.10 Advanced
- Qualification Settings
- **Tokens** (= Variable Tokens)
- **Custom Objects** — eigene Datenmodelle
- Object data
- CSV Import

---

## 8. Automation Rules (Tiefgang — das wertvollste Feature)

### Listen-Ansicht (`/rules`)

- Tabs: **All / Assignment rules / Tagging rules / Auto reply rules**
- Tabelle mit Nummer, Titel, Status (Paused/Live), Trigger-Kurzfassung, Action-Kurzfassung
- Default-Library (alle paused):
  1. Where is my order? - Shipped (Tracking URL known)
  2. Where is my order? - Placed >3d ago, Not shipped
  3. Where is my order? - Placed <3d ago, Not shipped
  4. Cancel my order - Tracking URL unknown (high priority)
  5. Cancel my order - Tracking URL known (high priority)
  6. Change shipping address - Tracking URL unknown (high priority)
  7. Change shipping address - Tracking URL known
  8. Items are missing from my order (high priority)
  9. Items are damaged in my order (high priority)
  10. Default Email Autoresponder

### Rule-Editor

Drei Haupt-Blocks: **When / If / Actions**

- **Name**: "Where is my order? - Shipped (Tracking URL known)"
- **When** (Events): z.B. `Add event` → "A customer starts a new conversation"
- **If** (Conditions, AND-Chain):
  - Message does not contain "refund,cancel"
  - Order tracking url is known
  - Last order time less than 30 day(s) ago
  - Message contains "tracking,shipped,not received,status,haven't received,track,didnt get, did not get,hasn't showed up, update"
- **Actions**:
  - Close conversation
  - Tag conversation
  - Radio: **Add a reply** / Send as private DM
  - Subject + FWD/CC/BCC
  - Rich-Text-Body mit **Template-Variablen**: `%First Name%`, `%Order number%`, `%Order Shipped Date%`, `%Order tracking company%`, `%Order tracking url%`
- Toggles:
  - **Skip all subsequent rules if this rule matches** (Mail-Filter-Pattern)
  - Send auto reply via email
- Buttons: Delete / Save rule / Save and set live

→ **Key-Learning**: Diese linearen Rules sind SIMPLER als unser Flow-Builder, aber sehr mächtig für den WISMO/Refund/Cancel-Use-Case. Unser Flow-Builder kann das auch, ist aber für einfache If/Then-Autoreplies overkill.

---

## 9. Task Bots (`/task-bots`)

Einfache Start-Conversation-Bots mit Quick-Reply-Buttons.

Aufbau:
- Name + Icon
- Channels (Facebook, Live Chat)
- "When users start a conversation":
  - Ask for contact details
  - Collect user data
  - Share your typical reply time

Live-Preview rechts zeigt Chat-Widget mit Agent-Name, Typical-Reply-Time + Quick-Reply-Buttons ("Are you an existing customer? Yes / No").

---

## 10. Integrations-Katalog (`/apps/browse-apps`)

**Riesiger Integrations-Katalog, gegliedert in Kategorien:**

### Ecommerce Platforms (13)
Magento · Netsuite · Amazon · WooCommerce · Magento 2.x · TikTok Shop · Fulfil ERP · Custom (Upgrade-gated) · Walmart · Shopify · BigCommerce · Consio · Mobile SDK

### Ecommerce Apps (19!)
- **Subscriptions**: ReCharge · Stay.ai · Skio · Checkout Champ · Loop Subscription · Appstle
- **Returns**: Returnly · Loop Returns · Redo Return · Return Prime · Return Logic · Ready Returns · Aftership Returns
- **Tracking/Shipping**: Aftership Tracking · Shipstation · ShipMonk · Custom Order Tracking
- **Loyalty**: Smile · Okendo

### CRM/CDP
Hubspot · Segment

### Destinations
Hubspot (Data-Sync out)

### Feedback
Stella Connect (Agent-QA + Coaching)

### Custom
**HTTP Target** — Generic Webhook für "any change to a conversation" → externe Systeme (ähnlich Zapier-Trigger)

Pro Karte: Name + Kurzbeschreibung + "No connections" Status-Badge.

---

## 11. Konzepte, die Rich Panel hat, wir (noch) nicht — Priorisierung

### ⭐ High-Impact (direkt übernehmen)

1. **Onboarding-Dashboard mit Progress** (`/home`) — wir haben nichts Vergleichbares. 3 durchnummerierte Steps mit Percent-Progress + Mark-as-complete. Senkt Churn im ersten Nutzer-Monat spürbar.

2. **Automation Rules (Auto-Reply)** — unser Flow-Builder ist mächtig, aber für einfache WISMO-Auto-Replies viel zu komplex. Zusatz-Feature: einfache lineare Rules-Liste mit 10 vorgefertigten E-Com-Standard-Fällen (WISMO, Cancel, Damaged, Missing, Address-Change). Der echte Gewinn: **Pre-built Library** mit den ganz konkreten Condition-Sets (Keywords `"tracking,shipped,not received"` etc.) — das spart dem User Wochen. Wir könnten die sofort aus Rich Panels Default-Rules-Library adaptieren.

3. **Revenue-Attribution ("Revenue from Agents")** — tracken, wie viel Umsatz durch Support-Gespräche kam (14d-Attribution). Killer-KPI für CS-Teams, die ROI belegen müssen.

4. **Custom Objects + Custom Fields** (Conversation Fields, Customer Fields, Object Data) — flexibles Datenmodell, dass jeder Nutzer eigene Entitäten definieren kann (nicht nur unsere Supplier/Pakete-Schema). Wichtig für Enterprise-Ready.

5. **Right-Sidebar Widget-System** mit **"Edit widgets"**: User kann konfigurieren, welche Cards (Orders, Subscriptions, Notes, Summary) im Customer-Panel erscheinen. Wir haben einen festen Panel-Aufbau.

### ⭐ Mid-Impact

6. **Tags + Conversation Fields + Customer Fields als First-Class-Features** (Settings → Data). Wir haben nur implizit Tags, keine First-Class-Custom-Fields. Für Filter/Reporting essentiell.

7. **Macros mit Keyboard-Shortcut `#`** im Reply-Editor. Wir haben bereits Snippets, aber die `#`-Insertion ist deutlich schneller als Dropdown.

8. **Campaigns (Outbound)** — unsere Flows sind reaktiv/transactional. Outbound-Campaigns (Chat-Targeting für Site-Visitors, Re-Engagement-Pushes) sind eine eigene Kategorie. Mittelfristig relevant, wenn wir Richtung Marketing-Expansion gehen.

9. **Brands (Multi-Brand-Workspace)** — ein Workspace, mehrere Marken mit je eigenem Widget, Styling, Macros. Für Agencies/Holdings wichtig.

10. **Business Hours + Agent Shifts** — Out-of-office-Logik und Schicht-Planung. Macht das Handling "Wir melden uns morgen" professionell.

11. **Helpdesk importer** (Zendesk/Gorgias-Import) — enormer Sales-Hebel für Migrations aus Konkurrenz-Produkten.

12. **HTTP Target-Integration** — generische Webhook-Outbound für Events. Öffnet alles für Zapier/Make/n8n-User, ohne dass wir jede Integration selbst bauen müssen.

### ⭐ Low-Impact / Nice-to-have

13. **CSAT-Survey** nach Conversation-Close.
14. **Agent Forms** — strukturierte Eingabe-Formulare für Agenten während Conversations (z.B. bei Refund: Grund erfassen).
15. **Audit Logs** — Wer hat was geändert.
16. **MCP Integration** (unter Integrations) — Rich Panel exposed sich als MCP-Server für LLM-Tools. Wir könnten das auch tun.
17. **2FA für Agenten-Accounts** (Standard-Security).
18. **Spam Filtering Bots** — automatisches Aussortieren von Spam-Conversations.

---

## 12. Konzepte, wo wir BESSER sind (nicht verlieren!)

- **Supplier-/Dropship-Logik** — Rich Panel hat nichts Vergleichbares (Pakete-Statuses, Supplier-Push via WhatsApp, SLA-Eskalation 3-stage, Defekt-Flow mit Foto-Beweis).
- **Pakete-State-Machine** (waiting/transit/pickup/delivered/warning/not-found) — sehr E-Com-DACH-spezifisch, für DHL/DPD/Hermes optimiert. Rich Panel ist eher US-fokussiert (Shopify/Shipstation).
- **Flow-Builder mit Visual-Canvas** — Rich Panels Rules sind linear. Unser Tidio-style Flow-Builder mit Drag&Drop-Nodes ist für komplexe Multi-Step-Flows (Wait, Branching, Fan-Out) klar überlegen.

---

## 13. Nicht gescannt / unklar

- Sidekick AI-Konfiguration im Detail (Page lädt verzögert, nur leerer Placeholder gesehen)
- Neu-Rule-Editor end-to-end (nur Listen-Ansicht + ein existierendes Rule gesehen, kein "Neu anlegen" durchgeklickt)
- Campaign-Builder im Detail (nur Modal-Start gesehen)
- MCP-Integration-Config (`/settings/mcp` — nicht besucht)
- Knowledge Base / Help Center-Artikel-Editor
- Email-Channel-Konfiguration (SMTP/IMAP/OAuth)
