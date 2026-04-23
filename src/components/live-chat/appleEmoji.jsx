import React from 'react';
import { init } from 'emoji-mart';
import appleData from '@emoji-mart/data/sets/15/apple.json';

// Emoji-Mart einmalig mit Apple-Daten initialisieren. Danach ist das
// <em-emoji>-Web-Component global verfügbar und rendert Apple-Sprites.
let initialized = false;
function ensureInit() {
  if (initialized) return;
  init({ data: appleData, set: 'apple' });
  initialized = true;
}
ensureInit();

// Erkennt Emoji-Sequenzen inkl. ZWJ-Kombos, Variation-Selector und Skin-Tone.
// Source: adapted from the Unicode Emoji TR51 recommendation.
const EMOJI_REGEX = /(?:\p{Extended_Pictographic}(?:\u200D\p{Extended_Pictographic})*(?:\uFE0F|\uFE0E)?(?:[\u{1F3FB}-\u{1F3FF}])?)+/gu;

export function splitIntoRuns(str) {
  if (!str) return [];
  const runs = [];
  let lastIdx = 0;
  for (const match of str.matchAll(EMOJI_REGEX)) {
    if (match.index > lastIdx) runs.push({ type: 'text', value: str.slice(lastIdx, match.index) });
    runs.push({ type: 'emoji', value: match[0] });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < str.length) runs.push({ type: 'text', value: str.slice(lastIdx) });
  return runs;
}

/**
 * Rendert einen Text und ersetzt Unicode-Emojis durch Apple-Sprite-Bilder,
 * damit die Darstellung plattformunabhängig wie auf iOS/macOS aussieht.
 */
export function AppleText({ children, size = '1.15em' }) {
  if (typeof children !== 'string') return children;
  const runs = splitIntoRuns(children);
  if (runs.length === 1 && runs[0].type === 'text') return children;
  return (
    <>
      {runs.map((r, i) =>
        r.type === 'emoji'
          ? (
            <em-emoji
              key={i}
              native={r.value}
              set="apple"
              size={size}
              style={{ verticalAlign: '-0.15em' }}
            />
          )
          : <React.Fragment key={i}>{r.value}</React.Fragment>
      )}
    </>
  );
}
