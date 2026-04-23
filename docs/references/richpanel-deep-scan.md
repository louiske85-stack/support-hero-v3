# Rich Panel — Deep-Dive Support-Feature-Inventar

Stand: 2026-04-18 · Quelle: Live-Scan Playwright MCP · Fokus: **Support-Features only** (Outbound-Campaigns, Revenue-Reports etc. weggelassen)

---

## 1. Inbox / Conversation Workflow

### 1.1 View-Tree (Linke Sidebar)

Accordion-Sections mit Counts, kollabierbar:

- **Default** — Live Chat · My Inbox (Zahl assigned/unread) · Mentions · All · Unassigned · Drafts · Outbox
- **Tasks** — All Tasks · My Tasks
- **Channels** — Emails · Facebook · Instagram · Whatsapp · Aircall · JustCall · SMS (jeweils mit Channel-Count)
- **Shared Views** — Awaiting Reply · Trash

Oben: **Compose** + **Search conversations** (globale Suche).

### 1.2 Conversation-Liste (Mitte)

- Status-Tabs `Open · Snoozed · Closed` mit Counts
- **Add Filter** (Builder) + Sort-Dropdown (Newest)
- Items: Sender-Name · Customer-Badge · Betreff · Preview · Status · Brand-Badge · Assignee-Avatar (inline) · Relativzeit

**Layout-Selector** (via Icon-Toolbar): `Split Basic` / `Split Detailed` / `List` — User kann die Inbox-Darstellung global umschalten.

### 1.3 Conversation-Detail Toolbar

Icons in Reihenfolge (Top-Bar):
- `←` Zurück zur Liste
- Sender-Name + `∨` Chevron (Profil-Flyout)
- Assignee-Avatar → öffnet Zuweisungs-Popover:
  - Suchfeld „Search agent or team"
  - **Selected** Sektion: aktuell zugewiesen
  - **Unassign** Option
  - **Teams** Liste mit Default-Teams: Sales, Finance & Accounting, Marketing & Advertising, **Customer Support**, Fraud Prevention & Security, Product & Engineering, Supply Chain & Logistics, Warehouse & Fulfillment
- Snooze-Icon → öffnet Dialog mit:
  - **Till Customer Replies**
  - 1 Hour / 3 Hours / 6 Hours / 1 Day / 2 Days / 3 Days / 7 days (jeweils mit exakter Resume-Zeit)
  - **Custom date & time**
- Tag-Icon → Auto-Complete mit pre-populated Tag-Library:
  - gift_card_redemption, international_shipping, product_reviews_and_ratings, account_login/password_assistance, size/fit_assistance, account_closure, damaged_items, coupon_code/promotion_inquiries, order_cancellation, product_availability, product_setup/installation, bulk_ordering, return/exchange_request, product_comparison, dropshipping_inquiries, affiliate_program_inquiries, order_customization, subscription_cancellation, payment_issues, delayed_shipment, … (+Load more)
- Priority-Flag (Mark as high priority)
- `⋯` 3-Dot-Menü: `Copy Ticket URL` · `Print Conversation`
- Prev / Next · **Close** (mit Status-Dot)

### 1.4 Thread

- Customer-Message mit Avatar
- **Inline Activity-Log** (kollabierbar): "Task Bot · Default rule performed assignment on Apr 18, 09:09 AM" — "Show N other activity messages"
- Message-Hover → 3-Dot für Forward/Delete/Archive/Inline-Reply (Icons: `rp-polaris-icon-inline-reply`, `rp-polaris-icon-archive-message`)

### 1.5 Reply-Editor

