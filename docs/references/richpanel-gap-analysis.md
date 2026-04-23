# Rich Panel — Gap-Analyse vs. Support Hero

**Stand:** 2026-04-19 · **Quelle:** Live-Scan via Playwright-CLI (Tab 2) + Agent-Inventar Support-Hero-Codebase

Alle Findings entspringen dem authentifizierten Rich-Panel-Account `alovo625b0`. Struktur: pro Feature-Rubrik erst was Rich Panel hat, dann Status in Support Hero, dann Empfehlung.

---

## Priorisierungs-Legende

- 🔴 **P0 — Kritisch**: Feature ist Support-Core, fehlt komplett. Differenz zu Rich Panel groß.
- 🟡 **P1 — Wichtig**: Wettbewerbsfähigkeits-Gap. Entweder fehlt ganz oder ist deutlich flacher.
- 🟢 **P2 — Nice-to-have**: Kleinere Lücke, kann später kommen.
- ✅ **Covered**: Support Hero hat äquivalent.

---

## 1. Inbox & Ticket-Handling

### 1.1 Views / Filter

| Rich Panel | Support Hero | Status |
|---|---|---|
| `My Inbox`, `Mentions`, `All`, `Unassigned`, `Drafts`, `Outbox` | Vordefiniert: `all-open`, `mine-open`, `unassigned`, `resolved`, `spam` + Custom-Views | ✅ |
| **Tasks** View (All Tasks · My Tasks) — separate Entität parallel zu Conversations | Keine eigene Tasks-Liste | 🟡 **P1** |
| **Shared Views** (Awaiting Reply, Trash) | Trash fehlt, Awaiting-Reply als Filter möglich | 🟢 P2 |
| **Mentions**-Filter (alle Conversations wo du getagged wurdest) | MentionPicker im Reply, aber kein dedizierter View | 🟡 **P1** |
| **Drafts / Outbox** (Zwischengespeichert + Sent queue) | Keine Drafts-Persistenz im Inbox | 🟢 P2 |

### 1.2 Conversation-Detail

| Rich Panel | Support Hero | Status |
|---|---|---|
| Snooze-Presets (1h/3h/6h/1d/2d/3d/7d + Till-Reply + Custom) | Identisch implementiert | ✅ |
| Tag-Autocomplete mit ~30-Tag-Library | 31 DE-Tags in 6 Kategorien | ✅ |
| Priority-Flag | Über rules möglich, aber UI-Button im Thread? | 🟢 P2 (prüfen) |
| `Copy Ticket URL` / `Print Conversation` im ⋯-Menü | — | 🟢 P2 |
| **Prev / Next** Navigation zwischen Conversations in der View | — | 🟢 P2 |
| **Assignment-Popover** mit Teams (Sales, Support, Fraud, Supply Chain, …) | Einfacher Agent-Picker | 🟡 **P1** — Team-Zuweisungen fehlen |
| Inline **Activity-Log** kollabierbar ("Task Bot performed assignment…") | Vergleichbar via `AuditTab` | ✅ (knapp) |
| Message-Hover-Actions: Forward, Archive-Message, Inline-Reply | Hover-Actions im Thread | 🟡 teilweise |

### 1.3 Reply-Editor

| Rich Panel | Support Hero | Status |
|---|---|---|
| Tabs: **Email / Private Note** | Implementiert | ✅ |
| `#` Macro-Picker | Implementiert | ✅ |
| **AI-Rewrite / AI-Draft** (eigener Icon `text-ai` neben Macros) | Teilweise (AutoSend-Decision), aber kein Inline-Rewrite/Improve/Translate-Button im Editor | 🟡 **P1** |
| Emoji-Picker (`:smile`-Shortcuts) | — | 🟢 P2 |
| Attachments | — (prüfen) | 🟢 P2 |
| **Conversation-Fields inline editieren** (`property-new`) | Keine Conversation-Fields in der UI | 🟡 **P1** |
| Signature-Toggle pro Message | — | 🟢 P2 |
| Pin-Message | — | 🟢 P2 |
| **Send and Close** (Split-Button) | Nicht in einem Button — separat | 🟢 P2 |

