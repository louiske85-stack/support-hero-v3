# Gorgias — Deep-Scan für Support-Hero Kommentarfunktion

**Datum:** 2026-04-24
**Quelle:** heimwert.gorgias.com (Live-Scan per Playwright)
**Zweck:** Referenz für die eigene Kommentar/Social-Inbox-Sektion

---

## 1. Inbox-Layout (4-Pane)

```
[45px] [220px]    [320px]     [600px flex]         [300px]
Nav    View-List  Ticket-List Ticket-Detail        Customer
                                                    Sidebar
```

### Nav-Bar (links, 45px)
Nur Icons, kein Text. Reihenfolge: Menu, Home, Search, Notifications, **Tickets**, **AI Agent**, **Convert** ($), **Customers**, **Statistics** — unten: Settings, User-Avatar.
Aktiver Tab: runder lila Background, lila Icon.

### View-Sidebar (220px)
- Titel "Tickets" oben + Button "Create ticket" (Plus-Icon)
- **System-Views** mit Icon + Count rechts: Inbox / Unassigned / All / Snoozed
- **Shared views** (expandable, + zum Erstellen)
- **Private views** (expandable, + zum Erstellen)
- **Status-Views** unten: Closed / Trash / Spam
- Aktiver View: lila pill-Background + lila Text, Rest grau

### Ticket-Liste (Mitte)
- Header: Toggle-Icon, View-Name ("All"), Filter-Icon (`tune`), Sort-Icon (`swap_vert`)
- Checkbox "Select all" + Bulk-Actions (check_circle/person/more_horiz — disabled solange nichts selected)
- Ticket-Items: Avatar, Name + Channel-Icon, "6m ago" + red-dot (ungelesen), Subject (bold), Preview (2 Zeilen max)

### Ticket-Detail (Mitte-rechts, flex)
**Top-Bar:**
- Subject editierbar inline
- Status-Pill "normal" (priority)
- Snooze-Button
- Summarize-Button (AI)
- More-Menu (`more_vert`)

**Action-Row:**
- "Close" (schwarz primär, Haken-Icon)
- Tags: "+Add tags" + bestehende Tag-Chips (Hellgrau + X)
- "Unassigned" Assignment-Pill rechts

**Meta-Row (3 Spalten):**
- Contact reason: +Add
- Product: +Add
- Resolution: +Add
- "Show more" expandable

**Thread:** Standard-Message-Bubbles mit Avatar + Name + Zeit rechts.

**Reply-Composer unten:**
- To-Field (Email-Icon + Empfänger)
- Macro-Search: "Search macros by name, tags or body..." (Keyboard-Shortcut `/`)
- Buttons: **Send** (schwarz primär), **Send & Close** (secondary), rechts "Press `/` to display macros"

### Customer-Sidebar (rechts, 300px)
- Tabs: **Customer** / **Auto QA**
- Kundensuche oben
- Customer-Card: Avatar + Name + "…"-Menu
- Customer Fields expandable
- Customer Type + +Add
- Notes (Textbereich "This customer has no note.")
- Kontakt-Icons (Email/Phone)
- "Open Timeline" / "No other tickets"

---

## 2. Channel-Modell (wichtig für Support Hero!)

Gorgias trennt sauber zwischen:
- **Channels** (native Inbox-Pipes): Email, Voice, SMS, Chat, Contact form, Help Center, Phone numbers
- **Integrations (App Store)**: Social-Plattformen, Shopify, Loyalty, etc.

### Social-Media-Integrationen
Liste im App-Store unter Kategorie "Social media":
- **WhatsApp** (Featured, native)
- **Facebook, Messenger & Instagram** (eine gebündelte Meta-Integration!)
- 411Gen Influencer Commerce
- Chatdesk Teams
- Deriskly
- FLATLAY
- Gatsby: Ambassador Manager
- Omni Single Click Chat
- Sidekick AI
- Ubu (Instagram DM → Leads)

### Ticket-Channel-Typen (aus dem Rule-Builder)
Gorgias differenziert **granular** welcher Social-Event entstanden ist:

| Channel | Was |
|---|---|
| `Facebook` | Page-Post Comment oder Messenger |
| `Instagram Ad Comment` | Comment unter Paid Ad |
| `Instagram Comment` | Comment unter organischem Post |
| `Instagram Mention` | @-Tag in Story/Post |

→ **Lehre für Support Hero**: Jeder Event-Subtyp sollte eigene Channel-ID bekommen, damit Rules/Views granular filtern können.

---

## 3. Rule-Builder (Automation — Herzstück für Kommentar-Management)

