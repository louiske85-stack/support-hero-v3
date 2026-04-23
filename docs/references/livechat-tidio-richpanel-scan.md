# Live-Chat — Deep-Scan Tidio + Rich Panel

Stand: 2026-04-19 · Quelle: Live-Scan via Playwright MCP · Fokus: **Live-Chat-Funktionalität** für Widget, Operator-UI, Automation, AI

---

## A. TIDIO — KOMPLETTINVENTAR

### A.1 Hauptnavigation

| Route | Section |
|---|---|
| `/panel/dashboard` | Dashboard (Setup-Progress, Quick-Actions) |
| `/panel/inbox` | Inbox (Live + Tickets + Lyro + Mentions) |
| `/panel/lyro-ai` | Lyro AI (Knowledge, Behavior, Configure, Playground) |
| `/panel/flows` | Chatbot Flows (My Flows + Templates) |
| `/panel/customers` | Visitors + Segments |
| `/panel/analyticsv2` | Analytics (inkl. Sidekick AI, Social AI) |
| `/panel/getting-started` | Onboarding-Wizard |
| `/panel/integrations` | Integrations-Marketplace |
| `/panel/settings` | Settings (14+ sub-pages) |

### A.2 Inbox / Conversations

**View-Tree (linke Sidebar):**
- **Live conversations**: 👋 Unassigned · 📬 My open · ✅ Solved
- **Tickets**: 👋 Unassigned (99+) · 📬 My open · ✅ Solved
- **＠ Mentions**
- **Lyro AI Agent** (eigener Filter)
- **Views** (custom, pre-filled templates):
  - 🛍️ Products
  - 📖 Order status
  - 📦 Order issues
  - 🚚 Shipping policy
  - (Channel-Views: Messenger, Instagram, WhatsApp)
- **Agents** (per-agent filter)
- **Spam**

**Create a ticket** (Plus-Button in der Nav).

**Empty-State für Live-Chat:** „No active conversations" + **Simulate a conversation** Button (testet Operator-UI ohne echten Chat).

**Channel-Integrations-Onboarding** direkt im Inbox-Empty-State: WhatsApp / Instagram / Facebook Messenger / Tidio widget / Email — mit "Integrate"-Buttons.

### A.3 Widget Appearance-Config (`/panel/settings/live-chat/appearance`)

Komplettes UI mit **Live-Preview-iframe** rechts (Home / Chat / Pre-chat / Minimalized switchbar).

#### A.3.1 Appearance > General
- **Background color** (Color 1, Color 2, … — Farbpaletten-Dropdown)
- **Action color** (Blue, etc.)
- **Brand logo** (Custom branding — Plus-Plan only)

#### A.3.2 Content > **Home-Tab**
- **Welcome image**: Agents collage / Your logo (Radio)
- **Header**: "Hi there 👋" + Emoji-Picker
- **Message**: "Welcome to our website. Ask us anything 🎉" + Emoji-Picker
- **Conversation starters** (Quick-Reply-Chips, jeweils Toggle + Label):
  - "I have a question about the product"
  - "Do you offer discount codes?"
  - "What is my order status?"
  - "What is the exchange policy?"
  - "What is the return policy?"
  - (+ Add new)
- **Online status** (Text): "We reply immediately"
- **Offline status** (Text): "We typically reply within a few minutes." (Link zu Operating Hours)

#### A.3.3 Content > **Chat-Tab**
- **Offline message** (großer Textarea): "We're currently unavailable. We'll get back to you when one of our agents is able to respond. Please provide your email address..."
- **Let visitors create ticket when offline** (Toggle)
- **Privacy policy message** (Toggle)

#### A.3.4 Content > **Pre-chat survey**
- **Display** Toggle (Pre-chat ist mandatory für Visitor wenn an)
- **Message**: "Please introduce yourself:"
- **Survey fields** (Table):
  - **Email** (Required, Placeholder: "Enter your email...", Checkbox: "Ask for newsletter permission")
  - **Department** (Routing — Link zu Departments-Settings)
  - (+ Add new → Name, Phone, Custom)