### 1.4 Inbox-Layout

| Rich Panel | Support Hero | Status |
|---|---|---|
| `Basic Cards` / `Detailed Cards` — Conversation-Card-Dichte | InboxLayout-Toggle implementiert | ✅ |
| `Split View` / `List View` | Split-Layout implementiert | ✅ |
| **Undo sent message** (X Sekunden Reverse-Send) | — | 🟡 **P1** — erwartetes Feature bei Email |

---

## 2. Automation & Workflow

### 2.1 Automation Rules

| Rich Panel | Support Hero | Status |
|---|---|---|
| Tabs: **All / Assignment / Tagging / Auto reply** | Alle Rules in einer Liste | 🟢 P2 (UI-Kategorisierung) |
| 10 Pre-built Rules: WISMO (3 Varianten), Cancel (2), Change Address (2), Missing, Damaged, Default Autoresponder | 15+ Rules in `rulesLibrary.js` | ✅ — eher besser |
| **Default assignee** (globaler Fallback) | Über Settings/Assignment | ✅ |
| **Task Bots** (separate Automation für Tasks) | — | 🟡 **P1** |
| **Spam Filtering Bots** (5 Subtypes: autoresponders, role-based, marketing, blacklist, whitelist) | Spam-Filter fehlt | 🟡 **P1** |
| **Follow up on snooze** (automatischer Reminder an Kunde bei Snooze) | — | 🟡 **P1** |

### 2.2 Assignment / Routing

| Rich Panel | Support Hero | Status |
|---|---|---|
| **Methods:** Manually / Balanced / Round Robin | SLAPriority-Page vorhanden, aber keine Methoden-Auswahl | 🔴 **P0** |
| **Re-assign on reply** (wenn Agent offline) | — | 🟡 **P1** |
| **Assign on First Message** | — | 🟡 **P1** |
| **Agent Capacity** pro Channel-Typ (Chat vs Ticket, z.B. 4 / 10) | — | 🟡 **P1** |
| Chat-vs-Ticket-Klassifizierung pro Channel | — | 🟢 P2 |

### 2.3 Business Hours

| Rich Panel | Support Hero | Status |
|---|---|---|
| Business-Hours global + pro Brand, Zeitzone-aware | `HoursTab` in Posteingang-Settings | ✅ |

---

## 3. Data-Modeling

| Rich Panel | Support Hero | Status |
|---|---|---|
| **Custom Objects** (User-Defined: Cart, Order, Session, Subscription, Product + frei definierbar) | Feste Entities, keine User-Defined-Objects | 🟡 **P1** |
| **Object data** (Events/Records pro Object) | — | 🟡 **P1** |
| **Conversation fields** (typed Custom-Fields pro Ticket) | Nur Tags — keine typed Fields | 🟡 **P1** |
| **Customer fields** (typed Custom-Fields pro Kunde) | — | 🟡 **P1** |
| **Agent forms** (strukturierte Daten-Erhebung via Form) | — | 🟢 P2 |
| **Qualification Settings / Tokens** | — | 🟢 P2 |
| **CSV Import** (für Customers/Conversations) | — | 🟢 P2 |
| **Helpdesk Importer** (Zendesk/Freshdesk/Intercom-Migration) | — | 🟢 P2 (wichtig bei Vertrieb, sonst P2) |

---

## 4. Customer-Context-Sidebar

| Rich Panel | Support Hero | Status |
|---|---|---|
| Customer Profile (pinned), Orders, Subscriptions, Summary, Other Conversations, Knowledge Base, Notes, Tasks | 7 Widgets: Kundendaten, Tags, Bestellungen, Bestell-Timeline, Schnellaktionen, Notizen, Retouren | ✅ |
| **Draft Orders** Widget | — | 🟢 P2 |
| **Subscriptions** Widget mit Stay.ai/Recharge/Skio/Loop/Appstle-Apps | — | 🟢 P2 |
| **Visited Pages** (Session-Tracking) | — | 🟡 **P1** (für Live-Chat interessant) |
| **Cart Items** | — | 🟢 P2 |
| **Merge Conversations** (in Other-Conversations-Widget) | — | 🟡 **P1** |
| **Smile / Okendo Loyalty-Widget** | — | 🟢 P2 |
| ⭐ **Add custom HTTP widget** (User baut eigenes Widget das beliebigen HTTP-Endpoint queryt) | — | 🟡 **P1** — krasser USP von Rich Panel |

