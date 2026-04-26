// Demo-Comments für den Comments-Tab.
// Channel-Werte sind bewusst granular (instagram_comment ≠ instagram_ad_comment ≠
// instagram_mention ≠ instagram_reel_comment), damit Filter und spätere Rules
// präzise greifen können — siehe docs/references/kommentare-und-dms-konzept.md.

const min = 60 * 1000;
const hour = 60 * min;
const day = 24 * hour;

const ago = (ms) => new Date(Date.now() - ms);

// Mock-Brand für alle Posts
const BRAND = 'heimwert.shop';
const BRAND_AVATAR = 'https://picsum.photos/seed/brand/120';

// Source-Post-Vorlagen — werden von mehreren Comments referenziert,
// damit sich „andere Kommentare unter diesem Post" sinnvoll testen lässt.
const POSTS = {
  winterColl: {
    postId: 'ig-post-101',
    postType: 'feed',
    postUrl: 'https://instagram.com/p/winter01/',
    postThumbnail: 'https://picsum.photos/seed/winter/240',
    postCaption: 'Unsere neue Winterkollektion ist da! 🧥 Was ist euer Favorit?',
    postAuthor: BRAND,
    postedAt: ago(2 * day),
    stats: { likes: 1284, comments: 47, shares: 23 },
  },
  reelDIY: {
    postId: 'ig-reel-205',
    postType: 'reel',
    postUrl: 'https://instagram.com/reel/diy01/',
    postThumbnail: 'https://picsum.photos/seed/reel/240',
    postCaption: 'DIY: Regal in 3 Minuten aufbauen 🔨',
    postAuthor: BRAND,
    postedAt: ago(5 * day),
    stats: { likes: 8421, comments: 312, shares: 1102 },
  },
  saleAd: {
    postId: 'ig-ad-330',
    postType: 'ad',
    postUrl: 'https://instagram.com/p/sale01/',
    postThumbnail: 'https://picsum.photos/seed/sale/240',
    postCaption: '20% Rabatt auf alle Werkzeuge — nur dieses Wochenende.',
    postAuthor: BRAND,
    postedAt: ago(1 * day),
    stats: { likes: 542, comments: 89, shares: 12 },
  },
  fbProductLaunch: {
    postId: 'fb-post-440',
    postType: 'feed',
    postUrl: 'https://facebook.com/heimwert/posts/440',
    postThumbnail: 'https://picsum.photos/seed/fbproduct/240',
    postCaption: 'Neu im Sortiment: Akku-Bohrschrauber Pro 18V',
    postAuthor: BRAND,
    postedAt: ago(3 * day),
    stats: { likes: 234, comments: 18, shares: 7 },
  },
  fbAdSale: {
    postId: 'fb-ad-441',
    postType: 'ad',
    postUrl: 'https://facebook.com/ads/441',
    postThumbnail: 'https://picsum.photos/seed/fbad/240',
    postCaption: 'Frühlings-Sale: bis zu 30% auf Gartenwerkzeug.',
    postAuthor: BRAND,
    postedAt: ago(12 * hour),
    stats: { likes: 678, comments: 134, shares: 45 },
  },
  tiktokTip: {
    postId: 'tt-vid-560',
    postType: 'feed',
    postUrl: 'https://tiktok.com/@heimwert/video/560',
    postThumbnail: 'https://picsum.photos/seed/tiktok/240',
    postCaption: 'Schraube abgenutzt? So bekommst du sie trotzdem raus 💪',
    postAuthor: BRAND,
    postedAt: ago(4 * day),
    stats: { likes: 24530, comments: 892, shares: 4321 },
  },
  ytTutorial: {
    postId: 'yt-vid-720',
    postType: 'feed',
    postUrl: 'https://youtube.com/watch?v=tutorial720',
    postThumbnail: 'https://picsum.photos/seed/youtube/240',
    postCaption: 'Wandregal selber bauen — komplettes Tutorial',
    postAuthor: BRAND,
    postedAt: ago(7 * day),
    stats: { likes: 3421, comments: 156, shares: 234 },
  },
  fbReview: {
    postId: 'fb-page-review',
    postType: 'review',
    postUrl: 'https://facebook.com/heimwert/reviews/',
    postThumbnail: 'https://picsum.photos/seed/fbreview/240',
    postCaption: 'Bewertungen unserer Facebook-Seite',
    postAuthor: BRAND,
    postedAt: ago(0),
    stats: { likes: 0, comments: 0, shares: 0 },
  },
};

