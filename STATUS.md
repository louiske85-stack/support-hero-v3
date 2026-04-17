# Support Hero — Aktueller Stand

> **Für jeden neuen Claude:** Lies zuerst `CLAUDE.md` (Tech-Stack), `STYLE.md` (Design-Regeln) und das `MEMORY.md` aus dem User-Memory-Pfad. Dann diese Datei für den aktuellen Build-Stand.

---

## Was gerade passiert

Wir bauen den **Supplier-Bereich** komplett aus — fünf Sub-Tabs, jeder eigenständige View. Status:

| Sub-Tab | Status | Datei |
|---|---|---|
| **Übersicht** | ✅ Fertig — KPI-Charts, Hero-Banner, Filter (Lieferant + Zeitraum) | `SupplierOverviewContent.jsx` |
| **Brain-Board** (nur Dropship) | ✅ Fertig — 3-Spalten Trello (Supplier · Brain · Customer) mit Cards, Damage-Photo-Modal | `SupplierBrainBoard.jsx` |
| **Pakete** | ✅ Fertig — Dense Table mit Status-Tabs, Filter, Pagination, Drag-Reorder, Resize, Tag-System, Drawer mit Tracking-Timeline + Schnellaktionen | `SupplierPaketeView.jsx` |
| **Flows** | ✅ Persona-aware Templates (Brand: 12 / Dropship: +3), Branching-Layout, Time-Series-Analytics-Modal, **Klaviyo-Bridge** (read-from-Klaviyo-Pattern wie Customer.io/Mailchimp/Postmark): Templates via `GET /api/templates/`, iframe-gerendert, beim Versand POST Klaviyo-Event mit `template_id` + Properties. **Lean Library (31 statt 49 Items)**: 11 Triggers + 5 Conditions + 15 Actions — nur was tatsächlich gebraucht wird, Dev-Bloat (api_call/webhook/zapier) raus, Duplikate weg | `SupplierFlowsView.jsx`, `flowsTemplates.js`, `flowsLibrary.js`, `flowsKlaviyoTemplates.js` |
| **Einstellungen** | ✅ Fertig — Persona-Switch (Brand/Dropship), Defekt-Workflow-Toggle, Integrationen-Liste | `SupplierEinstellungenView.jsx` |

**Entfernt 2026-04-16:** „Kommunikation"-Tab (3-Pane Inbox). Begründung: kein realer Use Case — Brand kommuniziert mit Suppliern via Procurement-Tools (NetSuite/SAP/Mail), Dropship nutzt Brain-Board + Flows für automatisierte Supplier-Kommunikation. Ad-hoc-Outbound bleibt als Button im Pakete-Drawer / Brain-Board-Card. Templates wandern bei Bedarf in `flowsTemplates.js`. Inbox-Pattern ist Anti-Pattern für Supplier-Comms.

---

## Persona-System (zentral, durch ganzen Supplier-Bereich)

`SupplierContext` (`supplierContext.js`) liefert global:
- `persona`: `'brand' | 'dropship' | null` (null = noch nicht gewählt → Onboarding)
- `personaSelected`: bool
- `settings.requirePhotoEvidence`: bool (für Defekt-Flow im Brand-Modus)

**Brand vs Dropship Logik:**
- **Brand**: Brain-Board ausgeblendet. Fokus auf Flows. Defekt-Cases → Supplier-Spalte. Customer-Spalte zeigt nur `address_issue` + optional `damage_no_photo`.
- **Dropship**: Brain-Board sichtbar. Mehr Customer-Touchpoints (Pickup, Damage with Photo).
- `useCases.js` enthält `personas: ['brand'|'dropship']` pro Use-Case + `brandReclassify()` für persona-spezifische Übersetzung.

---

## Architektur-Entscheidungen

1. **Single-Store** — wir bauen kein Multi-Supplier-System. Lieferanten-Tab wurde bewusst gestrichen.
2. **Klaviyo-Integration via Option A** — wir bauen unseren Flow-Builder selbst, Klaviyo nur als Mailer (POST events to `/api/events/`). Multi-Channel-Steuerung bleibt in Support Hero.
3. **Use-Case-zentrierte Sprache** — `useCases.js` ist die zentrale Taxonomie. Jedes Paket wird via `classifyUseCase(pkg, persona, settings)` automatisch klassifiziert.
4. **Mock-Daten** — `packagesData.js` (30 Pakete, prozedural), `communicationData.js` (Threads + Templates), `flowsLibrary.js` (Trigger/Conditions/Actions). Backend kommt später, UI ist API-ready.
5. **Layout-Routing in `Supplier.jsx`** — `FULL_BLEED_TABS` Set entscheidet padding 0 vs 28. Brain-Board bei `persona !== 'dropship'` → auto-Redirect auf Flows.

---

## Geteilte Dateien (Vorsicht bei Parallel-Editing)

Diese Files berühren mehrere Sub-Tabs — bei Edits Konflikte möglich:
- `src/pages/Supplier.jsx` (Routing + Persona-State)
- `src/components/supplier/SupplierSidebar.jsx` (Nav-Items + Persona-Filter)
- `src/components/supplier/supplierContext.js` (Global Context)
- `src/components/supplier/packagesData.js` (geteilte Mock-Daten)
- `src/components/supplier/useCases.js` (Use-Case-Taxonomie)
- `src/components/supplier/flowsLibrary.js` (Node-Library)
- `src/Layout.jsx` (Top-Layout — `Supplier` ist in der `p-0` Liste)