---

## 5. AI / Sidekick

| Rich Panel | Support Hero | Status |
|---|---|---|
| Sidekick (GPT-4, trained on past conversations, drafts) | KI-Autopilot + AIAgentPage mit Knowledge/Test/Settings | ✅ — eher tiefer |
| **Execution Logs** (Draft/AutoSendAllowed/Blocked/NeedsHuman/NeedsSOP) | Logs.jsx | ✅ |
| **Smart-Reply-Inline-Rewrite** im Editor | — | 🟡 **P1** |
| **Summarize / Translate / Sentiment** als On-Message-Actions | — | 🟡 **P1** |
| **MCP Integration** (Model-Context-Protocol für Claude & Co) | — | 🟢 P2 (Anbindung vorbereiten) |

---

## 6. Analytics & Reporting

Rich Panel hat ein massiv größeres Reporting-System:

**Default Dashboards (9):**
- Benchmarks (vs. Industry-Average)
- Executive Summary
- Conversation Distribution
- Team Performance Summary
- Self Service
- CSAT
- Voice Summary
- Sidekick AI
- Social Media AI

**Features:**
- Dashboard-Builder (User kann eigene Dashboards bauen)
- Breakdown-by, Add-Filters, Date-Range, Comparison-Mode, Granularity (Day/Week/Month)
- Widget-Typen: Conversation Summary, Revenue from Agents, Team Performance, Time to Close, First Response Time, Resolved by Automations, Resolved by Self Service, CSAT Summary, Revenue from Self Service, Conversation Overview, Conversations to Order Ratio
- Section-Headings + Text-Blocks in Dashboard für Storytelling
- All-Reports Overview
- Scheduled Reports (Email-Export)
- Time-Zone Selector

**Support Hero:**
- `Analytics.jsx` mit Volume/Action-Mix/Top-SOPs/Response-Time
- Keine Dashboards-Kategorien, kein Builder, keine Benchmarks, keine Revenue-Metriken, kein Breakdown, keine Scheduled-Reports

**Status:** 🔴 **P0** — Analytics ist der Bereich mit dem größten Gap.

---

## 7. Channels & Integrationen

### 7.1 Channels

| Channel | Rich Panel | Support Hero |
|---|---|---|
| Email (Gmail/Outlook/IMAP) | ✅ | ✅ |
| Facebook Messenger + Comments | ✅ | soon |
| Instagram DMs + Comments | ✅ | soon |
| WhatsApp | ✅ | soon |
| SMS | ✅ | — |
| Aircall / JustCall / Talkdesk (Voice) | ✅ | — 🟡 **P1** |
| Hello Rep (Voice) | ✅ | — |
| Attentive (SMS-Marketing) | ✅ | — |
| Klaviyo (Email-Marketing-Sync) | ✅ | Klaviyo-Integration vorhanden |
| TikTok Shop | ✅ | — |
| Live Chat | ✅ | ✅ |

### 7.2 App-Marketplace (Rich Panel: ~40+ Apps)

Kategorien: Ecommerce Platforms (Magento, Netsuite, Amazon, Woo, Walmart, Shopify, BigCommerce, Mobile SDK), Ecommerce Apps (Smile, Stay.ai, Skio, Okendo), CRM/CDP (Hubspot, Segment), Destinations, Feedback, Custom (**HTTP Target** = generischer Outbound-Webhook).

Support Hero: 45+ Integration-Configs (laut Inventar), überwiegend `soon`.

**Status:** 🟡 **P1** — Breite ok, Tiefe fehlt (viele "soon"). Nicht mit kürzester Zeitachse aufschließbar — aber HTTP-Target-Widget (outbound Webhooks) wäre niedrig-hängende Frucht.

