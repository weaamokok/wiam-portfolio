// Icons for the Presto cards, drawn around 0, 0.

import { INK, PINK } from './palette.js';

export const appIcons = {
  phone: `
    <rect x="-11" y="-17" width="22" height="34" rx="4" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-4 11h8" stroke="${INK}" stroke-width="3"/>
  `,
  store: `
    <path d="M-16 -6h32v20h-32z" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-18 -6l4 -10h28l4 10z" fill="${PINK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-4 14v-9h8v9" fill="none" stroke="${INK}" stroke-width="3"/>
  `,
  printer: `
    <rect x="-17" y="-6" width="34" height="16" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-10 -6v-10h20v10M-10 10v8h20v-8" fill="none" stroke="${INK}" stroke-width="3"/>
  `,
  scooter: `
    <circle cx="-11" cy="10" r="6" fill="none" stroke="${INK}" stroke-width="3"/>
    <circle cx="12" cy="10" r="6" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-11 10h14l6 -20h6M-4 2h-12v-10h10z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  `,
  ledger: `
    <rect x="-14" y="-17" width="28" height="34" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-8 -8h16M-8 0h16M-8 8h10" stroke="${INK}" stroke-width="2.5"/>
  `,
  chart: `
    <path d="M-17 -16v32h34" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-9 11v-8M0 11v-15M9 11v-23" stroke="${PINK}" stroke-width="5"/>
  `,
  screen: `
    <rect x="-19" y="-15" width="38" height="26" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M-12 4l7 -7 6 5 9 -9M-7 18h14" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  `,
};