### Rules-Übersichtsseite
- Liste mit: Drag-Handle + Toggle (on/off) + Rule-Name + Last-Updated + Copy + Delete
- "Rules trigger in the order below" (Reihenfolge matters)
- Template-Preview-Karussell (8–14 Beispiele sichtbar)

### Rule-Editor
- 2 Tabs oben: **Rule settings** / **Affected tickets**
- Felder: Rule name (required), Rule description
- **Condition-Builder** (visueller Block-Editor):
  - `WHEN` (Event-Trigger): ticket created, message received, etc.
  - `THEN` (Block) → `IF` (Conditions) → nested logic
  - Operatoren: `is`, `contains one of`, `does not contain any of`, etc.
  - Werte als Chips mit X-Close
  - AND / OR horizontale Verkettung
  - Nested THEN-Blöcke mit Collapse-Chevron
- **Action-Block** unten: `Add tags`, `Auto-close`, etc.
- Toggle "Enable rule" (lila) + **Update rule** (schwarz) / **Duplicate rule** (weiß) / **Delete rule** (rot)

### Farbsystem Rule-Chips
- **Lila**: Rule-Struktur (WHEN, IF, AND, OR, THEN)
- **Hellblau/Lila**: Fields (ticket channel, message body, message sentiments)
- **Grün**: Operators (is, contains one of, does not contain)
- **Orange/Rosa**: Values (Facebook, Instagram Comment, negative, etc.)

### Rule-Templates (Library)
Kategorien: **Auto Close** / **Auto Tag** / **Auto Open** / **Priority**

#### Auto-Close-Templates (= "Hide/Verbergen" für Support Hero relevant!)
| Template | Zweck |
|---|---|
| Auto-close spam emails | AI-basiert Spam schließen |
| **Close Instagram story mentions** | Story-@s automatisch schließen |
| **Close non-support social comments** | Nicht-Support-Kommentare wegräumen |
| **Close Instagram giveaway replies** | Giveaway-Replies aussortieren |

#### Auto-Tag-Templates
| Template | Zweck |
|---|---|
| Identify social questions and leads | Kaufabsicht erkennen |
| Identify intents and sentiments | NLP-basierte Kategorisierung |
| Identify VIP customers | basierend auf Kauf-Summe |
| Identify potential Customers | Questions von Neukunden |
| Tag subscription changes as urgent | Sub-Änderungen priorisieren |
| Tag requests by shipping status | Shipped vs. nicht-shipped |
| Tag tickets by business hours | innerhalb/außerhalb Business Hours |
| Notify on Low CSAT score | Admin-Ping |
| Prevent AI Agent from answering | bestimmte Tickets aus AI-Flow |

#### Condition-Beispiele aus "Identify social questions and leads"
- WHEN: `ticket created`
- IF: `ticket channel is Facebook OR Instagram Ad Comment OR Instagram Comment OR Instagram Mention`
- AND: `message body contains one of: who, how, what, when, where, why`
- AND: `message from agent is false`
- AND: `message sentiments does not contain any of: negative`
- THEN: `Add tags: social-question`
- Zweite Stufe mit Keywords "like, need, want, love, amazing, get, buy, order, purchase" + no negative sentiment → `Add tags: social-lead`

→ **Lehre**: Kommentar-Management läuft bei Gorgias **komplett über Rules**, nicht über dedizierte Moderation-UI. Das gleiche Ticket-UI dient für Emails, Messages, Comments.

---

## 4. AI Agent

Leerer Zustand (kein Shopify-Store connected):
- Zentrierte Message: "You don't have a store connected"
- Sub-Text: "Connect your store to start using AI Agent"
- Note: "AI Agent is currently available only with Shopify."
- Single lila CTA: "Connect My Shopify Store"

→ **Sehr saubere Empty-State-UX**. Kein Clutter.

---

## 5. Settings-IA (Information Architecture)

```
Settings
├── Productivity
│   ├── Macros               ← vorgefertigte Replies
│   └── AI Agent
├── Ticket & Customer data
│   ├── Ticket Fields
│   ├── Customer Fields
│   ├── Field Conditions
│   ├── Tags
│   ├── SLAs
│   └── Satisfaction survey
├── Ticket management
│   ├── Rules                ← Automation
│   ├── Ticket Assignment
│   ├── Auto-merge
│   ├── Business hours
│   └── Default views
├── Channels
│   ├── Help Center
│   ├── Phone numbers
│   ├── Email
│   ├── Voice
│   ├── SMS
│   ├── Chat
│   └── Contact form
├── Apps
│   ├── Installed apps
│   ├── App store            ← hier leben Social-Integrations!
│   └── HTTP integration
├── Account (Store Management, Users, Teams, Access, Billing)
├── Advanced (Audit, REST API, Imports)
└── Profile (Your profile, Notifications, 2FA)
```

