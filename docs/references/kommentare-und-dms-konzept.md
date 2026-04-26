# Kommentare & DMs in Support Hero — Konzept

**Stand:** 2026-04-24
**Bezug:** Inspiration aus Gorgias + eDesk Deep-Scans (`docs/references/gorgias-deep-scan.md`, `edesk-deep-scan-2.md`).
**Anlehnung:** `src/pages/Posteingang.jsx` (4-Pane-Konversations-Hub), `src/pages/Returns.jsx` + `src/components/returns/ReturnsHubSidebar.jsx` (Tab-Hub mit Toolbar-Card).

---

## 1. Grundsatz-Entscheidung

Social Media erzeugt **zwei strukturell verschiedene Objekte**, die zwei verschiedene Module verdienen:

| Objekt | Charakter | Modul | Begründung |
|---|---|---|---|
| **DMs** (Instagram-DM, Messenger, WhatsApp, TikTok-DM) | 1:1-Konversation mit chronologischem Verlauf, privat, hat ein "Ende" (geschlossen / gelöst) | **Posteingang** (existierendes 4-Pane-System) | Verhält sich exakt wie E-Mail/Live-Chat — Reply, Snooze, Assign, Tags. Zwei Welten zu erfinden, die das Gleiche tun, wäre Code-Duplikation. |
| **Kommentare** (IG-Post-Comment, IG-Ad-Comment, IG-Story-Mention, FB-Post-Comment, FB-Review, TikTok-Comment, YouTube-Comment) | Öffentliche Antwort auf eigenes Asset, lebt unter einem Original-Post, Threads sind flach oder einstufig, brauchen Plattform-Moderation (Hide/Delete) | **Kommentare-Tab** (neuer Hub, eigenes Layout) | Braucht Original-Post-Kontext, Bulk-Moderation, plattformspezifische Sync-Actions ("Auf Instagram ausblenden") — passt nicht in den Conversation-Thread eines Posteingangs. |

Diese Trennung ist auch das Modell, das **Gorgias und eDesk implizit** fahren — nur ohne sie sauber zu benennen. Wir machen es explizit.

---

## 2. DMs in den Posteingang integrieren

### 2.1 Was sich ändert

**Channel-Werte erweitern.** Bisher gibt es `channel: 'email' | 'livechat'` (siehe `src/components/posteingang/inboxDemoData.jsx`). Neue Werte:

```js
channel: 'instagram_dm' | 'facebook_message' | 'whatsapp' | 'tiktok_dm' | 'email' | 'livechat'
```

Plus optional `platform: 'instagram' | 'facebook' | 'whatsapp' | 'tiktok'` als Schnell-Filter (redundant mit `channel`, aber praktisch für UI-Filter ohne Mapping-Tabelle).

**Eine neue Sektion im `InboxFilterPanel`.** Aktuell hat das Panel drei kollabierbare Sections:
- E-Mails
- Live-Chats
- KI-Autopilot
- Ansichten

Neu **dazwischen** (zwischen Live-Chats und KI-Autopilot):

```
SECTION "DMs"
├── Alle Offenen          [count]
├── Meine Offenen         [count]
├── Nicht zugewiesen      [count]
├── Entwürfe              [count]
├── Gesnoozed             [count]
└── Gelöst                [count]
```

**Ein DM-spezifischer Sub-Filter** unter „Alle Offenen", aufklappbar:
```
└── Alle Offenen          [count]   ▾
    ├── Instagram DMs     [count]
    ├── Facebook Messenger [count]
    ├── WhatsApp           [count]
    └── TikTok DMs         [count]
```

→ analog zum bestehenden Drop-Action-Modell mit `requireChannel: 'livechat'` einfach `requireChannel: 'dm'` (Gruppe) oder spezifisch `requireChannel: 'instagram_dm'`.

### 2.2 Visuelle Unterscheidung im TicketCard

`src/components/posteingang/TicketCard.jsx` zeigt heute keinen Channel-Hinweis. Für DMs:

- **Plattform-Badge am Avatar**: kleines 12×12-Icon unten rechts überlagert, weißer Border (so wie der Unread-Dot oben rechts heute schon liegt).
- Kein Subject-Konzept bei DMs (Plattformen liefern keinen Betreff). Statt Subject → erste Nachrichten-Zeile in der gleichen Position. Visuell quasi unverändert.