#### A.3.5 Content > **Minimalized-Tab**
(State wenn Widget zugeklappt)

#### A.3.6 Visibility and position (Desktop + Mobile Tabs)
- **Display** Toggle (Widget ein/aus)
- **Hide on specific pages** (URL-Filter)
- **Hide or display for specific countries** (Geo-Filter)
- **Widget position**: Left / Right
- **Button type**: Corner (Bubble) / Sidebar

#### A.3.7 Multilanguage
- **Default language** (Dropdown: English …)
- **Translations list** mit Flag pro Sprache + "Previewing now"
- Widget matcht Browser-Sprache automatisch, Fallback auf Default

#### A.3.8 Advanced
- **Display widget when agents are offline** (Lyro takes over) — Toggle
- **Background image** (Home tab) — Toggle
- **Enable widget sounds** — Toggle

### A.4 Chat-Page (`/panel/settings/live-chat/chat-page`)
Standalone-Page-Version des Chats (für Link-Sharing).

### A.5 Translations (`/panel/settings/live-chat/translations`)
Pro Sprache editierbare UI-Strings.

### A.6 Chatflows / Flow-Builder (`/panel/flows`)

#### Listen-Ansicht
- Tabs: **My Flows** · Strategies · Sales Flows · Leads Flows · Support Flows · Flows launcher
- Actions: **Import** · **Create from scratch** · **Add from template**
- Stats: Executed / Engagement / Leads acquired
- Filter: Any job · Any status · Any trigger · Newest first
- Table: Name · Executed · Engagement · Active-Toggle · View statistics

#### Support-Flow-Templates (beim Scan gesehen)
Kategorisiert als **Triage / Self-service / Deflect / Initiate**:
- **Handle missed conversations** (Triage)
- **Automate Repetitive Answers** (Self-service)
- **FAQ for Online Store** (Deflect)
- **AI Responder** (Self-service) — "Automate up to 75 % repetitive questions"
- **Respond to greetings (AI)** (Triage)
- **Reactive Welcome Message** (Initiate)
- **Leaving the page** (Initiate) — Exit-Intent
- **Autoresponder for Story Reply** (Instagram-Reactions)
- **Keep in touch on weekends** (Triage, Offline)
- **Track Your Order** (Self-service)
- **FAQ bot for Restaurant** (Deflect)
- **Judge.me — Rating Protector** (Initiate)

#### Flow-Builder-Canvas
- **Top-Toolbar**: Test it out · Close · Activate · "Saved as draft" Status-Indicator
- **Canvas-Controls**: Zoom - + 100 % · Re-center · Edit ↔ Analyze Toggle
- **History**: Undo all · Undo · Redo

#### Triggers (17 Stück, 3 Kategorien)
**Based on visitor's actions on page:**
1. First visit on site
2. Visitor returns to the site
3. Mouse leaves window (Exit-Intent)
4. Visitor scrolls page
5. New event (Custom-Event)
6. Form abandoned
7. The visitor hasn't contacted you for some time
8. Visitor opens a specific page
9. On certain days and times
10. Visitor clicks on chat icon
11. Shopify — Visitor adds to a cart

**Based on visitor's actions in widget:**
12. Visitor clicks the Flow Launcher button
13. Visitor says (Keyword-Trigger)
14. Instagram — Story Reply
15. Visitor selects department

**Based on agents' actions:**
16. Agent doesn't respond during the conversation
17. Agent starts the Flow
18. Agent doesn't take the conversation
19. Agent marks conversation as solved
20. From another Flow

#### Conditions (12 Stück)
- Based on variable (Email, Name, Country etc.)
- Browser
- Operating system
- Mobile
- Returning visitor
- Day
- Current URL
- Language
- Mailing subscriber
- Chat status (agent available?)
- Conversation channel
- **Shopify** — Cart Value

