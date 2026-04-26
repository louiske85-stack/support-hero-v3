# eDesk — Deep-Scan v2 (Live im dashboard-2.edesk.com)

**Datum:** 2026-04-24
**Quelle:** dashboard-2.edesk.com (Live, SAFE MODE / Trial)
**Sprache der Instanz:** Deutsch
**Zweck:** Referenz für Support-Hero Kommentar-Sektion (Vergleich mit Gorgias)

---

## 1. App-Architektur (Top-Level-Module)

Linke Nav-Rail (45px, Navy-Background):
| Icon | Modul | URL |
|---|---|---|
| home | Home | /home |
| inbox | **Mailbox** | /crm |
| leaderboard | Einblicke (Insights) | /insights |
| ✨ | **Smart Reply / KI-Agent** | /smart-reply |
| shopping_bag | Feedback / Sales-Order | /feedback-salesorder |
| forum | Chat | /chat |
| more_horiz | Mehr (Feedback, Kunden, Wissensbasis) | — |
| person_add | Team-Invite | — |
| apps | **App Store** | /app-store |
| settings | Einstellungen | /settings |
| Avatar (LK) | Account | /account-settings |

Rechts Quick-Toggle: 🌞 Light / 🌙 Dark, "Mein Konto", "Unternehmenseinstellungen", "Kanäle", "Ausloggen".

---

## 2. Mailbox (zentrale Inbox) — wichtigste Erkenntnis

### Sidebar (220px)
- **Mailbox** Titel + "SAFE MODE"-Badge (blau Pill)
- **Persönlich**:
  - Meine Tickets
  - Erwähnt
  - Nicht zugewiesen
- **Alle Tickets** (expandable):
  - Neu
  - **To-Do** (default-aktiv, blau Background)
  - Wartend
- **Mehr** (expandable für weitere Status-Buckets)
- **Suchfeld**: "Suchen Sie nach angehefteten Filtern…" → angepinnte Filter speichern!
- **Tags** (expandable, + zum Erstellen)

### Main-Area
- **Globale Suche** oben (volle Breite)
- "Neues ticket" Button rechts (blau primär)

### Filter-Leiste (DAS Highlight)
Direkt unter dem Header — **7 Multi-Select-Dropdowns**:

| Filter | Bedeutung |
|---|---|
| **Marktplätze** | Amazon, eBay, Walmart, Etsy, Allegro, Mirakl, Kaufland.de etc. |
| **Kanäle** | Email, IG-Comment, IG-DM, FB-Post, FB-Message, etc. |
| **Typ** | Ticket-Art (Comment, DM, Mention, Email, Order) |
| **Einstufung** | Priority (Dringend, VIP, Wichtig …) |
| **Moin** | Greeting-Status (neuer Kunde / wiederkehrend?) |
| **Besitzer** | Assigned Agent |
| **Erwähnt** | @mention im Ticket |

→ **Marktplätze + Kanäle als getrennte First-Class-Filter** ist der Killer-Move für E-Commerce.

### Status-Logik (3 Buckets statt 2 wie Gorgias)
- **Neu** — frisch reingekommen, niemand hat hingeschaut
- **To-Do** — angenommen, in Arbeit
- **Wartend** — auf Kunden warten

→ Gorgias hat nur Open vs Closed + Snoozed. eDesk-Modell ist näher an klassischem Helpdesk.

### Empty-State (lehrreich!)
- Mock-Cards mit fake Metriken (342 / 223 / 3,429) — **Preview was später kommt**
- Headline: "Bereit, wenn Sie, [Name]sind!" (sprachlich kaputtes Template)
- Sub: "Willkommen in Ihrer Mailbox - Sie und Ihr Team werden auf jeden Fall viel Zeit hier verbringen…"
- CTA: "Verbinden Sie den ersten Kanal" (blau primär)

---

## 3. App Store / Kanäle — verfügbare Channel-Typen

eDesk's App-Store hat **mehr als 250 Apps** in 9 Kategorien:

### Kategorien & Anzahl
| Kategorie | Apps | Beispiele |
|---|---|---|
| **Marktplätze** | **223** | Amazon, eBay, Walmart, Etsy, Rakuten, Allegro, Mirakl, FNAC, Sears, Bonanza, Kaufland.de, ChannelEngine, Newegg, Wish, 1800 Flowers… |
| **Bewertungen & Feedback** | 7 | Shopify, Magento, BigCommerce, PrestaShop, WooCommerce, Trustpilot, Google My Business |
| **Webshops** | 2 | Shopware, Wix |
| **Support-E-Mail & Kommunikation** | 5 | Gmail, Outlook, Yahoo, Email, **WhatsApp** |
| **Sozialen Medien** | **2** | **Facebook**, **Instagram** |
| **Automatisierung & Management** | 4 | Linnworks, Brightpearl, Rithum (ChannelAdvisor), Klaviyo |
| **Sendungsverfolgung & Versand** | 4 | Veeqo, Aftership, ShipStation, Shippingbo |
| **Berichterstattung** | 1 | VoloCommerce |
| **Sprachdienste** | 1 | Aircall |