- Tabs: **Email** / **Private Note**
- `To:` Feld rechts (editierbar)
- Rich-Editor mit Placeholder: **"Type # to add a macro"**
- Icon-Toolbar:
  - `#` Macro-Picker → öffnet Popover mit Macro-Liste + `+Add` + `Manage` Buttons
  - **`rp-polaris-icon-text-ai`** — AI-assistierter Text (vermutlich „Rewrite"/„Improve"/Sidekick-Draft)
  - `rp-polaris-icon-add-emoji-new` Emoji (mit `:smile` / `:heart` Shortcuts)
  - `rp-polaris-icon-editor-attachment-new` Attachments
  - `rp-polaris-icon-property-new` — Conversation-Fields inline editieren
  - `rp-polaris-icon-email-signature` — Signature-Toggle
  - `rp-polaris-icon-pin-outline` — Pin message
- Buttons: **Send and Close** · **Send** (mit Split-Button ∨)

### 1.6 Right-Sidebar: Customer Panel (MODULAR!)

**Header:** `Customer Profile` + **"Edit widgets"**-Link

**Widget-Editor (wenn Edit Widgets geklickt):**
- **Visible widgets** (reorder/remove):
  1. Customer Profile (pinned)
  2. Orders
  3. Draft Orders
  4. Subscriptions
  5. Summary
  6. Other Conversations
  7. Knowledge Base
  8. Notes
- **Add widgets** (verfügbar zum Hinzufügen):
  - Conversation Details
  - Tasks
  - Stay.ai / Recharge / Skio / Loop Subscription / Checkout Champ / Appstle (alle Subscriptions-Apps)
  - Smile (loyalty)
  - Okendo (reviews)
  - Visited Pages (Session-Tracking)
  - Cart Items
- **`+ Add custom HTTP widget`** — User baut eigenes Widget, das Daten von beliebigem HTTP-Endpoint holt!

**Orders-Widget (Detail)**:
- Order-Nummer + Store-Link
- Produkt-Image + Name + Preis
- Status-Pills: Confirmed · Paid · Fulfilled
- `Open in`-Link (z.B. zu Shopify)
- Items in this fulfillment (Zeile pro Artikel mit Menge × Preis)
- **Order-Timeline** (chronologisch mit Timestamps):
  - Order placed on …
  - Confirmed
  - Shipped …
  - Delivered

---

## 2. Automation Rules (Deep-Dive — das Herzstück)

### 2.1 Listen-Ansicht `/rules`

- Tabs: **All · Assignment rules · Tagging rules · Auto reply rules**
- Je Regel: Nr, Titel, Status (Paused/Live), Trigger-Kurzbeschreibung, Actions-Zusammenfassung
- Rechts: **"Default assignee is [Me]"** global setting
- Oben rechts: **New rule** Button
- Link zur Notion-Doku: richpanel.notion.site/Automation-rules-guide

### 2.2 Pre-built Rule-Library (10 Default-Regeln, alle Paused)

Alle für E-Commerce-Support-Use-Cases:

| # | Titel | Zusatz-Actions |
|---|---|---|
| 1 | Where is my order? - Shipped (Tracking URL known) | — |
| 2 | Where is my order? - Placed >3d ago, Not shipped (Tracking URL unknown) | — |
| 3 | Where is my order? - Placed <3d ago, Not shipped (Tracking URL unknown) | — |
| 4 | Cancel my order - Tracking URL unknown | Marked as high priority |
| 5 | Cancel my order - Tracking URL known | Marked as high priority |
| 6 | Change shipping address - Tracking URL unknown | Marked as high priority |
| 7 | Change shipping address - Tracking URL known | — |
| 8 | Items are missing from my order | Marked as high priority |
| 9 | Items are damaged in my order | Marked as high priority |
| 10 | Default Email Autoresponder | — |

### 2.3 Rule-Editor — Struktur

**Drei Blöcke: When / If / Actions**

#### WHEN — 11 verfügbare Events

1. A customer starts a new conversation
2. A conversation is closed
3. A conversation is snoozed
4. A conversation is assigned (to agent/team)
5. A tag is added
6. A tag is removed
7. A customer sends a new message (on existing conversation)
8. A customer submits the CSAT rating
9. An agent sends a new message (on existing conversation)
10. An agent sends a new private note
11. A comment is added to a call

