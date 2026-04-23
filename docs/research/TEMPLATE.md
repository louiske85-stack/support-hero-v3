# {{TOOL_NAME}} — Live-Chat Deep-Dive

> Kopiere diese Datei auf `tool-X.md` und fülle alle Abschnitte systematisch aus.
> **Keine Abschnitte löschen** — wenn etwas nicht vorhanden ist, schreibe "nicht vorhanden" mit kurzer Begründung.

**Analyst:** Claude {{N}}
**Datum:** {{YYYY-MM-DD}}
**URL:** {{URL}}
**Login-Kontext:** {{eigener Account / Test-Account / Demo}}

---

## 1. Navigation & Informationsarchitektur

### 1.1 Haupt-Nav (Top-Level)
Liste jeden Eintrag in der Hauptsidebar/Topnav exakt wie er heißt:
- …

### 1.2 Live-Chat-spezifische Nav (Sub-Nav)
Wo im Tool lebt der Live-Chat? Welche Unterpunkte gibt's?
- …

### 1.3 Gruppierungen / Section-Labels
Welche Headings gruppieren die Nav-Items? (z.B. "Channels", "Personal", "General")
- …

---

## 2. Alle Live-Chat-Features (ausführlich!)

Pro Feature: **Name · Pfad · Was es tut · Warum es da ist**.

### 2.1 Widget-Design
- **Farben** · {{Pfad}} · Was bietet der Color-Picker? Presets? Custom? HSV? Hex? RGB?
- **Typografie** · …
- **Logo / Branding** · Upload-Mechanismus? Drag-and-drop? URL? Library?
- **Launcher-Button** · Position, Formen, Badges
- **…weitere**

### 2.2 Inhalte (Texte & Starters)
- **Greeting / Headline** · …
- **Welcome-Message** · …
- **Conversation-Starters** · Wie werden Chips gepflegt?
- **Pre-Chat-Formular** · Feld-Typen, Required-Flag, DSGVO-Consent
- **Offline-Message** · …

### 2.3 Anzeige-Regeln
- **Sichtbarkeit auf Seiten** · URL-Patterns? Wildcard? Chip-Input?
- **Länder-Filter** · Wie werden Länder ausgewählt? (Dropdown, Multi-Select, Flags?)
- **Sprachen / Multi-Language** · Auto-Detect? Default-Fallback?
- **Device-Filter** · Desktop/Mobile separat?
- **Scheduling / Geschäftszeiten** · UI pro Wochentag?