### Instagram-Integration im Detail
> "Mit der Instagram-App auf eDesk können Instagram-Unternehmen mit eDesk **Instagram DMs, Kommentare und Erwähnungen in eDesk verwalten**.
> Sie können diese auch direkt von eDesk aus beantworten."

→ **eDesk trennt Instagram in DM / Kommentar / Erwähnung**, ähnlich Gorgias, aber **als ein einziger App-Eintrag** statt drei separaten Channel-Subtypen.

### Facebook-Integration
Ähnlich gebündelt: Posts + Messenger + Comments → ein App-Eintrag.

### Lehre für Support Hero
**eDesk ist primär ein Marktplatz-Helpdesk mit Social-Add-on**, Gorgias ist primär ein Shopify-Helpdesk mit Social-Add-on.
Wenn wir Heimwerker-Support für Marken bauen, die *auch* auf Marktplätzen verkaufen, brauchen wir die **Marktplatz-Granularität** von eDesk **plus** die **Channel-Sub-Type-Granularität** von Gorgias (IG-Comment ≠ IG-DM ≠ IG-Mention).

---

## 4. Settings → Intelligente Werkzeuge (Automation)

### Module
| Modul | URL | Zweck |
|---|---|---|
| **Nachrichtenregeln** | /channel-message-rule | Rules (Conditions → Actions) |
| **Benutzerdefinierte Felder** | /channel-message-field | Custom Fields auf Tickets |
| **Schnipsel** | /user-message-tag | Snippets / Hashtags ({{customer.name}}) |
| **Vorlagen** | /channel-message-template | **Massive Template-Library** |
| **Stichworte** | /tags | Tags |
| **Widgets** | — | Live-Chat-Widget |
| **Rechnungsvorlagen** | /invoice-templates | PDF-Invoices |

### Nachrichtenregeln (Rule-Editor)

#### Allgemeine Optionen
- Name (required)
- **Active** Toggle
- ☐ Stop processing further rules if conditions are matched
- ☐ Do not show 'Rule matched' note in ticket thread
- ☐ Only use once per ticket

#### Conditions (40+ verfügbar, gegliedert nach Bereich)

**Kunde:**
- Kunden Bereich
- Kundenname
- Kunden-eMail
- Kundentelefon

**Ticket-Meta:**
- Ticket wurde erstellt / zuletzt aktualisiert
- Ticket letzte Kunden- bzw. Agent-Antwort
- **Ticketkanal** (z.B. Instagram-Comment)
- **Ticketkanalkategorie** (Social / Marktplatz / Email)
- **Ticketmarktplatz** (Amazon, eBay, …)
- Art des Tickets (Typ)
- Ticketstatus
- Ticket zugewiesen an
- Ticket-Tags
- Ausgehende Nachrichten

**Nachricht:**
- Nachrichtentyp
- Betreff der Nachricht
- Nachrichtentext (Body)
- E-Mail-Header / E-Mail an / E-Mail Cc
- Nachrichtenanhänge
- **Nachrichtensprache** (für Multi-Sprache!)
- Nachricht vom Benutzer
- Nachrichtenvorlage verwendet
- Nachricht gesendet an

**Order/Commerce:**
- Marktplatz-Produkt-ID / Produktname / Produkt-SKU
- Bestellstatus / Erfüllung / Lieferanschrift / Bestellt bei / Versand um
- Pünktlicher Versand (true/false)
- Das Ticket bezieht sich auf eine Bestellung
- Wiederkehrender Kunde (true/false)
- Bestellwert
- **Gefühl** (Sentiment)
- C-SAT-Ergebnis erhalten

#### Actions
- **Assign Tags** (mit Mode: "Übernehmen Sie alle" / "Round Robin")
- **Zuweisen des Ticketinhabers durch Rollen** (Admin / Gruppenführer / Agent / Basic / Schreibgeschützt) — **Round-Robin built-in**
- **Erwähnung von** Rollen/Benutzern (Mode: alle / Round Robin)
- **Change ticket status**:
  - Status nicht ändern
  - Als Machen markieren *(=To-Do)*
  - Als Warten markieren
  - Als Behoben markieren
  - **Als Spam markieren** *(= Comment-Hide-Äquivalent!)*