#### IF — Condition Fields (~90 Stück, kategorisiert)

**Suggested Fields** (Quick-access):
- First Name · Total spent · Message body · Last order number · Customer Phone · Last order time · Channel · Conversation Brand · Business Hours · Topic Selection · Conversation Tags · Reason of cancellation · Reason of return · Reason of exchange · Private Note Body

**People Fields** (CRM):
- Last Name · Average order value · User Id · First Order Time · UTM Campaign · UTM Medium · UTM Source · City · State · Country · Language · Store name · Sessions · Last Seen · First Seen · Order count · Name · **Predicted CLV** · **Likelihood To Buy** · **Next Order Date** · **Predicted Order Count** · Order Id · **Lead Score** · Last order store name · Customer Tags

→ Die 5 fett markierten sind **AI-vorhergesagte Felder** — Rich Panel liefert die Predictions out-of-the-box.

**Conversation Fields:**
- Your message · Customer email · Support Email · Assignee · Team · Conversation Status · **Previous Assignee** · **Previous Team** · **Previous Conversation Status** · Store Name · Subject · Message From · Updated Delivery Date · New Shipping Address · Coupon code · From email (original) · Aircall number · **First Closed On** · **Agent First Replied On** · **Customer Waiting Since** · FB/Insta pages · Products · Submit Photograph · Reason for Exchange · Zip Code · Is Missed Call? · Instagram Post Url · Page Url · **Average rating** · **Last rating**

**Order Fields:**
- Product · Shipping Country · Order note · Order tags · Delivery Date · Order Date · Shipped Date · Order number · Customer Order Number · Order Total · Tax · Shipping Cost · Order Lookup Link · Shipping Method · Payment Method · Shipping Status · Discount Amount · Order status · Payment Status · Shipping Summary · Tracking Number · Carrier · Tracking Link · **Order fulfilment status** · Payment Gateway

**+ "New field"** — inline-Definition eigener Custom-Fields.

#### String-Operators (für Message-Body, Subject etc.)

Radio-Group:
- Starts with
- **Contains any of** (default, Komma-separierte Values)
- Contains none of
- Is any of
- Is none of

#### ACTIONS — 16 verfügbare Aktionen

1. Assign to (agent/team)
2. Close conversation
3. Reopen conversation
4. Mark as high priority
5. Move to trash
6. Tag conversation
7. Remove conversation tag
8. Add customer tags
9. Update field(s) (Custom-Fields)
10. **Notify HTTP targets** (Generic Webhook)
11. Add a reply (mit Rich-Text + Variable-Tokens)
12. Add a private note
13. Block the facebook user
14. Delete facebook comment
15. Add topic (Help-Center Topic zuordnen)
16. Change brand

#### Reply-Editor (in Actions → Add a reply)

- Radio: **Add a reply** / Send as private DM
- Subject + FWD/CC/BCC
- Rich-Text-Body mit **Variable-Tokens** (siehe Beispiel Regel 1):
  - `%First Name%`
  - `%Order number%`
  - `%Order Shipped Date%`
  - `%Order tracking company%`
  - `%Order tracking url%`
  - … (ALLE Condition-Fields können auch als Tokens genutzt werden)

#### Rule-Level Toggles

- **Skip all subsequent rules if this rule matches** (Mail-Filter-Pattern — Rules sind linear, können ausfallen)
- **Send auto reply via email** (Reply-Kanal-Override)

#### Meta
- Name (editierbar)
- Buttons: Delete / Save rule (disabled until edit) / **Save and set live**

---

## 3. Macros (Canned Responses — aber mit Macht)

### 3.1 Listen-Ansicht `/settings/macros`

- Tabs: All · Created by me · Created by others
- Tabelle: Macro title · Message · Brand
- Search + Sort + Checkbox-Select (bulk actions)
- Default-Macros: Damaged items · Exchange · Greetings · … (Standard-E-Com)

### 3.2 Macro-Editor `/settings/macros/create-new`

