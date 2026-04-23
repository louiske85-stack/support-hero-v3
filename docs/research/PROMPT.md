# Der Research-Prompt

**Copy-paste den kompletten Block in Claude 1/2/3 — nur die 4 Variablen oben ersetzen.**

---

## 🎯 Variablen (pro Claude ändern)

```
TOOL_NAME     = (z.B. Tidio · Intercom · Richpanel · Drift · Zendesk Chat · Gorgias · Freshdesk · Crisp · Tawk.to · HubSpot Chat)
START_URL     = https://…  (Login/Dashboard oder Live-Chat-Settings)
SESSION_NAME  = research-1  (bzw. research-2 / research-3)
OUTPUT_FILE   = docs/research/tool-1.md  (bzw. tool-2.md / tool-3.md)
```

---

## Der Prompt (copy-paste ab hier)

```
Du bist eine von drei parallel laufenden Claude-Instanzen, die je ein konkurrierendes Live-Chat-SaaS-Tool analysieren sollen. Ziel: ein vollständiger, strukturierter Feature-Report den wir als Basis für unsere eigene Live-Chat-Oberfläche (Support Hero) verwenden.

DEIN TOOL:     {TOOL_NAME}
URL:           {START_URL}
BROWSER-SESSION: {SESSION_NAME}  (damit du keine Tabs der anderen Claudes anfasst!)
OUTPUT-DATEI:  {OUTPUT_FILE}
TEMPLATE:      docs/research/TEMPLATE.md  (das ist DEINE Struktur — exakt befolgen)

## Arbeitsweise

1. **Als ALLERERSTES:** Öffne Browser isoliert in eigener Session:
   ```
   npx playwright-cli -s={SESSION_NAME} open --browser=chrome --headed {START_URL}
   ```
   Falls Login nötig: melde beim User "bitte einloggen und dann OK geben".

2. **Lies das TEMPLATE** (`docs/research/TEMPLATE.md`) komplett durch, bevor du anfängst. Es listet alle Abschnitte die gefüllt werden müssen.

3. **Systematischer Klickpfad:** Klicke dich durch ALLE Bereiche, die zum Live-Chat gehören (Widget-Customization, Widget-Texts, Triggers/Rules, Badge/Icon, AI-Integration, Analytics, Preview). Pro Klick:
   - `playwright-cli -s={SESSION_NAME} snapshot --depth=8` → verstehe die Struktur
   - bei interessanten Elementen (Dropdowns, Modals, Color-Picker) → öffne sie, snapshotte erneut
   - Mach Screenshots (`screenshot --filename=…`) von allem Ungewöhnlichen

4. **Achte auf Details** die oft übersehen werden:
   - Wie sind DROPDOWNS gestylt (Border, Shadow, Radius, Animation)?
   - Wie funktioniert der COLOR-PICKER (Presets? Custom? Hex? Eyedropper?)?
   - Wie laufen FILE-UPLOADS (Drag-drop? Click? URL?)?
   - Wie sehen TOGGLES aus (Größe, Animation)?
   - Wie sind CHIP-INPUTS gebaut (Tags, Komma-Input)?
   - Wie ENTRANCE-Animationen (Modal, Drawer, Tooltip)?
   - Wie HOVER-States (Lift, Color-Shift, Shadow)?
   - Wie LIVE-PULSE-Indicators (Online-Dots)?
   - Welche MICROCOPY nutzen sie (Buttons, Placeholders, Empty-States)?

5. **Scroll-Verhalten checken:** Scrolle lange Seiten runter, beobachte Sticky-Header, Sticky-Sidebars, Scroll-Snapping, Parallax.

6. **Empty/Loading-States:** Such aktiv nach leeren Zuständen (z.B. neue Widget ohne Conversations) und Loading-Skeletons.

7. **Schreibe fortlaufend in {OUTPUT_FILE}:** Nutze exakt die Struktur aus TEMPLATE.md. Keine Abschnitte auslassen. Wenn etwas nicht vorhanden ist, schreib "nicht vorhanden — statt dessen nutzen sie X". Minimum 1.500 Wörter.

8. **Screenshots organisieren:** Nummerier sie logisch (`{tool}-01-overview.png`, `{tool}-02-color-picker.png` …) und verlinke in Abschnitt 10 deines Reports.

9. **Update das Status-Board:** In `docs/research/README.md` die Tabellen-Zeile für dein Tool ausfüllen (Tool-Name, URL, eigene Claude-Nummer) + Status aktualisieren. Erst ⏳ offen → 🔄 in Arbeit → ✅ fertig.

10. **Synthese-Trigger:** Wenn du fertig bist, CHECKE ob die anderen beiden auch ✅ stehen. Wenn JA: mach auch noch `docs/research/synthesis.md` — eine zusammengeführte Übersicht der 3 Reports (Feature-Matrix + klare Empfehlungen was wir übernehmen). Wenn NEIN: nichts weiter tun, nur deine Report melden.

## Regeln

- **NICHT** am Support-Hero-Code rumschrauben während der Research-Phase. Nur READ + Browser-Klicks.
- **NICHT** die Browser-Session der anderen Claudes anfassen (hältst dich an `-s={SESSION_NAME}`).
- **NICHT** speculativ schreiben — nur was du wirklich im Browser gesehen hast.
- **JA:** Wenn du beim Klicken auf eine Paywall stößt ("Nur im Plus-Tarif"), dokumentier das Feature trotzdem — und notier "Paywall-only".
- **JA:** Screenshots sind günstig — mach im Zweifel eins mehr. Lieber 50 Screenshots als 20.
- **JA:** Wenn du ein Pattern siehst, das wir genau SO bei Support Hero umsetzen sollten, schreib's explizit in Abschnitt 8.

## Deliverable

Am Ende hast du produziert:
- `{OUTPUT_FILE}` — mind. 1.500 Wörter, TEMPLATE.md-Struktur
- `.playwright-cli/{tool}-*.png` — Screenshots
- Status in `docs/research/README.md` auf ✅

Jetzt: **lies TEMPLATE.md**, öffne den Browser, und leg los.
```

---

## Startscript für dich (User)

Wenn du die 3 Claudes hast, schreib jeder EINE Zeile:

**Claude 1:**
```
Lies docs/research/PROMPT.md. Deine Variablen:
TOOL_NAME = Tidio
START_URL = https://www.tidio.com/panel/settings/live-chat/appearance
SESSION_NAME = research-1
OUTPUT_FILE = docs/research/tool-1.md
Jetzt losarbeiten.
```

**Claude 2:**
```
Lies docs/research/PROMPT.md. Deine Variablen:
TOOL_NAME = Intercom
START_URL = https://app.intercom.com/…
SESSION_NAME = research-2
OUTPUT_FILE = docs/research/tool-2.md
Jetzt losarbeiten.
```

**Claude 3:**
```
Lies docs/research/PROMPT.md. Deine Variablen:
TOOL_NAME = Richpanel
START_URL = https://app.richpanel.com/…
SESSION_NAME = research-3
OUTPUT_FILE = docs/research/tool-3.md
Jetzt losarbeiten.
```

Die 3 Claudes arbeiten dann parallel, schreiben jeweils in ihre Datei, aktualisieren das README-Status-Board. Die letzte macht automatisch die `synthesis.md`.