### 2.3 Reply-Composer

`ConversationReplyArea.jsx` muss pro Channel:
- bei DMs: Plain-Text only (keine Email-Formatierung), Character-Limit pro Plattform anzeigen, Macro/Snippet-Picker bleibt
- bei DMs: Dateianhänge nur sofern die Plattform sie erlaubt (IG: 1 Bild; WhatsApp: alles)

→ Channel-Capability-Map ergänzen, nicht harte Branches.

### 2.4 Customer-Sidebar

`InboxCustomerSidebar.jsx` ist heute order-zentriert (Bestellungen, Retouren). Bei DMs zusätzlich oben:

- **Section „Social-Profil"**: Plattform-Logo, Username, Follower-Count, Verified-Tick, „Auf Plattform öffnen" — analog `SectionKundendaten`.
- Optional: **Section „Kommentar-Historie"**: andere Comments dieses Users auf unseren Posts (Cross-Reference zum Kommentare-Tab).

### 2.5 Was bleibt gleich

Snooze, Assign, Tags, Drag-and-Drop in andere Sections, Search, Notes, KI-Autopilot — **alles 1:1 gleich**. Eine DM ist ein Ticket wie jedes andere.

---

## 3. Kommentare-Tab (neuer Hub)

### 3.1 Layout — 4-Pane analog Posteingang

```
┌──────┬─────────────┬───────────────┬─────────────────────────┬──────────────┐
│ App  │ Filter-     │ Kommentar-    │ Kommentar-Detail        │ Customer-    │
│ Side-│ Sidebar     │ Liste         │                         │ Sidebar      │
│ bar  │ (236px)     │ (300px)       │ (flex)                  │ (320px,      │
│ (64) │             │               │                         │  optional)   │
└──────┴─────────────┴───────────────┴─────────────────────────┴──────────────┘
```

Container: identische Shell wie `Posteingang.jsx` (mit `DividerHandle` für Resize, `localStorage`-Persistierung der Spaltenbreiten, Sidebar Open/Close).

### 3.2 Filter-Sidebar (236px)

Sektionen analog `InboxFilterPanel`:

```
[Header] Kommentare       [🔍] [+]
─────────────────────────────────
STATUS
├── Alle Offenen           [42]   ← default-aktiv
├── Meine Offenen          [3]
├── Nicht zugewiesen       [12]
├── Entwürfe               [1]
├── Gesnoozed              [2]
├── Beantwortet            [...]
├── Ausgeblendet           [8]
└── Spam                   [5]

PLATTFORMEN                    ▾
├── 📷 Instagram             [28]   ▾
│   ├── Post-Kommentare      [16]
│   ├── Ad-Kommentare        [7]
│   ├── Story-Mentions       [3]
│   └── Reel-Kommentare      [2]
├── 📘 Facebook              [9]    ▾
│   ├── Post-Kommentare      [6]
│   ├── Ad-Kommentare        [2]
│   └── Bewertungen          [1]
├── 🎵 TikTok                [4]    ▾
│   └── Kommentare           [4]
└── 📺 YouTube               [1]    ▾
    └── Kommentare           [1]

KI-AUTOPILOT
├── Vorgeschlagene Antworten [11]
├── Auto-versteckt           [3]
└── Eskalationen             [2]

ANSICHTEN                      [+]
├── Negative Kommentare       [...]
├── @Mentions letzte 24h      [...]
└── (Custom Views)
```

**Style:** identisch zu `InboxFilterPanel.jsx` — gleiche `SectionHeader`, gleiche `FilterItem`, gleiche Hover-States, gleiche Drag-and-Drop-Mechanik mit `dropAction`. Nur die Items sind andere.

**Drop-Actions:**
- Drop auf "Beantwortet" → Status `replied`
- Drop auf "Ausgeblendet" → Plattform-Hide-Action triggern
- Drop auf "Spam" → Plattform-Hide + Status `spam` + Tag

### 3.3 Kommentar-Liste (300px)

Analog `InboxConversationList.jsx`, aber `CommentCard` statt `TicketCard`.