**Macro Details:**
- Name (required)
- **Add Subject** (Toggle — für Email-spezifische Macros mit separatem Subject)

**Message-Section:**
- Radio-Tabs: **Message** / **Private note**
- Rich-Text-Editor mit Placeholder:
  > Type your response template here. Use `%CustomerName`, `%OrderNumber` for customer data. Use `/` action to add automated steps.
- Toolbar:
  - **Add field** — Variable-Token-Picker (Riesen-Liste: Activation Date · Agent Email · Agent First Name · Agent Full Name · Agent Last Name · Agent Title · ARR · Billing Address (1/2) · Billing City · Billing Country · Billing Phone · Billing State · Billing Zip Code · … +Load more)
  - **Add automated action** — Macro kann BEIM Senden Aktionen ausführen
  - **Update field** — Conversation-Field inline setzen
  - **Schedule a follow-up message** — Macro kann Follow-up schedulen
  - **End Status = Close** — Conversation nach Send automatisch schließen
  - Emoji-Picker (mit `:smile`/`:heart`-Shortcuts)
  - Image/Attachment-Icons
  - 6-Button-Formatting-Toolbar (bold/italic/...)

**Share this macro with:**
- **All Brands**
- **Just Myself**

**Keyboard-Trigger im Reply-Editor:** `#` tippen → Auto-Complete Macro-Picker.

---

## 4. Sidekick AI (Agent-Copilot)

Unter `/sidekick`:

- "Intelligent assistant for your support agents"
- **Powered by GPT-4**
- "Sidekick AI learns from your past interactions and drafts accurate responses on behalf of your agents"
- Button: **Activate Sidekick** (Trial-Free)
- GDPR + T&C-Links

**Inline-Zugriff:** `rp-polaris-icon-text-ai`-Icon im Reply-Editor (vermutlich "Draft Reply"/"Rewrite").

→ Sidekick ist ein **Agent-Copilot**, **nicht ein Full-Auto-Agent**. Drafts zur Review, nicht Send.

---

## 5. Assignment (Settings → Automation → Assignment)

### 5.1 Assignment Method — Radio
- **Manually Assign Ticket** (für 2–3-Agent-Teams)
- **Balanced** (Agent mit wenigsten offenen Tickets bekommt nächsten)
- **Round Robin** (RECOMMENDED) — unabhängig von Workload

### 5.2 Toggles
- Re-assign on reply (wenn Agent offline, Customer-Reply reassigned)
- Assign on First Message (Auto-Assign an den, der first replied) [checked]
- Notify all agents (Benachrichtigung an alle bei neuer Message)

### 5.3 Agent Capacity

- **Chat-like channels** (Live Chat, FB Message, IG DM, WhatsApp, HelloRep, Klaviyo): max conversations per agent = 4
- **Ticket channels** (SMS, Email, Contact Form, FB/IG Comment, Call, JustCall, Talkdesk, Attentive, Aircall SMS, TikTok Shop, Okendo Review): max = 10

### 5.4 Channel-Classification

Jeder Kanal kann zwischen Chat-like (Sync/urgent) ↔ Ticket (Async) umgeschaltet werden. Manche sind fixiert (Live Chat kann nicht Ticket werden, Email nicht Chat-like).

### 5.5 Inactivity Timeouts

Pro Kanal-Typ eigene Regeln, werden aktiv wenn Balanced/Round-Robin gewählt:

**Chat-like:**
- First Response: `Wenn Agent X Minuten nicht antwortet → reassign` (default 5 min)
- Missed: `Wenn Agent X Conversations verpasst → status offline` (default 2)

**Ticket:**
- First Response: `Wenn Agent X Business-Days nicht antwortet → reassign` (default 1)
- Missed: `Wenn Agent X verpasst → offline`

---

## 6. Task Bots (Pre-Chat-Automation)

Unter `/task-bots`:

**Einfacher Pre-Chat-Flow-Builder** für Chat-like Kanäle (Facebook, Live Chat):