**Pro Sub-Tab eigene Datei:** safe to edit parallel.

---

## Logo-Library (`public/logos/`)

```
integrations/  shopify.png · amazon.jpg (mixBlend) · woocommerce.png · klaviyo.png
channels/      gmail.webp · whatsapp.webp
carriers/      dhl.webp · dpd.jpeg (mixBlend) · hermes.jpg (mixBlend)
```
Amazon/DPD/Hermes brauchen `mixBlendMode: 'multiply'` weil JPG mit weißem BG.

---

## Design-Regeln (kurz, Details in STYLE.md + Memory)

- **Monochrom first** — Graustufen dominieren. Lila (`#645CFF`) nur sparsam als Akzent.
- **Ampel-Farben** (grün/gelb/rot) **nur** für Status-Indikatoren (Dot mit `box-shadow` Glow), Progress-Bars, „aktiv"-Badges. NICHT für Status-Text-Hintergrund.
- **Posteingang-Style** ist die Referenz für alle UI-Patterns:
  - 52px Header-Höhe
  - `rgba(226,232,240,0.7)` Dividers
  - 28×28 Avatar-Circles `#F1F5F9`
  - Card-Shadow-Logik: idle = `0 0 0 1px rgba(226,232,240,0.4)`, hover stärker, selected = lila Glow
  - Action-Buttons: 28×28 Icon, in Border-Group mit `rgba(226,232,240,0.5)` Dividers
- **Zuerst lokale Komponenten lesen** statt Screenshots interpretieren (z.B. wenn User „wie im Autopilot" sagt → `AgentHubSidebar.jsx` lesen).

---

## Was als nächstes ansteht (Backlog)

**Hohe Priorität:**
- **Test-Modus für Flows** — Klick „Test it out" → Flow läuft visuell durch (Mock-Paket) mit Step-Status (✅ ⏳ ⏭). Modal ist da, Animation fehlt.
- **Run-Historie pro Flow** — letzte 10 Läufe als Modal, jeder mit Pfad durchs Diagramm + Timestamps + Resultate.
- **Flow-Branching visuell** — aktuell vertikal linear. Bei Conditions sollten zwei parallele Pfade nebeneinander verlaufen.
- **Analyse-Tab füllen** — Tab existiert als leere Empty-State-Seite. Soll aggregierte Charts zeigen (Conversion, Kanal-Performance, Supplier-Response-Zeit).
- **Node-Config speichern** — Save-Button im NodeConfig-Panel ist Styling, noch nicht funktional verdrahtet.

**Mittlere Priorität:**
- **Template-Vorschau** im Klaviyo/WhatsApp-Node — Live-Preview mit ausgefüllten Variablen.
- **Onboarding-Tour** beim ersten Klick auf Supplier — User wählt Persona, dann geführte Tour durch die Tabs.
- **Run-Stats live im Brain-Board-Feed** — Klick auf Feed-Eintrag öffnet das Original-Paket im Drawer.

**Niedrige Priorität:**
- Real-Backend-Anbindung (Klaviyo API, WhatsApp Cloud API, Shopify Admin API)
- Webhook-Endpoint für Klaviyo Open/Click/Reply Events
- AES-Encrypted API-Key-Vault in den Settings

---

## Wenn du parallel arbeiten willst

**Empfohlene Aufteilung pro Claude-Tab** (jeder hält sich an seinen Bereich):
- Claude A: **Brain-Board** + **Pakete-Drawer** (`SupplierBrainBoard.jsx`, `SupplierPaketeView.jsx`)
- Claude B: **Flows** (`SupplierFlowsView.jsx`, `flowsLibrary.js`)
- Claude C: **Übersicht** + **Einstellungen** (`SupplierOverviewContent.jsx`, `SupplierEinstellungenView.jsx`)

Geteilte Files (`Supplier.jsx`, `Sidebar`, `Context`, Daten-Files) bitte vorher in der Slack-/Gespräch-Channel mit den anderen Claudes abstimmen — oder einfach merken: **letzter Save gewinnt**.

---

## Dev-Server

```bash
cd C:\Users\denni\Desktop\support-hero
npm run dev          # http://localhost:5173
```

Playwright-CLI für Browser-Automation:
```bash
npx playwright-cli tab-list
npx playwright-cli goto http://localhost:5173/Supplier
npx playwright-cli screenshot --filename=.playwright-cli/check.png
```

---

## Git

- **Repo:** https://github.com/louiske85-stack/support-hero
- **Branch:** main
- **Letzter Push:** Stand vor Brain-Board / Flows-Rebuild (Pre-Persona-System)
- **Lokaler Stand (2026-04-16):** alle Tabs aktuell inkl. Flow-Builder-Tidio-Rewrite (Wissen-Pattern-Tabs, MyFlows-Table, Template-Gallery mit Detail-Modal, Canvas mit DnD/Undo/Redo/Fullscreen/Analyze-Pills), **noch nicht gepusht**.