### 7.3 Integrationen-Infrastruktur

| Rich Panel | Support Hero | Status |
|---|---|---|
| **API Keys** | — | 🟡 **P1** |
| **MCP Integration** (Settings-Seite) | — | 🟢 P2 |
| **HTTP Target** (outbound Webhooks pro Conversation-Event) | WebhooksTab in Settings | ✅ teilweise |

---

## 8. Campaigns / Proactive Outreach

| Rich Panel | Support Hero | Status |
|---|---|---|
| **Chat Campaigns** (Engage Visitors, FAQ-Direct, proactive Chat) | — | 🟡 **P1** |
| **Ticket Campaigns** (Auto-create Task/Follow-up bei Customer-Action) | — | 🟡 **P1** |
| Campaign-Table mit Status (Running/Paused), Scheduling | — | 🟡 **P1** |

---

## 9. Self-Service / Knowledge-Base

| Rich Panel | Support Hero | Status |
|---|---|---|
| **Greetings & Styling** (Widget-Homepage mit Greeting, Colors, Logo, Fonts, Team-Avatars, Custom Launcher, Social-Links) | Live-Chat AppearanceTab | ✅ (teilweise — Fonts/Custom Launcher/Social-Links fehlen) |
| **General Topics** (Knowledge-Base Artikel) | — | 🔴 **P0** |
| **Order Topics** (kontextuelle Artikel pro Order-Status) | — | 🟡 **P1** |
| **Helpcenter Domains** (Custom Domain für Public KB) | — | 🟡 **P1** |
| **Topic Sync** (Sync mit externer Doku-Quelle) | — | 🟢 P2 |
| **Multi-Lang KB** mit Fallback-Language | Languages-Tab im Live-Chat da | ✅ (Widget-Level) |

**Status:** 🔴 **P0** — Eine öffentliche Knowledge-Base / Help-Center fehlt komplett bei Support Hero.

---

## 10. Team, Permissions, Admin

| Rich Panel | Support Hero | Status |
|---|---|---|
| Users | Team.jsx | ✅ |
| Teams | — | 🟡 **P1** — Richpanel hat Default-Teams (Sales/Support/Fraud/…) |
| **Agent Shifts** (Dienstpläne) | — | 🟡 **P1** |
| **Audit Logs** | — | 🟡 **P1** |
| **Permissions** (granular) | Owner/Admin/Member grob | 🟡 **P1** |
| **Online/Accept-live-chats/Accept-tickets Toggle** pro Agent | — | 🟡 **P1** |
| **2FA Settings** | — | 🟡 **P1** |
| Brands (Multi-Brand) | BrandsTab in Settings | ✅ |

---

## 11. Widget-Config (Rich Panel /configure)

| Rich Panel | Support Hero | Status |
|---|---|---|
| Greet Customer (Intro-Message) | ✅ AppearanceTab (HeaderText, WelcomeMsg) | ✅ |
| Widget Colors | ✅ | ✅ |
| **Fonts** | — | 🟢 P2 |
| Team Avatars | welcomeImage = 'agents' | ✅ |
| **Custom Launcher** (Widget öffnet bei Klick auf beliebige Button/Link) | — | 🟡 **P1** |
| **Social Media Links** | — | 🟢 P2 |
| Widget Position (left/right, spacing, badge) | VisibilityTab | ✅ |
| Configure Modules (Ein-/Aus-Toggles) | ModulesTab | ✅ |
| Collect Customer Data (Pre-Chat-Form) | PrechatTab | ✅ |

---

## 12. Satisfaction Survey / CSAT

| Rich Panel | Support Hero | Status |
|---|---|---|
| CSAT nach Agent-Closure | CsatTab mit 5-Stern/Daumen/NPS, Intro, Delay, Follow-up | ✅ — eher tiefer |

---

## 13. Mobile / Platform

| Rich Panel | Support Hero | Status |
|---|---|---|
| **Download Mobile App** (iOS/Android) | — | 🟡 **P1** (erwartetes Feature für 24/7-Support) |
| Mobile SDK (in Shopper-App) | — | 🟢 P2 |