**CommentCard-Aufbau** (Mockup-ASCII):

```
┌─────────────────────────────────────────┐
│ [User-Avatar 28×28]  lisa_mueller   2m  │
│  └ [📷-Overlay 12×12]                  ●│ ← Plattform-Badge unten am Avatar
│                                          │
│ "Wann kommt die Jacke wieder rein?"     │ ← Comment-Text statt Subject
│                                          │
│ [📷 Post-Thumb 24×24] Winterkollektion   │ ← Original-Post Mini-Preview
│                                          │
│ [Tag] [Tag]                              │
│                                          │
│ #401  💬 2 Replies  ❤ 12        [⚡][❌][💤]│ ← Quick-Actions: Reply, Hide, Snooze
└─────────────────────────────────────────┘
```

- Avatar: User-Foto wenn vorhanden, sonst Initials wie heute. Plattform-Icon overlayed unten rechts (12×12, weißer Border 1.5px).
- Statt Subject: erste 80 Zeichen des Comments.
- Mini-Post-Preview: kleines Thumbnail (24×24) + 1-Zeile Caption-Snippet — `cursor: zoom-in`, klickt öffnet Source-Post-Modal.
- Reply-Count, Reactions als zarte Stats-Zeile.
- Quick-Actions on hover wie bei TicketCard, aber:
  - **CheckCircle** (Resolve) bleibt
  - **Hide** (Eye-Off) statt Star
  - **Snooze** bleibt

**Sentiment-Indikator:** dezenter Punkt links neben dem Username (4px, monochrom — `#94A3B8` neutral, `#64748B` negativ, `#1E293B` urgent — keine bunten Farben gemäß STYLE.md).

### 3.4 Kommentar-Detail (Hauptpane, flex)

Strukturell:

```
┌───────────────────────────────────────────────────────────┐
│ [Toolbar: Prev/Next, Position, Snooze, Mehr-Menü]        │  ← analog ConversationToolbar
├───────────────────────────────────────────────────────────┤
│                                                            │
│  ┌───────── ORIGINAL-POST-CARD ──────────────────┐        │
│  │  [Thumbnail 80×80]  Caption (3 Zeilen max)     │        │
│  │                     unsere_brand · vor 3 Tagen │        │
│  │                     ❤ 234  💬 12  ↗ 5          │        │
│  │                     [Auf Instagram öffnen ↗]   │        │
│  └────────────────────────────────────────────────┘        │
│                                                            │
│  Tag-Bar (analog Posteingang)                              │
│  ─────────────────────────────────────────────────────────│
│                                                            │
│  💬 KOMMENTAR-THREAD                                       │
│                                                            │
│   [Avatar] lisa_mueller · vor 2 Min                        │
│   "Wann kommt die Jacke wieder rein?"                      │
│   ❤ 12 · ↩ Antworten                                       │
│                                                            │
│     ↳ [unsere_brand] · vor 5 Min  (eigene Antwort)         │
│       "Hi Lisa! Voraussichtlich nächste Woche 🙌"          │
│                                                            │
│     ↳ [lisa_mueller] · vor 1 Min                           │
│       "Top, danke!"                                        │
│                                                            │
│  ─────────────────────────────────────────────────────────│
│                                                            │
│  [Reply-Composer]                                          │
│   Tabs: [Öffentlich antworten] [Als DM schicken] [Notiz]  │
│   Textarea + Char-Counter + Macro-Picker (/)               │
│   [Anhang] [Emoji]                  [Senden ▾] [Senden+Schließen] │
│                                                            │
└───────────────────────────────────────────────────────────┘
```

**Action-Bar in der Toolbar (`CommentDetailToolbar`):**
- ⬅️ Prev / ➡️ Next
- 👁️‍🗨️ **Auf Plattform ausblenden** (Sync-Action — Comment auf IG/FB unsichtbar machen)
- 🗑️ **Auf Plattform löschen** (Sync-Action — destruktiv, bestätigung)
- ✅ **Als gelöst markieren** (nur intern)
- 📩 **Als DM weiterführen** (öffnet im Posteingang als neuer DM-Ticket)
- 👤 **Zuweisen**
- 🏷️ **Tags**
- 💤 **Snooze**
- ⋯ **Mehr** (Spam-melden, Ban User, Source-Post öffnen…)