- **Webhook URL** trigger
- **Define a SLA**

→ Im Vergleich zu Gorgias: **3× so viele Conditions**, **eingebaute Round-Robin-Zuweisung**, **Webhook-Action**, **SLA-Trigger**. Aber UI ist klassisches Formular, nicht visueller Block-Builder.

---

## 5. Vorlagen (Template-Library) — DER eDesk-USP

### Spalten der Tabelle
| Spalte | Bedeutung |
|---|---|
| Verwendung | Manuell / Auto |
| Name | Klartext-Name |
| **KI-Klassifizierung** | Hierarchischer Pfad ("Versand → Lieferproblem → Nicht versandt") |
| Kanäle | Alle / spezifisch |
| Ticketarten | Alle / spezifisch |
| Vorlagentyp | Primäre Vorlage / Secondary |

### Beispiel-Templates (~50 sichtbar, alle mit AI-Klassifikation)
| Template | KI-Klassifikation |
|---|---|
| Cancellation - already dispatched | Auftragsanpassung → Stornierung → Versandt |
| Cancellation - order cancelled | Auftragsanpassung → Stornierung → Nicht versandt |
| Custom / import fees | Versand → Zoll-/Einfuhrgebühren |
| Delivery issue not dispatched | Versand → Lieferproblem → Nicht versandt |
| Delivery issue with tracking | Versand → Lieferproblem → Versand mit Sendungsverfolgung |
| Delivery issue without tracking | Versand → Lieferproblem → Versand ohne Sendungsverfolgung |
| Doesn't fit/like/need | Bestellen → Gefällt/passt/braucht nicht |
| Faulty item - request photos | Produkt → Fehlerhafter Artikel → Keine Fotos beigefügt |
| Faulty item - reviewing photos | Produkt → Fehlerhafter Artikel → Fotos beigefügt |
| General order update | Versand → Wo ist meine Bestellung? → Allgemeine Bestellaktualisierung |
| Gift order adjustment | … |
| Happy customer | Zufriedener Kunde |
| Invoice request | Rechnungsanforderung → Rechnungsanfrage |
| Missing items - request photos | Bestellen → Fehlende Gegenstände → Keine Fotos beigefügt |
| Wrong item received | … |

→ **KEY INSIGHT**: Templates sind nach **AI-Klassifikations-Pfaden** organisiert, nicht alphabetisch oder nach Tag. Die KI klassifiziert eingehende Tickets in diese Hierarchie und schlägt das passende Template automatisch vor.

---

## 6. KI-Agent (Smart Reply) — modulare Architektur

### Sub-Module
| Bereich | URL | Zweck |
|---|---|---|
| Getting started | /ai-home | Onboarding |
| **Agenten** | /smart-reply/list | AI-Agent-Profile (mehrere möglich!) |
| **Richtlinien** | /policy | Policies (Single Source of Truth für AI) |
| **Anweisungen** | /ai-agent/instruction | Instructions (Tonality, Constraints) |
| **Schulungsinhalte** | /training-content | Training Content / Knowledge Base |
| **Knowledge gaps** (OPTIMIZE) | /ai-knowledge-gap | Was die AI nicht weiß |
| **Performance** (ANALYZE) | /ai-performance | KPIs |
| **Automation** (ANALYZE) | /ai-automation | Auto-Routing |
| **Aktivität** (MONITOR) | — | Realtime-Activity |

### Policies (Templates für AI-Verhalten)

3 Typen:
- **Channel specific** — z.B. Amazon/eBay-spezifische Regeln
- **Industry specific** — Branchen-spezifisch
- **General** — allgemeingültig

Beispiel **Amazon Channel Policies** (12 Templates):
- A to Z Guarantee Claims
- Buyer Seller Messaging
- Cancellations
- Complaints and Escalations
- Damaged Items
- Late and Delayed Deliveries
- Missing Items and Reships
- Order Modifications
- Rückerstattungen / Rücksendungen
- Shipping and Delivery
- Wrong Item Received

→ **Modulare AI-Konfiguration ist der eDesk-Killer**: Policies sind dem AI-Agent zugeordnet, nicht hartcodiert. Du kannst pro Channel andere Policies aktivieren.

---

## 7. UI / Branding-Notes

