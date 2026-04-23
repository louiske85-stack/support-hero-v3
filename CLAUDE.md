# Support Hero — Projektkontext

## Tech Stack
- **Framework:** Vite + React 18
- **UI:** Radix UI + Tailwind CSS 3 + shadcn/ui (components.json)
- **Backend/Platform:** Base44 (SDK: @base44/sdk, Vite Plugin: @base44/vite-plugin)
- **Routing:** react-router-dom v6
- **State/Data:** @tanstack/react-query
- **Forms:** react-hook-form + zod
- **Charts:** recharts
- **Weitere:** framer-motion, lucide-react, react-leaflet, openai, stripe, jspdf, jszip

## Projekt starten
```bash
npm run dev
# Läuft auf http://localhost:5173
```

## GitHub Repo
- **URL:** https://github.com/louiske85-stack/supporthero-v22222-copy
- **Branch:** main

## Wichtige Verzeichnisse
- `src/` — Quellcode
- `base44/` — Base44 Integration
- `public/` — Statische Assets

## Wichtige Dateien — bei jeder Session lesen!
- **CLAUDE.md** (diese Datei) — Projektkontext & Regeln
- **STYLE.md** — Design-Richtlinien, Farben, Typografie, Komponenten-Stil
- **docs/designs/** — Referenzbilder & Screenshots (wie das Design aussehen soll)
- **docs/references/** — Weitere Referenzdokumente

## Regeln
- Immer auf Deutsch kommunizieren, wenn der User Deutsch spricht
- Playwright CLI ist installiert für Browser-Automation (.claude/skills/playwright-cli/)
- Vor Code-Änderungen immer zuerst die betroffenen Dateien lesen
- Bei Session-Start: STYLE.md lesen und Referenzbilder in docs/designs/ anschauen
- CLAUDE.md und STYLE.md aktuell halten wenn sich etwas ändert

## Animation-System

**Grundprinzip:** Software soll leben. Animationen sind **dezent aber spürbar** — kein Overkill, aber jedes interaktive Element braucht Feedback. Referenz-Implementation: `SupplierFlowsView.jsx` (Template-Gallery + MyFlows).

### Timing-Leiter
- **120ms** — kleine Buttons, Chips, Tabs (snappy)
- **150ms** — Standard-Hover (Icons, Toggles, Filter-Items)
- **180–200ms** — Cards, Panels, Content-Reveals
- **Nie >300ms** bei Hover/Click. Pulse-Loops ok (1.6–1.8s).

### Easing-Curves
- `ease` / `ease-out` — alltäglich, 90% der Fälle
- `cubic-bezier(.2,.8,.2,1)` — **Signature-Easing** für Hero-Interaktionen (Card-Lift, Modal-Rise, Reveal)
- `cubic-bezier(0.34, 1.56, 0.64, 1)` — Overshoot-Bounce, **sehr sparsam** (z.B. Search-Expand)

### Globale Keyframes (aus `src/globals.css`)
Utility-Klassen verfügbar, inline-style bleibt erlaubt:

| Klasse | Wofür |
|---|---|
| `.sh-pulse-live` | Grüner Dot "läuft gerade" (1.8s Pulse mit Glow) |
| `.sh-pulse-ring` | Drop-Target / Attention-State (lila Ring-Pulse) |
| `.sh-slide-in-right` | Drawer, Side-Panel, Toast (180ms) |
| `.sh-slide-in-bottom` | Snackbar, Mobile-Sheet (200ms) |
| `.sh-modal-rise` | Dialog/Modal-Entrance (Scale + Fade, 180ms) |
| `.sh-fade-in` | Overlay, Backdrop (150ms) |
| `.sh-spin` | Loading-Spinner (0.9s linear) |
| `.sh-lift` | Card-Lift-on-Hover (translateY -2px + shadow) |
| `.sh-snap` | 120ms all — Buttons, Chips |
| `.sh-smooth` | 150ms all — Standard |
| `.sh-reveal` | opacity + translateY(6px→0) mit Signature-Easing |
| `.sh-bounce` | Overshoot (sparsam!) |

### Die 10 Standard-Patterns

1. **Card-Lift-on-Hover** — jede interaktive Card bekommt: `translateY(-2px)` + stärkerer Shadow, 180ms Signature-Easing. Cards ohne Lift fühlen sich tot an.

2. **Content-Reveal in Card** — Meta-Info kollabiert (height 0, opacity 0), CTA slided hoch (translateY 6px → 0) bei Hover. Zwei-stufig: Kollaps 200ms, CTA 180ms opacity + 200ms transform.

3. **Live-Pulse** — aktive Zustände (Flow läuft, Online-Indicator) pulsieren sanft mit Box-Shadow-Glow. Nie scale-pulse (stört den Flow).

4. **Click-Feedback mit Scale-Bounce** — Copy-Aktion: `scale(1.2)` und zurück (400ms). Delete-Aktion: `scale(0.7) + opacity 0` (verschwindet in 200ms). Immer zusammen mit Toast.

5. **Slide-in für Panels** — Drawers und Toasts kommen per `translateX(12px→0) + fade` rein, nicht per scale. 180ms ease-out.

6. **Modal-Rise** — Dialoge: `scale(0.98→1) + translate + fade`, 180ms Signature-Easing. Overlay fadet simultan.

7. **Overshoot-Bounce** — nur für spielerische Momente (Search expand, Tag-Add). Niemals für destruktive Actions.

8. **Icon-Scale auf Hover** — kleine Icon-Buttons: `scale(1) → scale(1.05)`, 120ms. Zusammen mit background-change.

9. **Toggle-Switch-Slide** — Thumb bewegt sich mit `left 150ms`. Immer mit leichtem Shadow auf dem Thumb.

10. **Drop-Zone-Animation** — während Drag aktiv: Pulse-Ring (loop). Wenn Item drüber schwebt: scale 1.015 + Background wechselt + Pulse beschleunigt.

### Regeln
- **Jedes interaktive Element braucht mindestens eine Hover-Transition.** Nackte Click-Ziele ohne Feedback = tote Software.
- **Farbwechsel immer mit Transition**, nie hart.
- **`transform` + `opacity` bevorzugen** gegenüber `width`/`height`/`padding` (GPU-freundlich).
- **Keine spring-Animations für Destruktives** (Delete, Cancel, Logout).
- **`prefers-reduced-motion` respektieren** wenn Features hinzugefügt werden, die stark animieren.

### Wenn ich etwas Neues baue
Frage dich: *"Welchen Pattern aus den 10 verwende ich hier?"* Wenn die Antwort "keinen" ist, fehlt wahrscheinlich Feedback. Immer mit den globalen `.sh-*` Klassen oder den dokumentierten Inline-Styles arbeiten, nicht erfinden.

## Asset-Upload-Shapes (Logo, Avatar, Image)

**Fixe Regel: Jede Upload-Komponente verwendet genau EINE Form — nie per-Slot circle/square mischen.**

- **Upload-UI immer `borderRadius: 14`** (rounded-square). Egal ob das Asset später als Circle-Avatar, als Launcher-Bubble oder als Header-Wordmark gerendert wird.
- **Die tatsächliche Surface-Form** (Kreis für Avatar, Kreis für Launcher-Bubble, Rechteck für Wordmark) lebt **ausschließlich im Kontext-Preview-Strip** unter dem Upload — nicht im Upload-Container selbst.
- **Kein `shape`-Prop** auf Dropzone-Komponenten, das pro Slot flippt. Wenn du dazu verleitet bist, zwei Layouts zu pflegen: stopp — das bricht die Konsistenz im Editor.
- Gilt für `LogoDropzone` in `src/components/live-chat/tabs/AppearanceTab.jsx` und jede zukünftige Medien-Upload-UI (Team-Photos, Brand-Assets, Help-Article-Cover usw.).

Begründung: User sehen im Editor nacheinander verschiedene Slots (Launcher, Header, Avatar). Wenn die Dropzone selbst ständig die Form wechselt, wirkt das Interface inkonsistent und billig. Die Upload-UI ist ein neutraler Container — die Surface-Shape ist ein *Render-Detail*, das im Kontext-Preview sichtbar bleibt.