**Drei explizite Hide/Delete-Konzepte** (was Gorgias und eDesk vermissen lassen):

| Action | Effekt auf Plattform | Effekt im Helpdesk | Reversibel? |
|---|---|---|---|
| **Auf Plattform ausblenden** | Comment für andere User unsichtbar (User selbst sieht ihn weiter) | Status: `hidden` | Ja — „Wieder einblenden" |
| **Auf Plattform löschen** | Comment ist weg (auch für den User) | Status: `deleted` + Original-Snapshot bleibt im Helpdesk gespeichert | Nein — destruktiv |
| **Als gelöst markieren (intern)** | Nichts | Status: `resolved` | Ja — wieder öffnen |

### 3.5 Customer-Sidebar (rechts, 320px, optional)

Wieder-Verwendung der bestehenden `InboxCustomerSidebar.jsx`-Sections, aber:

- `SectionSocialProfile` (statt `SectionKundendaten`):
  - Plattform-Logo + Username
  - Follower / Following / Verified-Tick
  - Account-Type (Personal / Business / Creator)
  - Erstkontakt-Datum
  - „Auf Plattform öffnen ↗"
- `SectionPostContext` (NEU):
  - Original-Post: Thumb, Caption, Stats, Posted-At, „Auf Plattform öffnen"
  - Andere Kommentare unter diesem Post (Quick-Jump)
- `SectionBestellungen` — bleibt, falls User mit einem Customer-Profil verknüpft ist (über E-Mail/Telefon-Match oder manuell)
- `SectionNotizen` — bleibt
- `SectionOtherConversations` — andere Tickets dieses Users (Cross-Channel)
- `SectionKnowledgeBase` — bleibt
- `SectionSchnellaktionen` — bleibt

### 3.6 Bulk-Moderation (Spam-Wellen)