- **Farbsystem**: Navy-Blue Nav-Rail + Weiß Main + Helles Lavender für aktive States
- **Primary Action**: leuchtendes Blau (#2563EB ca.)
- **Aktive Sidebar-Items**: hellblauer Background-Pill
- **Material-Icons** durchgängig (home, inbox, leaderboard, …)
- **Design-Sprache**: utility-orientiert, weniger ästhetisch als Gorgias, mehr "Enterprise-Backoffice"
- **Übersetzung Deutsch ist teilweise schlecht**: "Sie haben keine Kanäle hinzugefügt", "Bereit, wenn Sie, Louissind!" — fehlerhafte Variable-Substitution sichtbar

### Animationen
- Konventionelle CSS-Transitions (keine Custom-Easing oder Lift-on-Hover gesehen)
- Dropdowns: Standard-Material-Style (instant ohne Animation in der gesehenen Version)
- Loading: Standard-Spinner

→ **Ähnlich konservativ wie Gorgias**, aber sogar noch flacher. Unser Animations-System (CLAUDE.md) ist deutlich lebendiger.

---

## 8. Vergleich Gorgias vs eDesk vs Support-Hero-Bedarf

| Feature | Gorgias | eDesk | Support Hero (geplant) |
|---|---|---|---|
| **Hauptzielgruppe** | Shopify | Marktplatz-Verkäufer (Amazon/eBay) | E-Com mit Multi-Channel |
| **Layout** | 4-Pane modern | 4-Pane klassisch | 4-Pane (Posteingang-Style) |
| **Marktplätze** | wenige (Shopify-fokus) | **223** | mittel — Top-10 reichen |
| **Social Media** | FB+IG bundled, **granular trennbar in Rules** (IG Ad Comment, IG Comment, IG Mention) | FB+IG als App-Bundle, intern getrennt | **wie Gorgias granular: Comment ≠ DM ≠ Mention** |
| **Status-Buckets** | Open / Closed / Snoozed | **Neu / To-Do / Wartend / Closed** | wie eDesk (besser für Workflow) |
| **Filter in Mailbox** | Tags + View-Filter | **7 Filter sichtbar in der Bar (Marktplatz, Kanal, Typ, …)** | wie eDesk |
| **Rule-Builder** | **visueller Block-Editor** (WHEN/IF/THEN, schöne Chips) | klassisches Formular mit 40+ Bedingungen | **Hybrid**: visual wie Gorgias, Conditions-Range wie eDesk |
| **Auto-Hide / Close für Comments** | Auto-Close-Templates mit AI ("Close non-support social comments") | "Als Spam markieren"-Action | **Explizit "Comment auf Plattform ausblenden"** als eigene Action |
| **Templates** | Macros (per `/`-Shortcut, einfache Liste) | **AI-Klassifikations-hierarchie** (Versand → Lieferproblem → Nicht versandt) | **wie eDesk hierarchisch + wie Gorgias schnell einfügbar** |
| **AI-Agent** | Connect Shopify → AI Agent | **modular**: Agenten + Policies + Instructions + Training + Knowledge Gaps + Performance | **wie eDesk modular** |
| **Round-Robin-Zuweisung** | nur über Workflow / Routing | **built-in als Rule-Action** | **built-in** |
| **Webhook-Action** | Über HTTP-Integration | **direkt als Rule-Action** | **direkt** |
| **Customer-Sidebar** | rechts, sehr reich (Order History, Custom Fields) | rechts, simpel | **wie Gorgias reich** |
| **Animationen** | konservativ (150ms ease-in-out) | konservativ | **lebendig (CLAUDE.md Standards halten!)** |
| **Theme** | Light only | **Light + Dark Toggle** | **Light + Dark** |

---

## 9. Empfehlung für Support-Hero Kommentar-Sektion

### Was wir aus eDesk übernehmen
1. **Filter-Bar mit 5–7 Multi-Select-Dropdowns** direkt unter dem Header (Marktplatz, Kanal, Typ, Status, Besitzer, Tag, Sentiment).
2. **3 Status-Buckets** statt 2: Neu / To-Do / Wartend → Closed.
3. **AI-Klassifikations-Hierarchie für Templates** (z.B. `Lieferung → Tracking → fehlt`).
4. **Rule-Editor mit 30+ Conditions**, inkl. Sentiment, Recurring-Customer, Order-Value, Product-SKU.
5. **AI-Agent modular**: Profile, Policies, Instructions, Training Content, Knowledge Gaps, Performance.
6. **Channel-spezifische Policy-Templates** (Instagram-Policies, TikTok-Policies, FB-Policies).
7. **Round-Robin-Assignment** built-in als Rule-Action.
8. **Webhook & SLA als first-class Rule-Actions**.
9. **Status "Als Spam markieren"** als Hide-Äquivalent.
10. **Light/Dark-Mode Toggle** prominent in der oberen Bar.

### Was wir aus Gorgias übernehmen
1. **Visueller Block-Builder** für Rules (statt Formular). Drag-Chips für Werte.
2. **Sub-Channel-Granularität**: `instagram_comment`, `instagram_ad_comment`, `instagram_mention`, `instagram_dm` als separate Channel-IDs.
3. **Macro-Picker im Reply-Composer per `/`-Shortcut**.
4. **Customer-Sidebar rechts** mit Order-History, Custom Fields, Notes, Timeline.
5. **Saubere Empty-States** (1 Headline + 1 Sub + 1 CTA, zentriert).
6. **Drag-Reorder für Rules** (mit drag_indicator-Handle).

### Was wir besser machen müssen
1. **Explizite Comment-Moderation-UI**:
   - "Comment auf IG/FB ausblenden" (auf der Plattform)
   - "Comment auf Plattform löschen"
   - "Intern als bearbeitet markieren" (nur im Helpdesk)
   - Drei klare separate Actions, nicht eine "Close"-Action für alles.
2. **Original-Post als Card im Ticket-Detail**: Bei einem IG-Comment zeigen wir den Post-Thumbnail + Caption + "View on Instagram"-Link, damit der Agent den Kontext sieht. Bei beiden Tools fehlt das.
3. **Bulk-Moderation**: Multi-Select + Bulk-Hide / Bulk-Delete für Comment-Spam.
4. **Animationen**: CLAUDE.md-Standards (Lift, Reveal, Signature-Easing) — beide Tools sind hier flach. Unser Vorteil.
5. **Deutsche Übersetzung sauber halten** (nicht wie eDesk's "Bereit, wenn Sie, Louissind!").

### Kommentar-Sektion: Konkrete IA für Support Hero

```
src/pages/Posteingang/
├── PosteingangShell        ← 4-Pane-Layout (existiert bereits ähnlich)
└── KommentarView/          ← NEU
    ├── Sidebar             ← Filter-Tree (Channel-Tree statt Status-Tree)
    │   ├── Persönlich (Meine, Erwähnt, Unassigned)
    │   ├── Status-Buckets (Neu, To-Do, Wartend, Closed)
    │   ├── Kanäle (kollabierbar pro Plattform mit Sub-Types)
    │   │   ├── Instagram
    │   │   │   ├── DMs (count)
    │   │   │   ├── Comments (count)
    │   │   │   ├── Ad Comments (count)
    │   │   │   └── Mentions (count)
    │   │   ├── Facebook
    │   │   │   ├── Page Comments
    │   │   │   ├── Messenger
    │   │   │   └── Reviews
    │   │   ├── TikTok
    │   │   ├── WhatsApp
    │   │   └── …
    │   └── Tags
    ├── FilterBar           ← horizontal: Plattform · Sub-Typ · Status · Sentiment · Besitzer · Tags · Sort
    ├── KommentarListe      ← virtuelle Liste, jedes Item: Plattform-Icon · Avatar · Username · Snippet · Zeit · Sentiment-Dot
    ├── KommentarDetail     ← Hauptpane
    │   ├── Header          ← Subject (Original-Post-Caption) · Status · Snooze · Mehr
    │   ├── ContextCard     ← Original-Post-Thumbnail + Link
    │   ├── Thread          ← Comment + alle Replies + Reactions
    │   ├── ActionBar       ← Hide on Platform · Delete · Mark as Resolved · Tag · Assign
    │   └── Composer        ← Reply / Internal Note (Tabs) · Templates · Schnipsel
    └── KundenSidebar       ← Customer-Card · Past Orders · Other Tickets · Sentiment-Trend
```

---

## 10. Screenshots (gespeichert in Projekt-Root)

- `edesk-01-insights.png` — Insights-Page (Empty)
- `edesk-02-mailbox.png` — Mailbox mit Filter-Bar
- `edesk-03-kanale-dropdown.png` — Filter-Dropdown
- `edesk-04-channels.png` — Kanäle-Settings (Empty)
- `edesk-05-appstore.png` — App-Store (timeout, Inhalt per JS extrahiert)
- `edesk-06-rule-editor.png` — Rule-Editor (timeout, Inhalt per JS extrahiert)

(Mehrere Screenshots wegen Slow-Page-Load mit Timeout — Inhalte stattdessen per JS-Extraktion erfasst.)