- Name + Icon für den Bot
- Channels (Checkboxen: Facebook, Live Chat)
- "When users start a conversation": 3 pre-built Action-Blöcke
  - **Ask for contact details** (Name, Email)
  - **Collect user data** (Custom-Fields abfragen)
  - **Share your typical reply time** (Auto-Message mit Reply-Zeit)

Live-Preview rechts zeigt Chat-Widget-Mockup mit Agent-Name, Reply-Zeit, Quick-Reply-Buttons ("Are you an existing customer? Yes / No").

---

## 7. Customer Fields / Conversation Fields (Custom Data Model)

### 7.1 `/settings/conversation-data` — Conversation Fields

Default-Fields (Since the beginning):
- **Conversation channel** (Dropdown Select)
- **Reason of cancellation** (Dropdown Select)
- **Updated Delivery Date** (Date picker)
- **New Shipping Address** (Multi-line Text)
- **Reason of return** (Dropdown Select)

**Add field Modal:**
- Name (required — "kann in Customer-Conversations erscheinen wenn Agent es abfragt")
- Description
- Field type (Dropdown, Select, Date, Multi-line, Checkbox, …)
- **Use in forms** (checked default — Agent-Forms picken diese auf)
- **Agents can add/edit this** (Permission-Toggle)

### 7.2 `/settings/people-data` — Customer Fields
(Äquivalent, für CRM-Profildaten)

### 7.3 `/settings/forms` — Agent Forms
- "Collect data about conversations"
- Tabelle: Name · Description · Status
- **New form** Button
- Forms referenzieren oben definierte Fields

→ Zusammen mit Helpdesk-Setting **"Lock agent form fields after selection"** (Admins-only edit) ergibt sich ein Enterprise-Data-Collection-Flow.

---

## 8. Helpdesk Settings (Pro-Features-Liste)

Unter `/settings/thread-settings`:

**Toggle-Optionen:**
- Append conversation history (checked) — Full Thread in Reply
- Link preview — URL-Card in Chat
- Require topic selection — Topic mandatory vor Close
- Allow changing brands — Agent kann Brand der Conv wechseln
- **Mask credit card numbers** (checked) — Security/PCI
- Auto merge all email tickets — Customer darf nur 1 offene Conv haben
- Keep archived conversations archived
- Disable message deletion — Compliance
- Lock agent form fields after selection
- Live chat transcript emails (checked) — Customer bekommt Transcript bei Unread

**Compose-Settings:**
- Default email for composing new message (Dropdown)
- **Auto Bcc** — BCC-Email bei JEDER Agent-Message (Compliance/Backup)
- Email display settings: HTML / Plain

---

## 9. CSAT (Customer Satisfaction)

`/satisfaction-survey`:
- "Ask for rating whenever a teammate closes a conversation"
- Brand-Scoping (per Brand eigene Survey)
- Per-Messenger-Enable/Disable (Emails, Facebook, IG, WA, …)

Gekoppelt mit Condition-Field **"Last rating"** + **"Average rating"** → CSAT ist First-Class-Citizen im Data-Modell.

---

## 10. Follow-up on Snooze

`/follow-up`: "Automate follow-ups with a customer when you are expecting a reply"

Gekoppelt mit Snooze-Option **"Till Customer Replies"** — wenn Customer nach X Tagen nicht antwortet, automatisches Nachfassen.

---

## 11. Inbox Layout

`/inbox-layout` — **Per-User Preference**:
- Split Basic
- Split Detailed
- List

Icons: `rp-layout-selector__icon rp-polaris-icon-conversation-layout-{split-basic|split-detailed|list}`

→ Gorgias-/Front-style: User kann Inbox-Dichte selbst wählen. Killer-Feature für Power-User.

---

## 12. Sonstige Support-Relevanz