#### Actions (29+ Stück)
- Send a chat message
- Ask a question
- **Decision (Quick Replies)** — Chip-Buttons
- **Decision (Buttons)** — prominent CTAs
- **Decision (Card Messages)** — visuelle Cards
- **Open website in modal** (iframe-Overlay)
- Send an email
- **Delay**
- **Randomize** (A/B-Split)
- Update contact property
- Add a tag / Remove a tag
- API call (REST)
- Send to Zapier
- Flow ended message
- Subscribe for Mailing
- Disable/Enable text input
- Send notification (intern)
- **Assign to an agent**
- **To another Flow** (Sub-Flow)
- **Reassign to a Department**
- Send a coupon code
- Send an event to Google Analytics
- **Send a form** (Multi-Field)
- Update session variable
- Data transformation

**Shopify-spezifische Nodes:**
- Check order status
- Check product availability
- Check shipping details
- Send a coupon code (Shopify)
- Recommend products

### A.7 Lyro AI (`/panel/lyro-ai`)

**Navigation:** Hub · Knowledge (Data sources / Products / Suggestions) · Behavior (Guidance / Actions) · Playground · Configure · Conversations · Analytics

#### Hub
- **Performance KPIs**:
  - **Live conversations**: All · Resolved · Resolution rate
  - **Emails**: All emails · Resolution rate · First-answer rate
  - **Conversations limit**: 0 / 50 (Plan-Limit)
  - **Lyro responds on**: Channel-Badges
- **Test Lyro** Button öffnet Widget-Simulator

#### Knowledge > Data Sources
- Source-Typen: **Manual** (Q&A) · **Website** (crawled URL)
- Row-Spalten: Name · Source-Type · Audience (Lyro / Copilot / both) · Visibility (Everyone / Specific) · Updated · Actions
- Beispiele im Test-Account:
  - "Wie hoch ist die Marge bei Ihren Produkten?" (Manual / Lyro+Copilot)
  - "valkental.com/pages/hilfe" (Website)
  - "valkental.com/pages/faqs" (Website)

#### Knowledge > Products
Shopify-Produkt-Sync für Lyro zur Produkt-Beratung.

#### Knowledge > Suggestions
Lyro schlägt Q&As vor, die häufig im Chat aufkommen aber noch keine Antwort haben.

#### Behavior > Guidance
Freitext-Regeln wie Lyro antworten soll (Ton, Grenzen, Spezialregeln pro Sprache).

#### Behavior > Actions
Lyro kann selbst Actions ausführen (API-Calls, Shopify-Lookups).

#### Playground
Test-Chat mit Lyro (Agent-Side) mit Reset-Funktion.

#### Configure > General-Tab
- **Channels**: Live conversations / WhatsApp / Tickets(Email + Mailboxes)
- **Languages**: Default language + Specific languages (oder All)
- **Identity**: AI Agent name ("Lyro" default) + Company description
- **Contact Properties**: welche Daten Lyro lesen darf (+ "Manage" Link)
- **Customer satisfaction**: Link zu CSAT-Settings

#### Configure > Handoff-Tab
- **Handoff audiences** (Exclude-Liste)
- **When agents are online** (Dropdown: Transfer conversation to agent / Keep conversation / …)
- **When agents are offline** (Dropdown)
- **Predefined answers** (Translatable):
  - Transfer conversation (agents online): "Absolutely! I'm transferring you to a human right away"
  - Transfer conversation (agents offline): "Currently, the team is unavailable..."
  - Keep conversation (no transfer): "I'm sorry, the team is unavailable..."
  - Create a ticket (online agents): "I'll transfer your message to our team..."
  - Create a ticket (offline agents): (gleich)

#### Configure > Audiences-Tab
Audience-Groups definieren (wer kriegt Lyro, wer nicht).

#### Configure > Copilot-Tab
Copilot = Lyro als **Agent-Helper** statt Full-Auto (Draft-Reply-Modus).

### A.8 Customers (`/panel/customers`)