---

## 6. Animationen / Micro-Interactions

Gorgias nutzt Bootstrap-basierte Transitions — konservativ, kein Bouncing:

| Element | Transition |
|---|---|
| `.btn` | `color/bg/border/shadow 0.15s ease-in-out` |
| `.form-control` | `border-color/box-shadow 0.15s ease-in-out` |
| `.fade` | `opacity 0.15s linear` |
| `.collapsing` (accordion) | `height 0.35s` |
| `.modal.fade` | `transform 0.3s ease-out` + `translateY(-50px→0)` |
| `.custom-switch` (Toggle-Thumb) | `transform 0.15s ease-in-out` |
| `.badge` | `color/bg 0.15s ease-in-out` |

- Respektiert `@media (prefers-reduced-motion: reduce)` → Transitions deaktivieren
- Kein eigener Signature-Easing, alles `ease-in-out`
- Kein Overshoot/Bounce irgendwo gesehen

→ **Vergleich mit Support-Hero-System**: Gorgias ist konservativer (150ms statt 120–200ms-Range, kein Signature-Easing, kein Lift-on-Hover). Unsere Animations-Richtlinien (CLAUDE.md) sind ambitionierter und spürbar lebendiger.

---

## 7. Take-aways für Support-Hero Kommentar-Sektion

### Was wir übernehmen sollten
1. **4-Pane-Layout** (Nav / View-List / Ticket-List / Detail + Customer-Sidebar) — Standard funktioniert.
2. **Granulares Channel-Modell**: Jede Social-Event-Quelle bekommt eigenen Channel-Typ (`instagram_comment`, `instagram_ad_comment`, `instagram_mention`, `instagram_dm`, `facebook_post_comment`, `facebook_page_message`, `tiktok_comment`, etc.). Sonst kann niemand sinnvoll Rules bauen.
3. **Views als First-Class-Bürger** — System-Views + Shared-Views + Private-Views. Badge-Count pro View.
4. **Rule-Builder als zentrales Automation-Tool** — Visual-Block-Editor mit WHEN/IF/THEN. Rule-Templates-Library statt leerem Canvas.
5. **Customer-Sidebar** rechts, immer sichtbar im Ticket-Detail.
6. **Macros mit `/`-Shortcut** im Reply-Composer.
7. **Empty-States**: Zentriert, 1 Headline + 1 Sub + 1 CTA, keine Bilder.

### Wo wir besser werden können
1. **Explizite Comment-Moderation-UI**: Gorgias hat **keine** dedizierte "Hide/Delete Comment on source"-UI — alles läuft über Close-Rules. Support Hero sollte:
   - Explizite Actions „Comment ausblenden auf IG/FB", „Comment löschen auf Quelle", „Nur intern schließen"
   - Ein visueller Unterschied zwischen "Comment im Helpdesk geschlossen" und "Comment auf der Plattform entfernt"
2. **Animations-Standard**: Unser System (CLAUDE.md) ist lebendiger als das von Gorgias — beibehalten. Card-Lift und Signature-Easing sind unsere Stärke.
3. **Bündelung von Meta-Surface**: Gorgias bündelt FB + Messenger + IG in eine einzige Integration. Wir können das **per Default** so machen, aber intern weiter granular trennen.
4. **Social-Context in der Timeline**: Original-Post als Card sichtbar machen (Gorgias zeigt's nicht), damit der Agent den Kontext des Kommentars sieht.
5. **Bulk-Moderation**: Bulk-Hide/Delete für mehrere Comments — bei Gorgias nur via Checkbox + Close.

### Screenshots (gespeichert in Projekt-Root)
- `gorgias-01-all-view.png` — Ticket-Liste
- `gorgias-02-ticket-detail.png` — Ticket-Detail mit Customer-Sidebar
- `gorgias-03-channels.png` / `gorgias-04-settings.png` — Settings-IA
- `gorgias-05-integrations.png` / `gorgias-06-social.png` — App Store + Social-Kategorie
- `gorgias-07-fb-integration.png` — FB/Messenger/IG Connect-Page
- `gorgias-08-ai-agent.png` — Empty-State AI Agent
- `gorgias-09-rules.png` — Rules-Liste
- `gorgias-10-rule-social.png` + `gorgias-11b-rule-bottom.png` — Rule-Builder komplett
- `gorgias-12-rule-library.png` — Template-Library