function author({ id, username, displayName, seed, verified = false, followers = 100, type = 'personal' }) {
  return {
    platformUserId: id,
    username,
    displayName,
    avatar: `https://picsum.photos/seed/${seed}/120`,
    verified,
    followers,
    profileUrl: `https://example.com/${username}`,
    accountType: type,
  };
}

export const DEMO_COMMENTS = [
  // ── Instagram Post-Kommentare ─────────────────────────────────────────────
  {
    id: 'cmt-1', ticketNr: 401, type: 'comment',
    channel: 'instagram_comment', platform: 'instagram',
    source: POSTS.winterColl,
    author: author({ id: 'ig1', username: 'lisa_mueller', displayName: 'Lisa Müller', seed: 'lisa', followers: 234 }),
    text: 'Wann kommt die graue Jacke wieder rein? 🥺',
    postedAt: ago(2 * min),
    parentCommentId: null,
    reactions: { like: 12, love: 3 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['bestand-anfrage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-2', ticketNr: 402, type: 'comment',
    channel: 'instagram_comment', platform: 'instagram',
    source: POSTS.winterColl,
    author: author({ id: 'ig2', username: 'tom_hansen_diy', displayName: 'Tom Hansen', seed: 'tom', verified: true, followers: 12400, type: 'creator' }),
    text: 'Mega Kollektion! Habe schon den Parka bestellt 🔥',
    postedAt: ago(45 * min),
    parentCommentId: null,
    reactions: { like: 47, love: 12 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Danke Tom! Viel Freude damit 💙', postedAt: ago(30 * min), platformReplyId: 'r-1' },
    ],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'sarah', tags: ['positiv', 'creator'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: false, starred: true, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-3', ticketNr: 403, type: 'comment',
    channel: 'instagram_comment', platform: 'instagram',
    source: POSTS.winterColl,
    author: author({ id: 'ig3', username: 'sneakerguy42', displayName: 'Marc B.', seed: 'marc', followers: 89 }),
    text: 'check meine seite für günstige sneaker 🔥🔥🔥 link in bio',
    postedAt: ago(20 * min),
    parentCommentId: null,
    reactions: { like: 0 }, replyCount: 0, replies: [],
    status: 'hidden', hiddenOnPlatform: true, deletedOnPlatform: false,
    assignedTo: null, tags: [],
    sentiment: 'neutral', intent: 'spam',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
    automation: {
      ruleId: 'r-h-3',
      ruleName: 'Konkurrenz-Promo (Crypto/Sneaker-Drops)',
      ruleType: 'hide',
      appliedAt: ago(18 * min),
    },
  },
  {
    id: 'cmt-4', ticketNr: 404, type: 'comment',
    channel: 'instagram_comment', platform: 'instagram',
    source: POSTS.winterColl,
    author: author({ id: 'ig4', username: 'anna.schmidt', displayName: 'Anna Schmidt', seed: 'anna', followers: 567 }),
    text: 'Habt ihr die Jacke auch in XS? Die Größentabelle ist nicht eindeutig 😕',
    postedAt: ago(3 * hour),
    parentCommentId: null,
    reactions: { like: 4 }, replyCount: 0, replies: [],
    status: 'in_progress', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'me', tags: ['groessen-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [
      { author: 'me', text: 'Habe Stylistin um Empfehlung gebeten', at: ago(2 * hour) },
    ],
    draftReply: 'Hallo Anna, danke für deine Frage! Die Jacke fällt …', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Instagram Reel-Kommentare ─────────────────────────────────────────────
  {
    id: 'cmt-5', ticketNr: 405, type: 'comment',
    channel: 'instagram_reel_comment', platform: 'instagram',
    source: POSTS.reelDIY,
    author: author({ id: 'ig5', username: 'handwerk_meister', displayName: 'Klaus W.', seed: 'klaus', followers: 3400 }),
    text: 'Welcher Akkuschrauber ist das im Video?',
    postedAt: ago(1 * hour),
    parentCommentId: null,
    reactions: { like: 89 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['produkt-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-6', ticketNr: 406, type: 'comment',
    channel: 'instagram_reel_comment', platform: 'instagram',
    source: POSTS.reelDIY,
    author: author({ id: 'ig6', username: 'mom_of_three', displayName: 'Sandra K.', seed: 'sandra', followers: 1200 }),
    text: '👏👏👏 endlich mal verständlich erklärt',
    postedAt: ago(2 * hour),
    parentCommentId: null,
    reactions: { like: 156, love: 23 }, replyCount: 0, replies: [],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['positiv'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Instagram Ad-Kommentare ───────────────────────────────────────────────
  {
    id: 'cmt-7', ticketNr: 407, type: 'comment',
    channel: 'instagram_ad_comment', platform: 'instagram',
    source: POSTS.saleAd,
    author: author({ id: 'ig7', username: 'sven.fischer', displayName: 'Sven Fischer', seed: 'sven', followers: 145 }),
    text: 'Ist der Code WERKZEUG20 noch gültig? Klappt nicht im Checkout',
    postedAt: ago(15 * min),
    parentCommentId: null,
    reactions: { like: 2 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['rabattcode', 'urgent'],
    sentiment: 'urgent', intent: 'complaint',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-8', ticketNr: 408, type: 'comment',
    channel: 'instagram_ad_comment', platform: 'instagram',
    source: POSTS.saleAd,
    author: author({ id: 'ig8', username: 'spam_account_99', displayName: 'X', seed: 'spam1', followers: 3 }),
    text: 'Free crypto airdrop 🎁🎁 click my profile',
    postedAt: ago(8 * min),
    parentCommentId: null,
    reactions: { like: 0 }, replyCount: 0, replies: [],
    status: 'hidden', hiddenOnPlatform: true, deletedOnPlatform: false,
    assignedTo: null, tags: [],
    sentiment: 'neutral', intent: 'spam',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
    automation: {
      ruleId: 'r-h-1',
      ruleName: 'Spam auf Ad-Kommentaren ausblenden',
      ruleType: 'hide',
      appliedAt: ago(7 * min),
    },
  },
  {
    id: 'cmt-9', ticketNr: 409, type: 'comment',
    channel: 'instagram_ad_comment', platform: 'instagram',
    source: POSTS.saleAd,
    author: author({ id: 'ig9', username: 'angry_customer', displayName: 'A. Berger', seed: 'angry', followers: 78 }),
    text: 'Eure Lieferung ist schon seit 2 Wochen unterwegs. Nie wieder bestelle ich hier!',
    postedAt: ago(40 * min),
    parentCommentId: null,
    reactions: { like: 5 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['beschwerde', 'urgent'],
    sentiment: 'negative', intent: 'complaint',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Instagram Story-Mentions ──────────────────────────────────────────────
  {
    id: 'cmt-10', ticketNr: 410, type: 'mention',
    channel: 'instagram_mention', platform: 'instagram',
    source: {
      postId: 'ig-story-901', postType: 'story',
      postUrl: 'https://instagram.com/stories/julia_wohnt/',
      postThumbnail: 'https://picsum.photos/seed/story1/240',
      postCaption: 'Story-Mention von @julia_wohnt',
      postAuthor: 'julia_wohnt',
      postedAt: ago(30 * min),
      stats: { likes: 0, comments: 0, shares: 0 },
    },
    author: author({ id: 'ig10', username: 'julia_wohnt', displayName: 'Julia W.', seed: 'julia', followers: 5400, type: 'creator' }),
    text: 'Mein neues Lieblings-Tool von @heimwert.shop 🛠️',
    postedAt: ago(30 * min),
    parentCommentId: null,
    reactions: { like: 0 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['ugc', 'creator'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-11', ticketNr: 411, type: 'mention',
    channel: 'instagram_mention', platform: 'instagram',
    source: {
      postId: 'ig-story-902', postType: 'story',
      postUrl: 'https://instagram.com/stories/diy_papa/',
      postThumbnail: 'https://picsum.photos/seed/story2/240',
      postCaption: 'Story-Mention von @diy_papa',
      postAuthor: 'diy_papa',
      postedAt: ago(4 * hour),
      stats: { likes: 0, comments: 0, shares: 0 },
    },
    author: author({ id: 'ig11', username: 'diy_papa', displayName: 'Markus L.', seed: 'markus', followers: 890 }),
    text: 'Heute ein Wochenend-Projekt mit Tools von @heimwert.shop angegangen 💪',
    postedAt: ago(4 * hour),
    parentCommentId: null,
    reactions: { like: 0 }, replyCount: 0, replies: [],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'sarah', tags: ['ugc'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Facebook Post-Kommentare ──────────────────────────────────────────────
  {
    id: 'cmt-12', ticketNr: 412, type: 'comment',
    channel: 'facebook_post_comment', platform: 'facebook',
    source: POSTS.fbProductLaunch,
    author: author({ id: 'fb1', username: 'peter.mueller.94', displayName: 'Peter Müller', seed: 'peter', followers: 0 }),
    text: 'Hat der einen 2-Akku-Wechsel inkludiert oder nur einen?',
    postedAt: ago(1 * hour),
    parentCommentId: null,
    reactions: { like: 8 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Hallo Peter, im Set sind 2 Akkus + Ladegerät enthalten 👍', postedAt: ago(45 * min), platformReplyId: 'r-2' },
    ],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'sarah', tags: ['produkt-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-13', ticketNr: 413, type: 'comment',
    channel: 'facebook_post_comment', platform: 'facebook',
    source: POSTS.fbProductLaunch,
    author: author({ id: 'fb2', username: 'birgit.k', displayName: 'Birgit K.', seed: 'birgit', followers: 0 }),
    text: 'Kann mir jemand sagen ob der auch für Metall geeignet ist?',
    postedAt: ago(2 * hour),
    parentCommentId: null,
    reactions: { like: 3 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Hi Birgit 👋 Ja — der Akku-Bohrschrauber Pro 18V schafft Metall bis 13mm. Details findest du in der Produktbeschreibung!', postedAt: ago(2 * hour - 5 * min), platformReplyId: 'r-auto-1' },
    ],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['produkt-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
    automation: {
      ruleId: 'r-r-1',
      ruleName: 'Versand-Frage → Standard-Antwort',
      ruleType: 'reply',
      appliedAt: ago(2 * hour - 5 * min),
    },
  },

  // ── Facebook Ad-Kommentare ────────────────────────────────────────────────
  {
    id: 'cmt-14', ticketNr: 414, type: 'comment',
    channel: 'facebook_ad_comment', platform: 'facebook',
    source: POSTS.fbAdSale,
    author: author({ id: 'fb3', username: 'klaus.dieter.schulz', displayName: 'Klaus-Dieter S.', seed: 'kdsc', followers: 0 }),
    text: 'Bei mir kommt nichts an wenn ich auf den Link klicke. Ist das Angebot schon vorbei?',
    postedAt: ago(35 * min),
    parentCommentId: null,
    reactions: { like: 12 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['technisch', 'urgent'],
    sentiment: 'urgent', intent: 'complaint',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-15', ticketNr: 415, type: 'comment',
    channel: 'facebook_ad_comment', platform: 'facebook',
    source: POSTS.fbAdSale,
    author: author({ id: 'fb4', username: 'monika.r', displayName: 'Monika R.', seed: 'monika', followers: 0 }),
    text: 'Liefert ihr eigentlich auch nach Österreich?',
    postedAt: ago(1.5 * hour),
    parentCommentId: null,
    reactions: { like: 4 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['versand-anfrage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-16', ticketNr: 416, type: 'comment',
    channel: 'facebook_ad_comment', platform: 'facebook',
    source: POSTS.fbAdSale,
    author: author({ id: 'fb5', username: 'troll_account', displayName: 'Hans M.', seed: 'troll', followers: 0 }),
    text: 'Eure Werbung nervt total, kann man die nicht ausschalten?? 😡',
    postedAt: ago(50 * min),
    parentCommentId: null,
    reactions: { like: 1 }, replyCount: 0, replies: [],
    status: 'hidden', hiddenOnPlatform: true, deletedOnPlatform: false,
    assignedTo: null, tags: ['troll'],
    sentiment: 'negative', intent: 'complaint',
    internalNotes: [
      { author: 'sarah', text: 'Auf Plattform ausgeblendet — Off-Topic', at: ago(45 * min) },
    ],
    draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Facebook Reviews ──────────────────────────────────────────────────────
  {
    id: 'cmt-17', ticketNr: 417, type: 'review',
    channel: 'facebook_review', platform: 'facebook',
    source: POSTS.fbReview,
    author: author({ id: 'fb6', username: 'silke.bauer.7', displayName: 'Silke Bauer', seed: 'silke', followers: 0 }),
    text: '⭐⭐⭐⭐⭐ Super Beratung im Chat, schnelle Lieferung. Gerne wieder!',
    postedAt: ago(6 * hour),
    parentCommentId: null,
    reactions: { like: 15 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['review-5stern'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-18', ticketNr: 418, type: 'review',
    channel: 'facebook_review', platform: 'facebook',
    source: POSTS.fbReview,
    author: author({ id: 'fb7', username: 'rainer.s', displayName: 'Rainer S.', seed: 'rainer', followers: 0 }),
    text: '⭐⭐ Bestellung kam beschädigt an, Ersatz wurde aber direkt rausgeschickt. Service top, Logistik naja.',
    postedAt: ago(1 * day),
    parentCommentId: null,
    reactions: { like: 3 }, replyCount: 0, replies: [],
    status: 'in_progress', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'me', tags: ['review-2stern'],
    sentiment: 'negative', intent: 'complaint',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── TikTok Comments ───────────────────────────────────────────────────────
  {
    id: 'cmt-19', ticketNr: 419, type: 'comment',
    channel: 'tiktok_comment', platform: 'tiktok',
    source: POSTS.tiktokTip,
    author: author({ id: 'tt1', username: 'fixit_felix', displayName: 'Felix', seed: 'felix', verified: true, followers: 89000, type: 'creator' }),
    text: 'Genialer Tipp 🤯 Habe ich noch nie gesehen!',
    postedAt: ago(3 * hour),
    parentCommentId: null,
    reactions: { like: 4521 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Danke Felix! 🙌', postedAt: ago(2 * hour), platformReplyId: 'r-3' },
    ],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'sarah', tags: ['positiv', 'creator'],
    sentiment: 'positive', intent: 'praise',
    internalNotes: [], draftReply: '', unread: false, starred: true, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-20', ticketNr: 420, type: 'comment',
    channel: 'tiktok_comment', platform: 'tiktok',
    source: POSTS.tiktokTip,
    author: author({ id: 'tt2', username: 'lukas_2010', displayName: 'Lukas', seed: 'lukas', followers: 12 }),
    text: 'wo gibts diese zange??',
    postedAt: ago(45 * min),
    parentCommentId: null,
    reactions: { like: 234 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['produkt-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-21', ticketNr: 421, type: 'comment',
    channel: 'tiktok_comment', platform: 'tiktok',
    source: POSTS.tiktokTip,
    author: author({ id: 'tt3', username: 'jana.k.diy', displayName: 'Jana', seed: 'jana', followers: 567 }),
    text: 'Funktioniert das auch bei rostigen Schrauben?',
    postedAt: ago(1.5 * hour),
    parentCommentId: null,
    reactions: { like: 89 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['produkt-frage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── YouTube Comments ──────────────────────────────────────────────────────
  {
    id: 'cmt-22', ticketNr: 422, type: 'comment',
    channel: 'youtube_comment', platform: 'youtube',
    source: POSTS.ytTutorial,
    author: author({ id: 'yt1', username: 'Heimwerker_Karl', displayName: 'Karl', seed: 'karl', followers: 234 }),
    text: 'Top Tutorial, hat alles geklappt! Welches Holz nimmt ihr genau?',
    postedAt: ago(2 * day),
    parentCommentId: null,
    reactions: { like: 67 }, replyCount: 0, replies: [],
    status: 'new', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['produkt-frage'],
    sentiment: 'positive', intent: 'question',
    internalNotes: [], draftReply: '', unread: true, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
  {
    id: 'cmt-23', ticketNr: 423, type: 'comment',
    channel: 'youtube_comment', platform: 'youtube',
    source: POSTS.ytTutorial,
    author: author({ id: 'yt2', username: 'BernhardSchmitz_71', displayName: 'Bernhard S.', seed: 'bernhard', followers: 0 }),
    text: 'Die Anleitung im Schritt 4 ist nicht klar — wie genau befestigt ihr da die Wandhalterung?',
    postedAt: ago(3 * day),
    parentCommentId: null,
    reactions: { like: 23 }, replyCount: 0, replies: [],
    status: 'in_progress', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'me', tags: ['anleitung'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [
      { author: 'me', text: 'Folge-Video geplant, mache Skizze', at: ago(2 * day) },
    ],
    draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },

  // ── Snoozed example ───────────────────────────────────────────────────────
  {
    id: 'cmt-24', ticketNr: 424, type: 'comment',
    channel: 'instagram_comment', platform: 'instagram',
    source: POSTS.winterColl,
    author: author({ id: 'ig12', username: 'creative_design_fr', displayName: 'Camille', seed: 'camille', followers: 4500 }),
    text: 'Bonjour, livrez-vous en France?',
    postedAt: ago(8 * hour),
    parentCommentId: null,
    reactions: { like: 7 }, replyCount: 0, replies: [],
    status: 'in_progress', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'me', tags: ['versand-anfrage', 'fr'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: false, starred: false,
    snoozedUntil: Date.now() + 6 * hour,
    linkedCustomerId: null,
  },

  // ── Automatisiert (Auto-Reply auf IG-Lieferfrage) ────────────────────────
  {
    id: 'cmt-26', ticketNr: 426, type: 'comment',
    channel: 'instagram_ad_comment', platform: 'instagram',
    source: POSTS.saleAd,
    author: author({ id: 'ig13', username: 'marie_shop', displayName: 'Marie', seed: 'marie', followers: 312 }),
    text: 'Wie lange dauert die Lieferung nach Hamburg?',
    postedAt: ago(2 * hour),
    parentCommentId: null,
    reactions: { like: 5 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Hi marie_shop — die Lieferung dauert in der Regel 2–4 Werktage in DE 📦 Wenn du eine Bestellnummer hast, schreib sie uns gern per DM!', postedAt: ago(2 * hour - 5 * min), platformReplyId: 'r-auto-2' },
    ],
    status: 'replied', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: null, tags: ['versand-anfrage'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
    automation: {
      ruleId: 'r-r-1',
      ruleName: 'Versand-Frage → Standard-Antwort',
      ruleType: 'reply',
      appliedAt: ago(2 * hour - 5 * min),
    },
  },

  // ── Resolved example ──────────────────────────────────────────────────────
  {
    id: 'cmt-25', ticketNr: 425, type: 'comment',
    channel: 'facebook_post_comment', platform: 'facebook',
    source: POSTS.fbProductLaunch,
    author: author({ id: 'fb8', username: 'norbert.wagner', displayName: 'Norbert W.', seed: 'norbert', followers: 0 }),
    text: 'Habt ihr Garantieverlängerung im Angebot?',
    postedAt: ago(2 * day),
    parentCommentId: null,
    reactions: { like: 2 }, replyCount: 1,
    replies: [
      { authorIsBrand: true, username: BRAND, text: 'Hallo Norbert, ja — 3 Jahre für +19€. Mehr Infos per DM!', postedAt: ago(2 * day - 1 * hour), platformReplyId: 'r-4' },
    ],
    status: 'resolved', hiddenOnPlatform: false, deletedOnPlatform: false,
    assignedTo: 'sarah', tags: ['garantie'],
    sentiment: 'neutral', intent: 'question',
    internalNotes: [], draftReply: '', unread: false, starred: false, snoozedUntil: null,
    linkedCustomerId: null,
  },
];

// ── Channel-Katalog (Source-of-Truth für Filter & Labels) ──────────────────

export const COMMENT_CHANNELS = [
  { id: 'instagram_comment',      platform: 'instagram', label: 'Post-Kommentare' },
  { id: 'instagram_ad_comment',   platform: 'instagram', label: 'Ad-Kommentare' },
  { id: 'instagram_reel_comment', platform: 'instagram', label: 'Reel-Kommentare' },
  { id: 'instagram_mention',      platform: 'instagram', label: 'Story-Mentions' },
  { id: 'facebook_post_comment',  platform: 'facebook',  label: 'Post-Kommentare' },
  { id: 'facebook_ad_comment',    platform: 'facebook',  label: 'Ad-Kommentare' },
  { id: 'facebook_review',        platform: 'facebook',  label: 'Bewertungen' },
  { id: 'tiktok_comment',         platform: 'tiktok',    label: 'Kommentare' },
  { id: 'youtube_comment',        platform: 'youtube',   label: 'Kommentare' },
];

export const PLATFORMS = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook',  label: 'Facebook' },
  { id: 'tiktok',    label: 'TikTok' },
  { id: 'youtube',   label: 'YouTube' },
];

// ── Format-Helpers ──────────────────────────────────────────────────────────

export function formatTimestamp(ts) {
  if (!ts) return '';
  const date = new Date(ts);
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'gerade';
  if (m < 60) return `${m} Min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} Std`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} T`;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.`;
}

export function formatNumber(n) {
  if (n == null) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'k';
  return String(n);
}