### 2.4 Verhalten
- **Proaktive Nachrichten** (falls vorhanden — beschreiben, auch wenn wir's nicht bauen)
- **Typing-Indicators** · …
- **Sound & Notifications** · …
- **Auto-Open** · …
- **Module ein/aus** · Welche Module gibt's?

### 2.5 AI / Automation
- **AI-Assistant-Integration** · Wie wird die AI ans Widget angekoppelt?
- **Handoff zu Mensch** · Wann / wie?
- **Canned Responses / Macros**

### 2.6 Analytics & Live-Betrieb
- **Jetzt-online Visitors** · …
- **Chat-Metriken** · …
- **Conversation-Analytics**

### 2.7 Integrationen
- Shopify / WooCommerce / Shopware — werden Order-Daten im Chat gezogen?
- Email / WhatsApp / Messenger — als Channel-Fallback?
- Knowledge-Base-Sync?

### 2.8 Preview-Mechanik
Wie testet der Admin sein Widget live?
- Preview-Panel rechts?
- Device-Toggle (Desktop/Mobile)?
- Light/Dark?
- Audience-Toggle (neue Besucher / eingeloggte User)?
- Preview für Home/Chat/Pre-chat/Launcher?

---

## 3. UI-Patterns (genaue Technik)

Für jedes Pattern: **wie es ausgelöst wird · wie es aussieht · welche Animation**. Screenshots oder detaillierte Prosa.

### 3.1 Color-Picker
- Wie wird er geöffnet? (Pill, Button, Swatch?)
- Was zeigt er? (Presets, Hex, RGB, HSV, Eyedropper?)
- Wie viele Presets?
- Heißen die Farben? (Brand-Namen, "Color 1–X", Hex?)
- Closed-State: wie sieht der Trigger aus?

### 3.2 Dropdowns / Select-Menüs
- Styling: Border, Shadow, Radius, Max-Height?
- Animation beim Öffnen?
- Hover-States?
- Checkmarks bei Selection?

### 3.3 File-Upload / Dropzone
- Drag-and-drop Zone? Visueller Hover-Feedback?
- Click-to-browse?
- Accepted Types?
- Preview nach Upload?
- "Aus Brand übernehmen"-Fallback?

### 3.4 Toggles / Switches
- Größe, Farbe, Animation?
- Labels-Position?
- Group-Toggles (ganze Kategorien)?

### 3.5 Input-Fields (Chip-Input, URL-Listen, Tags)
- Wie sammeln sie Multi-Values? Komma-Input? Chips? Tags mit Remove-X?

### 3.6 Modals / Drawer / Sheets
- Wie werden Settings-Details geöffnet? Modal, Sheet rechts, Drawer unten?
- Entrance-Animation?
- Overlay-Blur?

### 3.7 Cards / Lists / Rows
- Hover-Lift?
- Active-State (selected)?
- Quick-Actions (bei Hover sichtbar)?

### 3.8 Empty States / Loading
- Wenn keine Daten da: was zeigt's?
- Loading-Indicators: Spinner, Skeleton, Pulse?

---

## 4. Animationen (präzise!)

Jede Animation notieren: **wo · was passiert · wie lange (ms geschätzt) · Easing (ease / cubic-bezier)**

### 4.1 Hover-Animationen
- Buttons: …
- Cards: …
- Links: …

### 4.2 Click-Animationen
- Button-Press: Scale, Ripple, Color-Shift?
- Toast-Feedback?

### 4.3 Transitions (Route/View-Wechsel)
- Tab-Wechsel: Fade, Slide?
- Preview-Update: Morph oder Re-Mount?

### 4.4 Entrance/Exit
- Modals: Slide-up, Fade, Scale?
- Dropdowns: Slide-down?
- Tooltips: Instant, delay?

### 4.5 Live-Indicators
- "Online"-Pulse: Glow, Scale?
- Badge-Counter-Updates?

---

## 5. Scroll-Verhalten

### 5.1 Page-Scroll
- Gibt's Sticky-Header? Welcher Scrollbereich?
- Parallax?

### 5.2 In-Panel-Scroll
- Widget-Preview scrollt intern?
- Sidebar scrollt?
- Endless Scroll in Listen?

### 5.3 Mobile-Besonderheiten
- Bottom-Sheet-Pattern?
- Pull-to-Refresh?

---

## 6. Microcopy & Tone

### 6.1 Beispiele
Sammle 10–15 originale Textbausteine (Screenshot erlaubt):
- Button-Labels: …
- Placeholder-Texte: …
- Error-Messages: …
- Success-Toasts: …
- Empty-States: …

### 6.2 Stil-Einschätzung
- Formell / casual / Du-Form?
- Jargon oder Laien-Sprache?
- Emojis im UI?

---

## 7. Unique Features (USPs)

Was kann das Tool, was die anderen 2 wahrscheinlich nicht können?
- …

---

## 8. Was wir davon übernehmen sollten

Konkrete Patterns/Features die für Support Hero ziehen würden:
1. …
2. …
3. …

## 9. Was wir NICHT übernehmen sollten

Was wirkt „drüber" / irrelevant / schlecht:
1. …
2. …

## 10. Screenshots

Pfade zu relevanten Screenshots (im `.playwright-cli/`-Ordner oder separat):
- `{{pfad-1}}` — Live-Chat-Overview
- `{{pfad-2}}` — Color-Picker geöffnet
- `{{pfad-3}}` — Preview-Panel
- …

---

**Fertig? → Status in [README.md](./README.md) auf ✅ setzen. Wenn du die letzte bist: [synthesis.md](./synthesis.md) anlegen und die 3 Reports zusammenziehen.**