---

## Zusammenfassung der Top-Gaps

### 🔴 P0 — Kritisch (sollte als nächstes angegangen werden)

1. **Analytics-Dashboard-System** — Dashboards, Widgets, Builder, Benchmarks
2. **Assignment-Methoden** (Round Robin / Balanced / Manual) mit Agent-Capacity
3. **Knowledge Base / Help Center** (öffentliche Artikel-Seite mit Topics)

### 🟡 P1 — Wettbewerbsfähigkeits-Gaps

1. **Tasks als eigene Entität** (parallel zu Conversations) + Task-Bots
2. **Spam Filtering Bots** (5 Subtypes)
3. **Follow-up on snooze** (Kunden-Reminder)
4. **Teams-Zuweisung** mit Default-Teams + Agent-Picker
5. **Inline-AI** im Reply-Editor (Rewrite, Summarize, Translate, Sentiment)
6. **Custom Objects + Conversation/Customer Fields** (typed)
7. **Campaigns** (Chat + Ticket)
8. **Merge Conversations** (im Side-Panel)
9. **Custom HTTP Widget** im Side-Panel (User-defined Data Source)
10. **Agent-Online-Status-Toggle** (Online / Accept-Live-Chats / Accept-Tickets)
11. **Audit Logs + Granulare Permissions + Agent Shifts**
12. **Undo Sent Message**
13. **Voice-Channel** (Aircall/JustCall-Integration)
14. **Visited-Pages Widget** (Session-Tracking im Sidebar)
15. **Mobile App**
16. **API Keys**
17. **Mentions-Filter** (dedizierter View)

### 🟢 P2 — Nice-to-have

- Drafts/Outbox als eigene Views
- Trash-View
- Emoji-Picker, Signature-Toggle, Pin-Message im Editor
- Send-and-Close-Split-Button
- Prev/Next Conversation-Navigation
- Copy-Ticket-URL, Print
- Forward / Archive-Message
- Fonts, Custom-Launcher-Links, Social-Media-Links im Widget
- MCP-Integration
- Helpdesk-Importer
- CSV-Import
- Scheduled Reports
- Breakdown-by / Comparison-Mode in Analytics
- Tagging-Rules / Auto-Reply-Rules als UI-Kategorien (statt eine Liste)

---

## Wo Support Hero stärker ist als Rich Panel

- **Returns-Portal** — komplett standalone Customer-facing Return-Flow (Rich Panel hat das nicht so tief)
- **Posteingang-Settings** mit 11 Tabs (sehr strukturiert)
- **Rules-Library** — 15+ vs 10 pre-built
- **KI-Autopilot** mit eigener Decision-Tracking (Draft/AutoSend/Blocked/…) — Rich Panel Sidekick ist UI-mäßig schlichter
- **Flows-Editor** — Rich Panel hat (im gescannten Bereich) keinen visuellen Flow-Builder
- **Supplier-Modul** — Rich Panel hat gar keinen Lieferanten-Bereich; das ist ein Alleinstellungsmerkmal

---

## Empfohlene nächste Schritte (Reihenfolge)

1. **Knowledge Base / Help Center** als Public-Seite — starker Commercial-Hebel + fehlt komplett
2. **Analytics-Rework** (Dashboard-Struktur mit ~5 Default-Dashboards + Breakdown/Filter/Compare)
3. **Assignment-Methoden** (Round Robin / Balanced / Capacity) — wenig Code, hoher Wert für Scale-Teams
4. **Inline-AI-Actions im Editor** (Rewrite/Improve/Translate) — Low-Effort, direkt im Posteingang
5. **Tasks** als Entität + Task-Bots
6. **Spam-Filter-Bots**
7. **Custom Objects + Conversation Fields** (danach Conversation-Fields im Editor inline editierbar machen)
8. **Campaigns** — Chat-Campaign-Builder kommt nahe an Proactive-Live-Chat-Messages
9. **Audit Logs + Agent Shifts + Granulare Permissions**
10. **Mobile-App-Roadmap-Platzhalter** + API-Keys + MCP-Integration