- **Spam Filtering Bots** (`/settings/filter`) — Auto-Spam-Detection
- **Audit Logs** (`/settings/audit-logs`) — Wer hat was geändert
- **Permissions** (`/settings/permissions`) — Granulare Agent-Rollen
- **Agent Shifts** (`/settings/agent-shifts`) — Schicht-Planung (availability)
- **Helpdesk importer** (`/settings/data-import`) — Zendesk/Gorgias/Intercom-Migration
- **MCP Integration** (`/settings/mcp`) — Rich Panel exposed sich als MCP-Server für LLM-Tools
- **HTTP Target-Webhook** (im Integrations-Katalog unter „Custom") — Generic Outbound-Webhook

---

## 13. Ideen für Support Hero — priorisiert

### ⭐ MUST-HAVE (next 3 Monate)

1. **Automation Rules als Zusatz neben Flow-Builder**
   - Linearer Regel-Liste mit `When → If → Actions` (nicht Canvas-basiert)
   - Tabs: **All / Assignment / Tagging / Auto-Reply**
   - Pre-built **Default-Library** mit 10+ E-Commerce-Standard-Regeln (direkt von Rich Panel übertragen mit unseren deutschen Texten)
   - Variable-Token-System (`%First Name%`, `%Order number%`, …) — wir haben das noch nicht, aber es ist ein enormer Power-User-Hebel
   - Toggle "Skip subsequent rules on match" für deterministisches Verhalten
   - Die Unterscheidung **Flow-Builder (Multi-Step, Canvas)** vs **Rules (If/Then, linear)** ist strategisch wichtig — beides hat Use-Cases.

2. **Macros-Upgrade**
   - `#`-Keyboard-Shortcut im Reply-Editor (wir haben wahrscheinlich nur Snippet-Button)
   - Variable-Token-Picker über `%` oder `/` Keyword
   - **Macro kann Aktionen triggern** (Tag setzen, Field updaten, Follow-up schedulen, Conv schließen)
   - Brand-Scoping
   - Subject vs Body getrennt

3. **Right-Sidebar Widget-System (modular)**
   - Visible / Hidden / Reorderable
   - `+ Add custom HTTP widget` — User kann eigenes Widget von einem HTTP-Endpoint bauen
   - Standard-Widgets: Orders (mit Timeline!) / Subscriptions / Other Conversations / Notes / Summary / Visited Pages
   - **Order-Timeline-Widget** mit Status-Pills und Fulfillment-Events ist besonders wertvoll

4. **Tags-System als First-Class-Feature**
   - Pre-populated Tag-Library mit 20+ E-Com-Kategorien (siehe RP-Liste 1.3)
   - Tag-Autocomplete im Conversation-Detail
   - Tag-Filter in der Inbox
   - Tag-basierte Views (shared/saved)

5. **Snooze-Dialog mit Till-Customer-Replies**
   - 7 Preset-Zeitspannen (1h, 3h, 6h, 1d, 2d, 3d, 7d) mit exakter Resume-Zeit
   - Custom date picker
   - **„Till Customer Replies"** als smart default
   - Gekoppelt mit **Follow-up on Snooze** Setting

### ⭐ SHOULD-HAVE (3–6 Monate)

6. **Assignment-Engine**
   - Manual / Balanced / Round Robin (Radio)
   - Agent-Capacity pro Kanal (Chat max 4, Ticket max 10)
   - Inactivity-Timeouts (reassign wenn Agent X min nicht antwortet)
   - Re-assign on reply wenn offline

7. **Sidekick AI / Agent-Copilot**
   - Draft-Reply-Button im Editor (GPT-basiert auf past conversations + knowledge base)
   - „Rewrite"/„Improve"/„Summarize"-Modi
   - Separate von KI-Autopilot, der die Customer direkt beantwortet
   - Key: **Draft, nicht Auto-Send** — Agent behält Kontrolle

8. **Conversation + Customer Custom Fields**
   - Schema-Editor (Name, Type, Description, Permission)
   - Field-Types: Text, Dropdown, Date, Multi-line, Checkbox, Number
   - Inline-Edit im Right-Panel
   - Als Condition in Rules verfügbar
   - Als Token in Macros/Replies verfügbar

9. **Inbox-Layout-Preference** (per User)
   - Split Basic / Split Detailed / List — User wählt in Inbox-Preferences
   - Icon-Toolbar zum Wechseln

10. **Auto-BCC**
    - BCC-Email-Feld in Helpdesk-Settings
    - Alle Agent-Outbound-Mails kriegen auto-BCC → Compliance + Analyse

11. **Pre-populated Tag + Topic Library** (E-Com-Standard)
    - Beim ersten Workspace-Setup wahrscheinliche Tags vorausfüllen: Versand, Retoure, Defekt, Rechnung, Kündigung, Packstation, Umtausch, Fehl-Lieferung, …
    - User kann sie behalten/umbenennen/löschen

### ⭐ NICE-TO-HAVE

12. **Agent Forms** — strukturierte Eingabe-Formulare in Conversation (z.B. bei Refund: Reason-Picker, Amount, Method)
13. **Business Hours** + **Agent Shifts** — erweitert unsere aktuellen Settings
14. **CSAT-Survey** mit Rating-Fields als First-Class-Data
15. **Brands** (Multi-Brand im Workspace)
16. **Audit Logs** — Wer hat welche Regel/Macro wann geändert
17. **Helpdesk-Importer** (Zendesk/Gorgias/Intercom) — Sales-Hebel
18. **Mask credit card numbers** — PCI-Compliance out of the box

---

## 14. Was RichPanel NICHT hat (unser Vorteil)

- **Supplier-Workflow** (Pakete-State-Machine, Dropship-Logik, Supplier-WhatsApp-Push, SLA-3-Stufen-Eskalation)
- **Visual Flow-Builder mit Canvas** (Rich Panel hat nur linear Rules — gut für Simple-Cases, aber für Multi-Step-Logik wie „WhatsApp-Push + Wait 12h + Shopify-Draft + Customer-Mail" ist unser Canvas-Builder überlegen)
- **DACH-Carrier-Integration** (DHL/DPD/Hermes nativ — Rich Panel ist US/Shopify-zentriert)
- **Pakete-View mit Statuses** (wir haben eine Ansicht, die speziell Versand-Probleme tracked — RP hat nur generische Orders)
- **Deutscher UX-Tone** — wir haben native DE-Texte, RP hat nur Englisch

---

## 15. Konkrete Code-Quick-Wins (ohne Big-Feature-Build)

Was wir in < 1 Tag einbauen könnten:

1. **Snooze-Dialog** in Posteingang — 7 Preset-Zeitspannen mit "Till Customer Replies"-Option
2. **`#`-Macro-Shortcut** im Reply-Editor (wahrscheinlich haben wir `/` oder Button — `#` ist branchenüblich)
3. **Pre-populated Tag-Library** — 20 E-Com-Tags ins User-Onboarding einfüllen
4. **Variable-Tokens in Macros/Auto-Replies** — `%first_name%`, `%order_number%`, `%tracking_url%`
5. **Widget-Reorder** im Right-Panel — Drag-&-Drop um Order-Widget über Summary zu pushen z.B.
6. **Auto-BCC** in Helpdesk-Settings — simple Form-Field, aber huge Value für Pros
7. **Inbox-Layout-Toggle** — 3 Modi via Icon-Toolbar (bestehende Views anpassen)

---

## 16. Nicht gescannt (optional für später)

- Sidekick AI-Training-Flow (war nicht aktiviert)
- Konkretes Sidekick-Draft-UI im Editor (Icon ist da, aber nicht getestet)
- MCP Integration-Config-Detail
- Knowledge Base-Artikel-Editor (nur Topics-Liste im /configure gesehen)
- Spam Filtering Bot-Setup
- Aircall/JustCall-Integration-Detail
- Helpdesk-Importer-Source-Konfigurationen
- CSV-Import-Mapping-UI
- Audit-Log-Entries-Format