Beim Multi-Select (Checkbox links auf jeder CommentCard, oder „Select all" oben):

```
┌─ Bulk-Action-Bar (erscheint wenn ≥1 selected) ──────────┐
│ 12 Kommentare ausgewählt                                  │
│                                                            │
│ [Auf Plattform ausblenden]  [Als Spam markieren]          │
│ [Als gelöst markieren]      [Tag hinzufügen ▾]            │
│ [Zuweisen ▾]                [Auswahl aufheben]            │
└────────────────────────────────────────────────────────────┘
```

Sticky am unteren Rand der Liste, kein Modal. Style: weißer Hintergrund, oben dünne Border-Linie, gleiche Button-Größen wie der Header-Toolbar.

---

## 4. Datenmodell

### 4.1 Comment-Entity

```js
{
  id: 'cmt-1',
  ticketNr: 401,                       // shared counter mit Inbox-Tickets
  type: 'comment',                     // 'comment' | 'mention' | 'review'

  // Channel-Granularität
  channel: 'instagram_comment',        // siehe Tabelle unten
  platform: 'instagram',               // schnell-Filter

  // Source: das Asset, unter dem der Comment lebt
  source: {
    postId: 'ig-12345',
    postType: 'feed',                  // 'feed' | 'reel' | 'story' | 'ad' | 'review'
    postUrl: 'https://instagram.com/p/ABC123/',
    postThumbnail: 'https://...',
    postCaption: 'Unsere neue Winterkollektion ist da! …',
    postAuthor: 'unsere_brand',
    postedAt: Date,
    stats: { likes: 234, comments: 12, shares: 5 },
  },

  // Wer hat kommentiert
  author: {
    platformUserId: 'ig-user-789',
    username: 'lisa_mueller',
    displayName: 'Lisa Müller',
    avatar: 'https://...',
    verified: false,
    followers: 234,
    profileUrl: 'https://instagram.com/lisa_mueller/',
    accountType: 'personal',           // 'personal' | 'business' | 'creator'
  },

  // Comment selber
  text: 'Wann kommt die Jacke wieder rein?',
  postedAt: Date,
  parentCommentId: null,               // bei Replies einsteigen
  reactions: { like: 12, love: 3 },
  replyCount: 2,

  // Eingebetteter Reply-Thread (max 1 Stufe — Plattform-Limit)
  replies: [
    { authorIsBrand: true,  username: 'unsere_brand',  text: '…', postedAt: Date, platformReplyId: '…' },
    { authorIsBrand: false, username: 'lisa_mueller',  text: 'Top, danke!', postedAt: Date, platformReplyId: '…' },
  ],

  // Workflow / Status
  status: 'new',                       // 'new' | 'in_progress' | 'replied' | 'hidden' | 'deleted' | 'spam' | 'resolved'
  hiddenOnPlatform: false,             // Sync-Flag
  deletedOnPlatform: false,
  assignedTo: null,
  tags: [],
  sentiment: 'neutral',                // 'positive' | 'neutral' | 'negative' | 'urgent'  ← KI-Klassifikation
  intent: 'question',                  // 'question' | 'complaint' | 'praise' | 'spam' | 'lead' | 'other'

  // Internal
  internalNotes: [],
  draftReply: '',
  unread: true,
  starred: false,
  snoozedUntil: null,

  // Verknüpfungen
  linkedCustomerId: null,              // wenn manuell oder via Match an einen Customer gehängt
}
```

### 4.2 Channel-Kataloge (für Filter, Rules, Stats)

**DM-Channels** (im Posteingang):

| `channel` | Plattform | Label |
|---|---|---|
| `email` | — | E-Mail |
| `livechat` | — | Live-Chat |
| `instagram_dm` | Instagram | Instagram DM |
| `facebook_message` | Facebook | Messenger |
| `whatsapp` | WhatsApp | WhatsApp |
| `tiktok_dm` | TikTok | TikTok DM |

**Comment-Channels** (im Kommentare-Tab):

| `channel` | Plattform | Label |
|---|---|---|
| `instagram_comment` | Instagram | IG-Post-Kommentar |
| `instagram_ad_comment` | Instagram | IG-Ad-Kommentar |
| `instagram_reel_comment` | Instagram | IG-Reel-Kommentar |
| `instagram_mention` | Instagram | IG-Story-Mention |
| `facebook_post_comment` | Facebook | FB-Post-Kommentar |
| `facebook_ad_comment` | Facebook | FB-Ad-Kommentar |
| `facebook_review` | Facebook | FB-Bewertung |
| `tiktok_comment` | TikTok | TikTok-Kommentar |
| `youtube_comment` | YouTube | YouTube-Kommentar |

→ Die granulare Trennung ist Voraussetzung dafür, dass Rules wie *"IG-Ad-Kommentare ohne Frage automatisch ausblenden"* überhaupt formulierbar sind. Ohne diese Granularität fallen wir auf das Niveau von eDesk zurück (alles ist „Instagram").

---

## 5. Datei-Plan (was wo entsteht / was angepasst wird)

### 5.1 Neuer Code (Kommentare-Tab)

```
src/pages/
└── Comments.jsx                         ← BESTAND: heute ComingSoonPanel
                                            UMBAU: rendert <CommentsShell/>

src/components/comments/                 ← NEU
├── commentsDemoData.js                  ← Demo-Comments (analog inboxDemoData.jsx)
├── CommentsShell.jsx                    ← 4-Pane Layout-Container, analog Posteingang.jsx
├── CommentsFilterPanel.jsx              ← Linke Sidebar (236px) — analog InboxFilterPanel
├── CommentsList.jsx                     ← Mittlere Liste (300px) — analog InboxConversationList
├── CommentCard.jsx                      ← analog TicketCard, mit Plattform-Avatar-Overlay
├── CommentDetail.jsx                    ← analog InboxConversationDetail
├── CommentDetailToolbar.jsx             ← Top-Bar mit Hide/Delete/Resolve/Move-to-DM
├── CommentSourcePostCard.jsx            ← Original-Post-Karte
├── CommentThread.jsx                    ← Comment + Replies (max 1 Stufe)
├── CommentReplyComposer.jsx             ← Reply-Box mit Tabs (Public/DM/Note) + Macros
├── CommentBulkActionsBar.jsx            ← Sticky-Bar unten bei Multi-Select
├── CommentEmptyState.jsx                ← analog ReturnsEmptyState
├── CommentsCustomerSidebar.jsx          ← Wrapper, der Posteingang-Sidebar-Sections wiederverwendet
├── PlatformIcon.jsx                     ← IG/FB/TT/YT/WA-Icons (16, 12, 24px-Varianten)
└── sidebar/
    ├── SectionSocialProfile.jsx         ← Plattform, Username, Followers, Verified
    ├── SectionPostContext.jsx           ← Original-Post + andere Kommentare unter diesem Post
    └── SectionCommentHistory.jsx        ← andere Kommentare dieses Users
```

### 5.2 Anpassungen am Posteingang (für DMs)

```
src/components/posteingang/
├── inboxDemoData.jsx          ← DM-Demo-Daten ergänzen (channel: 'instagram_dm' etc.)
├── InboxFilterPanel.jsx       ← Neue Section "DMs" zwischen "Live-Chats" und "KI-Autopilot"
│                                + DM-Sub-Items (Alle Offenen / Meine / Unassigned / Drafts / Snoozed / Resolved)
│                                + Optional kollabierbare Plattform-Sub-Filter
├── TicketCard.jsx             ← Plattform-Badge-Overlay am Avatar bei DM-Channels
├── ConversationReplyArea.jsx  ← Channel-Capability-Map (Char-Limit, Anhang-Limits pro Plattform)
└── sidebar/
    └── SectionSocialProfile.jsx  ← (geteilt mit Comments-Modul, evtl. nach src/components/social/ extrahieren)
```

### 5.3 Layout / Sidebar

```
src/components/layout/Sidebar.jsx
└── NavLink "Comments" → bekommt echten Badge-Count
                         (heute hardcoded badge={3} bei Posteingang — analog für Kommentare)

src/Layout.jsx
└── Page-Title-Mapping ergänzen: Comments → 'Kommentare'
└── Padding-Override: 'Comments' in dieselbe Liste wie 'Posteingang' aufnehmen
                      (p-0 + background: #FFFFFF)
```

### 5.4 Geteilte Utility-Komponenten (DRY)

`src/components/social/` (NEU, geteilt zwischen Posteingang-DMs und Kommentare-Tab):

```
src/components/social/
├── PlatformIcon.jsx            ← einziges Source-of-Truth für IG/FB/TT/YT/WA-SVGs
├── PlatformAvatarBadge.jsx     ← Avatar mit Plattform-Overlay
└── SocialChannelLabel.jsx      ← Label-Mapping (instagram_comment → "IG-Post-Kommentar")
```

→ Vermeidet, dass wir IG-Icons an drei Stellen pflegen.

---

## 6. Style-Anker (damit es konsistent zu Posteingang/Retouren ist)

Aus dem bestehenden Code extrahiert — **nicht erfinden**:

| Token | Wert | Quelle |
|---|---|---|
| **Background Pane** | `#FFFFFF` | Posteingang Hauptpane |
| **Background Liste** | `#F8FAFC` | InboxConversationList Body |
| **Background Sidebar** | `#FFFFFF` | InboxFilterPanel |
| **Background Customer-Sidebar** | `#F8FAFC` | InboxCustomerSidebar |
| **Border Standard** | `1px solid rgba(226,232,240,0.6)` | Posteingang Pane-Divider |
| **Border Card** | `1px solid rgba(226,232,240,0.8)` | Returns Toolbar Card |
| **Border Active** | `1px solid rgba(99,102,241,0.2)` | TicketCard selected |
| **Border-Radius Card** | `12` | Returns Toolbar/Table Card |
| **Border-Radius Button/Tab** | `8` (Buttons), `7` (Tabs) | Returns Tabs |
| **Border-Radius Sidebar-Item** | `6` | InboxFilterPanel FilterItem |
| **Spalten-Header-Höhe** | `52px` | InboxFilterPanel + InboxConversationList Header |
| **Aktiv-Farbe** | `#6366F1` (Akzent), `#F0F0FF` (BG) | Sidebar NavLink |
| **Aktiv-Tab-BG** | `#F1F5F9` (Returns), `#EEF2FF` (Posteingang Drop) | je nach Kontext |
| **Hover-BG (subtil)** | `#F8FAFC` oder `rgb(248,250,252)` | Posteingang FilterItem |
| **Section-Label** | `font-size: 11`, `font-weight: 600`, `text-transform: uppercase`, `letter-spacing: 0.05em`, `color: rgb(148,163,184)` | InboxFilterPanel SectionHeader |
| **Sidebar-Item Schrift** | `font-size: 13`, `font-weight: 400` (active: 500) | FilterItem |
| **Counts** | `font-size: 11`, `color: rgb(148,163,184)`, `font-variant-numeric: tabular-nums` | FilterItem |
| **Tag-Chip** | `font-size: 10.5`, `bg: #F1F5F9`, `color: #64748B`, `padding: 1px 6px`, `radius: 3` | TicketCard Tag-Preview |
| **Avatar (32 oder 28)** | runder, Pastels aus AVATAR_PALETTE in `TicketCard.jsx` | TicketCard |
| **Animation Hover** | `transition: background 100-120ms` | Sidebar / FilterItem |
| **Animation Card-Lift** | `box-shadow 150ms` (kein translateY bei Tabellen-Zeilen) | TicketCard / Returns-Tabelle |

**Status-Indikator:** kein Bunt — kleiner runder Punkt 6×6 in monochromer Skala oder der eine sparsame Lila-Akzent (`#6366F1`) für „aktiv".

**Icons:** `lucide-react`. Comments-spezifisch:
- `MessageSquare` (Tab-Icon, bereits in Sidebar.jsx)
- `Eye`, `EyeOff` (Hide/Unhide)
- `Trash2` (Delete)
- `Send` (Reply)
- `MessageCircle` + Pfeil (Move to DM)
- `Heart` (Reactions)
- Plattform-Icons als Custom-SVGs (lucide hat IG/FB/TT, aber unsere Marken-Versionen sind sauberer)

---

## 7. Animation (im Rahmen von CLAUDE.md)

Kein neuer Pattern — die zehn etablierten Patterns aus CLAUDE.md reichen vollständig:

| Pattern | Wo im Kommentare-Tab |
|---|---|
| **Card-Lift on Hover** | CommentCard (translateY -2px + stärkerer Shadow, 180ms) |
| **Content-Reveal in Card** | Quick-Actions (Hide/Reply/Snooze) erscheinen on hover, 150ms |
| **Click-Feedback Scale-Bounce** | Reply-Send-Button (scale 1.2 → 1, 400ms) + Toast |
| **Slide-in für Panels** | Customer-Sidebar Open/Close (translateX 12px → 0, 180ms) |
| **Modal-Rise** | Source-Post-Modal (Vollansicht), Bulk-Confirm-Dialog |
| **Overshoot-Bounce** | Tag-Add (sparsam) |
| **Icon-Scale auf Hover** | Action-Icons in Toolbar |
| **Toggle-Switch-Slide** | Auto-Hide-Toggle in Settings |
| **Drop-Zone-Animation** | Sidebar-Drop-Targets bei Drag-Comment |
| **Live-Pulse** | Neue Kommentare-Indikator (sanfter Box-Shadow-Glow auf Sidebar-Item) |

---

## 8. Settings-Hooks (später, nicht für MVP)

Damit das Modul nicht später durchgepatcht werden muss, hier die Settings-Slots, die wir vorsehen sollten — können leer bleiben, müssen aber konzeptuell stehen:

```
Einstellungen
└── Kommentare (NEU)
    ├── Verbundene Konten (IG/FB/TT/YT-OAuth)
    ├── Auto-Hide-Regeln
    │   └── Visual-Block-Builder analog Gorgias (WHEN/IF/THEN)
    ├── Auto-Antwort-Regeln
    ├── KI-Klassifikation (Sentiment + Intent)
    ├── Antwort-Vorlagen (geteilt mit Posteingang-Macros)
    └── Eskalations-Regeln (welche Kommentare → menschlicher Agent)
```

→ Bleibt für jetzt eine Coming-Soon-Stelle, aber im Settings-Tree platziert.

---

## 9. MVP-Scope (was im ersten Wurf gebaut wird)

Damit das Modul in einem überschaubaren Schritt fertig wird, schlage ich vor:

**Phase 1 — Kommentar-Hub Skeleton (1 Sprint)**
1. `Comments.jsx` umbauen: rendert `CommentsShell`
2. `commentsDemoData.js` mit 20–30 Demo-Comments quer über alle Plattform/Channel-Typen
3. `CommentsShell` + `CommentsFilterPanel` + `CommentsList` + `CommentCard` mit Static-Style aus Posteingang
4. Click auf Card → einfache Detail-View (Source-Post-Card + Comment-Text + Composer-Stub)
5. Plattform-Filter funktional (gefiltert auf clientseitig)

**Phase 2 — Comment-Detail vollständig (1 Sprint)**
6. `CommentDetail` mit Thread + Reply-Composer (Tabs Public/DM/Note)
7. `CommentDetailToolbar` mit Hide/Delete/Resolve/Move-to-DM (Mock-Actions, Toast)
8. `CommentsCustomerSidebar` mit `SectionSocialProfile` + `SectionPostContext`
9. Bulk-Action-Bar + Multi-Select

**Phase 3 — DMs in Posteingang einbauen (parallel möglich)**
10. `inboxDemoData.jsx` um DM-Channels erweitern
11. `InboxFilterPanel` Section "DMs" hinzufügen
12. `TicketCard` Plattform-Badge-Overlay
13. `SectionSocialProfile` ins Posteingang-Sidebar-Stack einhängen (wenn `channel.startsWith('instagram_')` o.ä.)

**Phase 4 — Echtes Backend (separat)**
14. Base44-Entities `Comment`, `SocialChannel`, `SocialProfile`
15. Webhook-Receiver für IG/FB/TT
16. Sync-Actions (Hide/Delete) gegen die Plattform-APIs

---

## 10. Offene Entscheidungen für dich

Bevor ich loslege, brauche ich Antworten auf:

1. **Ticket-Counter geteilt oder getrennt?** Sollen Kommentare die gleiche `#401`-Nummerierung wie Inbox-Tickets nutzen oder eigene (z.B. `C-401`)? — *Empfehlung: geteilt, weil ein Kommentar zu einem Ticket eskalieren kann (Move-to-DM → wird Posteingang-Ticket, Counter sollte sich nicht verändern).*
2. **Welche Plattformen haben Top-Priorität für den MVP?** Vorschlag: Instagram + Facebook (covered 90% deutscher E-Com-Bedarf). TikTok + YouTube als Phase 2.
3. **Story-Mentions getrennt von Comments oder im selben Bucket?** — *Empfehlung: getrennt im Sidebar-Tree, aber im gleichen Detail-View (sind ja auch öffentliche Erwähnungen).*
4. **Reviews (FB-Reviews, Google Reviews) ins Comments-Modul oder eigener Tab?** — *Empfehlung: ins Comments-Modul, weil sie strukturell identisch sind (öffentliche Antwort auf eigenes Asset).*
5. **„Move to DM"-Action: erlaubt von allen Plattformen?** — Plattform-API-Realität: IG-Comment → IG-DM ja (Meta-API). FB-Page-Comment → Messenger ja. TikTok-Comment → TikTok-DM nicht zuverlässig (API-Limit). Action je Plattform conditional rendern.

---

## 11. Anker-Screenshots (für visuelle Konsistenz beim Bauen)

Beim Implementieren immer offen halten:
- `src/pages/Posteingang.jsx` — Shell-Aufbau, Spalten-Resize, localStorage-Pattern
- `src/components/posteingang/InboxFilterPanel.jsx` — exakter Sidebar-Stil
- `src/components/posteingang/TicketCard.jsx` — exakter Card-Stil
- `src/components/posteingang/InboxConversationDetail.jsx` — Subject + Tag-Bar Pattern
- `src/components/posteingang/InboxCustomerSidebar.jsx` — Sidebar-Sections + Scrollbar-Style
- `src/pages/Returns.jsx` — Toolbar-Card-Pattern (für ggf. eine Top-Toolbar im Comments-Tab)
- `src/components/returns/ReturnsHubSidebar.jsx` — kann übersprungen werden, wir nutzen Inbox-Sidebar-Stil