#### Visitors > Now live (1)
- Realtime-Grid mit **Start Chat**-Button pro Row
- Columns: Name (# ID + Status) · Entered (Time on site) · Page (Land + Browser-Icons) · Last visited page (URL) · Start Chat

#### Segments > All contacts
Kunden-Liste mit Filter-Segmenten.

### A.9 Macros (`/panel/settings/macros`)

- **Tabs**: All (7) · #brb · #bye · #flows · #hi · #info · #lead · #offer · #wait
- Jedes Macro hat:
  - **Name** (`#hi`) — als Shortcut im Reply
  - **Message** (Text)
  - **Actions on send**: "No actions on send" (aber konfigurierbar)
- Default-Macros:
  - `#hi` — "Hello there 👋 What can I help you with?"
  - `#brb` — "Let me check that for you real quick, I'll be back in a moment!"
  - `#lead` — "In the meantime, could you please leave your email address..."
  - `#offer` — "By the way, we have an awesome sales going on for a limited time..."
  - `#info` — "I can send you an email with more details..."
  - `#bye` — "You're welcome, please let me know if there's anything else..."
  - `#flows` — "Let me turn on a chatbot that will guide you through..."

### A.10 Workflows (`/panel/settings/workflows`)

- Tabs: My Workflows · Templates
- Create from scratch · Import
- Templates sichtbar:
  - **Auto-solve live conversations** (kein Reply nach X Zeit)
  - **Send automatic ticket reply** (Instant Acknowledgment)
  - **Auto-solve tickets** (kein Reply nach X Zeit)

### A.11 Team (`/panel/settings/team`)

- Tabs: **Agents** / **Departments** / **Roles**
- Agents-Table: Name · Role · 2FA · Operating hours
- **Departments**: Routing-Groups (Empty state: "Organize teams with Departments")
- **Roles**: Permission-Management

### A.12 Service Level Agreements (`/panel/settings/sla`)

- Policies je Mailbox
- Columns: Policy name · Applied to · First reply · Next reply · Hours of operation

### A.13 Customer Satisfaction (`/panel/settings/customer-satisfaction`)

- Tabs: Live conversations · Tickets
- **Send survey for conversations handled by agent** Toggle
- **Question**: "How would you rate your experience talking to us today?"
- **Additional comment**: "Share your feedback (optional)"

### A.14 Fields (`/panel/settings/fields`)

- Tabs: Custom fields / Contact Properties
- Visible in Inbox + verwendbar in Flows

### A.15 Tags (`/panel/settings/tags`)

- "Create a ticket tag" Button
- Tags nutzbar in Flows-Triggern

### A.16 Tracking (`/panel/settings/tracking`)
Events + Custom-Events-Konfiguration.

### A.17 Operating Hours (`/panel/settings/operating-hours`)
Schedule für online/offline-Status-Wechsel.

### A.18 Notifications (`/panel/settings/notifications`)

Table: Notification type × Email / Web notification / Web notification sound (+ Sound-Dropdown "Dong", …)
- **Incoming visitor** (Plan-gated)
- **New ticket and ticket messages**
- **New mention**
- (weitere)
- **Forward email notifications**: Zweitmail bei Offline-Chat

### A.19 Integrations (`/panel/integrations`)
Marketplace mit Apps (Shopify, Zapier, Make, Mailchimp, Stripe, Zendesk-Import etc.).

---

## B. RICH PANEL — LIVE-CHAT-FEATURES

### B.1 Configure (`/configure`)

Linkes Menü:

- **Self Service** (Parent)
  - **Getting Started**:
    - Greetings & styling
    - Configure Modules
  - **Knowledge Base**:
    - General Topics
    - Order Topics
  - **Live Chat**:
    - Collect customer data
  - **Settings**:
    - Widget Position
    - Helpcenter Domains
    - Topic Sync
  - **Help**: Self-service guide

Top: **Brand-Selector** (Alovo) · **Make widget visible** Toggle · **Preview widget** Button

### B.2 Greetings & styling
- Greet your customers (Intro-Message + Language Dropdown)
- Widget colors (Brand-Colors + Logo)
- Fonts
- Team avatars
- **Custom Launcher**: "Launch messenger when user clicks a certain button or link on the website"
- Social media links

Live-Preview zeigt: "Hi There 👋, We are Alovo, feel free to ask us any questions" · "Usually replies in A few hours" · "Send us a message" · "Powered by Richpanel"

### B.3 Configure Modules
Toggles pro Widget-Feature:
- **Live Chat** (ein)
- **General Topics** (ein)
- **Order Topics** (ein)
- **Allow customers to search topics**
- **Select another topic** (ein)
- **Customize homescreen** → "Edit links"
- **Agent favorites** (Set favorite topics in agent knowledge-base)

**Quick-Links im Widget-Home:**
- I'm an existing customer
- I'm a new customer
- Send us a message
- Select another topic

### B.4 Collect Customer Data (Pre-chat Form)
- Tabs: **During business hours** / **Outside business hours**
- Fields: First Name, + Add Input Field
- **Collect contact details** Checkbox (checked)
- Radio: Ask for email & phone / Ask for email only
- **Customer Consent** (separate Consent-Checkbox)
- Pre-chat-Preview zeigt First Name + Email* (required)

### B.5 Widget Position
- **Widget icon position**: Left / Right
- **Spacing from side** (Pixel-Wert)
- **Set timings for widget display**:
  - Visible at all time (Default)
  - Delay when loading widget (Sekunden)
- **Which pages should widget appear on**:
  - Show widget on specific pages (All / Specific / Hidden)
  - URL-Filter: `containing` + Komma-separierte URLs
- **Badge** (Icon-Auswahl für Widget-Launcher)
- **Advanced settings**

### B.6 Knowledge Base
- **General Topics** (allgemeine FAQ-Artikel)
- **Order Topics** (bestellungsbezogene FAQs)
- **Topic Sync** (Sync mit Help-Center)
- **Helpcenter Domains** (Multi-Domain-Hosting)

### B.7 Live-Chat-Conversation-UI
(Aus Deep-Scan bekannt — Rich Panel hat Chat-Conversations als eigenen Kanal im Inbox mit:)
- Separate View "Live Chat" im Conversation-Tree
- Gleicher Rechte-Sidebar-Widget-Editor wie Email (Customer Profile + Orders + Notes etc.)
- 4 Chat-Kanäle als "Chat-like": Live Chat, FB Messenger, Instagram DM, WhatsApp, HelloRep, Klaviyo
- Agent-Capacity-Grenze: max 4 Chat-Conversations pro Agent (Standard)
- **Task Bots** für Pre-Chat-Qualifying (Facebook + Live Chat):
  - Ask for contact details
  - Collect user data
  - Share your typical reply time

### B.8 Macros im Chat
`#`-Shortcut im Reply-Editor, 14+ Default-Macros (aus Deep-Scan), jede kann Actions triggern.

### B.9 Sidekick AI (Copilot)
- GPT-4-basierter **Draft-Reply-Assistent** (nicht Auto-Send)
- Icon `rp-polaris-icon-text-ai` im Reply-Editor

---

## C. GEGENÜBERSTELLUNG + UNSERE GAPS

### C.1 Was beide haben (wir müssen auch)
| Feature | Tidio | Rich Panel | Wir |
|---|---|---|---|
| Widget-Builder mit Live-Preview | ✅ | ✅ | 🟡 Teil |
| Pre-chat-Formular | ✅ | ✅ | ❌ |
| Widget-Position (Left/Right) + Pages-Filter | ✅ | ✅ | ❌ |
| Multi-Language-Widget | ✅ | ✅ (Dropdown) | ❌ |
| Conversation-Starter / Quick-Links | ✅ | ✅ | ❌ |
| Offline-Message / Ticket-Fallback | ✅ | ✅ | ❌ |
| Widget-Sounds / Notifications | ✅ | — | ❌ |
| Operating Hours | ✅ | — | 🟡 (geplant) |
| Macros mit Shortcut | ✅ (`#`) | ✅ (`#`) | ✅ |
| AI Chatbot (Lyro/Sidekick) | ✅ | ✅ | 🟡 (Sidekick Mock) |
| Chatflow/Bot-Builder | ✅ (Canvas) | — | ✅ (Flows) |
| Departments/Teams | ✅ | ✅ | 🟡 |
| SLA | ✅ | ✅ | 🟡 |
| CSAT | ✅ | ✅ | ✅ (im Settings-Tab) |
| Custom Fields | ✅ | ✅ | ✅ |
| Tags | ✅ | ✅ | ✅ |

### C.2 Tidio-USPs die wir nicht haben
1. **Chatflow-Canvas mit 17 Triggern + 29 Actions** — Tidio hat das im Flow-Builder ganz anders ausgebaut. Exit-Intent, Cart-Add, Scroll-Trigger, Form-Abandon sind alles Eventful-Commerce-Features.
2. **Conversation-Simulator** (Button „Simulate a conversation" in Inbox) — Onboarding-Helfer für neue User.
3. **Visitor-Live-Grid** (Now Live) mit **Start Chat**-Button — Agent kann Visitor proaktiv anschreiben.
4. **Custom-Events-Tracking** (`/panel/settings/tracking`) — Website-Events in Chatbot-Triggern nutzen.
5. **Story-Reply-Bot** (Instagram) + **Visitor says**-Trigger (Keyword-Detection).
6. **Randomize-Node** (A/B-Test in Chatbots).
7. **Send to Zapier**-Node direkt im Flow.
8. **Departments mit Routing** (Pre-chat "Department" Field → direkte Zuweisung).
9. **Multilanguage-Widget**: Auto-Detection via Browser + Fallback.
10. **Ticket-Create-on-Offline** (Visitor erzeugt Ticket wenn niemand online).

### C.3 Rich-Panel-USPs die wir nicht haben
1. **Configure Modules** (Toggle-Panel im Widget): Live Chat / Topics / Search / Agent Favorites ein-/ausschaltbar pro Widget.
2. **Quick-Links im Widget-Home**: "I'm an existing customer", "I'm a new customer", "Select another topic" — perfekter Pre-Triage-Filter.
3. **Pre-chat Form mit Business-Hours-Split**: Verschiedene Felder in/außerhalb Öffnungszeiten.
4. **Badge-Picker für Widget-Launcher** (vordefinierte Icons + Custom).
5. **Widget-Preview als Iframe im Builder** (Tidio hat das auch, aber Rich Panel's Version zeigt auch Topic-Navigation).
6. **Knowledge-Base mit General + Order-Topics-Trennung** — Order-Topics zieht Kontext aus Shopify-Order.

### C.4 Unsere USPs (müssen wir behalten)
- Supplier/Dropship-Workflow
- Pakete-State-Machine
- DACH-Carrier (DHL/DPD/Hermes)
- Deutsche UX-Tone

---

## D. KONKRETE EMPFEHLUNG FÜR UNSER LIVE-CHAT-AUSBAU

**Priorität 1 (Must-Have für ein glaubwürdiges Live-Chat-Produkt):**

1. **Widget-Builder mit Tabs** (Home / Chat / Pre-chat / Minimalized)
   - Content-Editor pro Tab mit Live-Preview (wie Tidio)
   - Welcome-Image-Auswahl: Agent-Collage / Logo
   - **Conversation-Starter-Chips** (editierbare Liste wie Tidios 5 Starter)
   - Online/Offline-Status-Texte

2. **Widget-Visibility + Position**
   - Desktop + Mobile getrennt
   - Left/Right + Corner/Sidebar
   - Hide on specific pages (URL-Filter)
   - Hide by country (Geo-Filter)
   - Delay-Load (Sekunden)
   - Badge-Picker (3-5 vordefinierte Launcher-Icons + Custom-Upload)

3. **Pre-chat-Form mit Business-Hours-Variante**
   - Field-Editor (First Name, Email, Phone, Department, Custom)
   - Email-Required-Toggle + Newsletter-Opt-in-Checkbox
   - Department-Field → triggert Routing zur passenden Agent-Gruppe
   - Consent-Checkbox (DSGVO)
   - During / Outside business hours getrennt

4. **Quick-Link-Cards im Widget-Home** (wie Rich Panels Modules)
   - "Bestehender Kunde" / "Neukunde" / "Bestellstatus" / "Retoure starten"
   - Klick → Flow-Trigger oder Knowledge-Base-Article

5. **Offline-Handling**
   - Offline-Message (editierbarer Text)
   - "Let visitors create ticket when offline" Toggle
   - E-Mail-Felder als Fallback

6. **Multilanguage**
   - Default-Sprache + Zusatz-Sprachen
   - Widget matcht Browser-Locale automatisch
   - UI-Strings pro Sprache editierbar

**Priorität 2 (Starke Differenzierung):**

7. **Visitor-Now-Live-Panel**
   - Realtime-Grid mit aktiven Site-Besuchern
   - Columns: Name (oder Anonym), Time-on-Site, Country, Browser, Current-URL
   - **"Start Chat"-Button** — Agent kann Visitor proaktiv anchatten

8. **Chatflow-Canvas-Erweiterung** (haben wir in Flows, aber Live-Chat-spezifische Triggers fehlen)
   - Exit-Intent (Mouse leaves window)
   - Visitor-scrolls (Scroll-Depth)
   - Form abandoned
   - Visitor on specific page
   - Visitor clicks on chat icon
   - Time-on-site
   - Returning visitor
   - **Visitor says** (Keyword-Detection vor AI-Intent)

9. **AI-Copilot-Mode für Live-Chat** (Sidekick-Style, nicht Full-Auto)
   - Draft-Button im Editor → GPT generiert Antwort basierend auf KB + Order-Context
   - "Rewrite / Improve / Shorten / Translate"-Modi
   - Agent kann Draft anpassen vor Senden

10. **Handoff-AI-zu-Agent-Logik**
    - Predefined-Answers (wie Lyro):
      - "Transfer conversation (agent online)"
      - "Transfer conversation (agent offline)"
      - "Create a ticket (agent offline)"
    - Per Channel einstellbar
    - Keyword-Trigger (Visitor sagt "Agent" / "Mitarbeiter" / "Human")

**Priorität 3 (Nice-to-have, Long Tail):**

11. **Departments mit Pre-chat-Routing** (schon Teil von #3 aber separat bauen):
    - Department-Setup-Page
    - Agent → Department-Zuordnung
    - Conversations werden nach Department-Wahl auto-routed

12. **Widget-Sounds + Browser-Notifications**
    - Sound-Picker (Dong, Chime, etc.)
    - Toggle pro Notification-Type

13. **Conversation-Simulator**
    - "Test-Chat starten"-Button in unserem Inbox (wenn 0 Conversations)
    - Öffnet Visitor-Side + Agent-Side split-view

14. **Badge + Custom-Launcher**
    - "Launch messenger when user clicks element X" (Custom-Trigger via JS-Snippet)
    - Social-Media-Links im Widget-Homepage

15. **Auto-Solve-Workflows**
    - Live conversation ohne Reply > X min → auto-close
    - Ticket ohne Reply > X Tage → auto-close

16. **Visitor-Segmentation + Filters**
    - Saved Views mit Filter-Combos (z.B. "Customers from DE with >3 orders")

17. **Story-Reply + Keyword-Bots** (wenn Instagram-Integration)

---

## E. WAS WIR NICHT KLAUEN SOLLTEN

- **Zu aggressive Exit-Intent-Popups** (schädigt UX, ist eher Sales-Trick)
- **"Powered by [Name]"-Footer im Widget** (DSGVO + Brand-Dilution)
- **Newsletter-Opt-in als Pflicht-Feld** vor Chat (verstößt gegen DSGVO wenn nicht optional)
- **Social-Auto-Replies auf Stories** (wirkt unpersönlich wenn falsch deployed)

---

## F. UNGEPRÜFT / LÜCKEN IM SCAN

- Tidio Analytics-Module (zuviel Scope für heute)
- Rich Panel Self-Service-Guide + Knowledge-Base-Article-Editor
- Tidio `/panel/settings/tracking` Custom-Events im Detail
- Beide Plattformen: echte Mobile-App-Inbox
