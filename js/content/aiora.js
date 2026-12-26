// The words in the Aiora scene and its small game.

import { CREAM, GOLD, KRAFT } from '../art/palette.js';

export const captions = [
  { at: 0, text: 'This one is mine.' },
  { at: 0.1, text: 'Aiora is a calm space for a busy mind.' },
  { at: 0.17, text: 'Your head is full. Dump it all out.' },
  { at: 0.44, text: 'Write down whatever is in there.' },
  { at: 0.62, text: 'Keep it, or let it go.' },
  { at: 0.8, text: 'Then start a focus timer. It stays on your lock screen.' },
];

/**
 * The thoughts that fall into the phone. x, y and tilt say where one floats in
 * from (% of the screen from the phone); keep decides which way it is sorted;
 * row is the colour of its line in the phone's list.
 */
export const thoughts = [
  { text: 'Answer the email from Tuesday', x: -34, y: -8, tilt: -8, keep: true, row: CREAM },
  { text: 'Try that new Flutter animation', x: 30, y: -14, tilt: 6, keep: true, row: CREAM },
  { text: 'Buy oat milk', x: -38, y: 16, tilt: 5, keep: false, row: KRAFT },
  { text: 'Night mode garden??', x: 36, y: 14, tilt: -7, keep: false, row: GOLD },
  { text: 'Fix widget padding on small iPhones', x: -22, y: 30, tilt: 4, keep: true, row: CREAM },
  { text: 'Am I drinking enough water', x: 24, y: 32, tilt: -4, keep: false, row: KRAFT },
];

/** The notes in "Try a tiny mind dump". */
export const mindDumpNotes = [
  'Reply to that email from Tuesday',
  'Try that new Flutter animation',
  'Buy oat milk',
  'What if the app had a night mode garden?',
  'Fix the widget padding on small iPhones',
  'Call grandma',
];
