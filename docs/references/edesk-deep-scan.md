# eDesk Deep Scan — Recon für Kommentarfunktion

**Datum:** 2026-04-24
**Quelle:** https://dashboard-2.edesk.com
**Ziel:** Analyse der eDesk-Messaging-/Kommentar-Architektur als Referenz für eigene Support-Hero-Kommentar-Sektion.

## Überblick Main Navigation (Left-Rail, Icons only)

| Icon | Route | Vermutung |
|---|---|---|
| home | `/home` | Dashboard-Startseite |
| inbox | `/crm` | **Zentrale Mailbox/Tickets-Inbox** |
| leaderboard | `/insights` | Analytics/Reports |
| (Sparkles-Icon) | `/smart-reply` | **KI-Antworten** |
| shopping_bag | `/feedback-salesorder` | Feedback/Sales-Order |
| forum | `/chat` | **Live-Chat** |
| more_horiz | `#` | Overflow weitere Sektionen |

**Footer-Nav:**
- person_add (Invite?)
- apps → `/app-store/essential` (Channel-Integrationen)
- settings → `/settings`
- User-Avatar

## Insights-Sidebar (aktuelle Page)

Sub-Nav enthält schon interessante Gruppierung:
- Live-Dashboard
- **Tickets** (collapsed)
- **Chats** (collapsed)
- Agenten
- Stimme (= Voice)
- Berichte
- KI
- Andere → Kundenzufriedenheit, Produkte, Verkäufe & Bestellungen, Bewertungen & Feedback, Vorverkauf

→ **Chats** und **Tickets** sind für eDesk primäre Einheiten.

## Safe Mode Hinweis
Dashboard zeigt "Safe Mode" — keine Kanäle verbunden. Bedeutet Demo-/Leerzustand, aber UX-Chrome ist voll sichtbar.

