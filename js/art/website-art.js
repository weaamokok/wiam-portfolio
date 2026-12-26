// Drawings for the website cards, in a 400 by 340 frame.

import { CREAM, GOLD, INK, PINK, SKIN, TEAL } from './palette.js';

export const websiteArt = {
  aiora: `
    <rect width="400" height="340" fill="${CREAM}"/>
    <g filter="url(#rough)">
    <rect x="40" y="50" width="320" height="230" rx="14" fill="${INK}"/>
    <rect x="52" y="80" width="296" height="188" rx="6" fill="${TEAL}"/>
    </g>
    <circle cx="62" cy="65" r="5" fill="${PINK}"/>
    <circle cx="78" cy="65" r="5" fill="${GOLD}"/>
    <circle cx="94" cy="65" r="5" fill="${CREAM}"/>
    <text x="76" y="150" font-family="Rubik,sans-serif" font-weight="800" font-size="40" fill="${CREAM}">aiora</text>
    <rect x="76" y="168" width="150" height="10" rx="5" fill="${INK}"/>
    <rect x="76" y="186" width="110" height="10" rx="5" fill="${CREAM}"/>
    <rect x="76" y="214" width="90" height="30" rx="15" fill="${PINK}"/>
    <g filter="url(#rough)">
    <g transform="rotate(8 300 210)">
    <rect x="254" y="128" width="92" height="166" rx="16" fill="${INK}"/>
    <rect x="262" y="140" width="76" height="142" rx="8" fill="${CREAM}"/>
    <circle cx="300" cy="190" r="22" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
    <circle cx="290" cy="196" r="5" fill="${PINK}"/>
    <circle cx="310" cy="196" r="5" fill="${PINK}"/>
    <rect x="276" y="230" width="48" height="8" rx="4" fill="${INK}"/>
    <rect x="284" y="246" width="32" height="8" rx="4" fill="${PINK}"/>
    </g>
    </g>
  `,
};
