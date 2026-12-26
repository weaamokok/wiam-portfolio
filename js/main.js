// Puts the page together. Every part gets the elements it works on from here.

import { reducedMotion } from './lib/dom.js';
import { Scroller } from './lib/scroller.js';
import { setUpCopyEmail } from './parts/copy-email.js';
import { followCursor } from './parts/cursor.js';
import { Header } from './parts/header.js';
import { createMindDump } from './parts/mind-dump.js';
import { revealOnScroll } from './parts/reveal.js';
import { showWebsites } from './parts/websites.js';
import { createAioraScene } from './scenes/aiora.js';
import { createLetterScene } from './scenes/letter.js';
import { createPageHandoff } from './scenes/page-handoff.js';
import { createPrestoScene } from './scenes/presto.js';
import { createStoryScene } from './scenes/story.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

showWebsites($('.website-grid'));
createMindDump($('.mind-dump'));

const header = new Header($('.site-header'), $$('[data-label]'));
const about = $('#about');

// in page order: a scene may rely on the layout of the one before it
const scroller = new Scroller([
  createStoryScene($('#story')),
  createAioraScene($('#aiora-story')),
  createPrestoScene($('#presto'), { header }),
  createPageHandoff($('#work'), { about }),
  createLetterScene($('#hello'), { about, footer: $('footer') }),
]);

scroller.start();
header.start({ hides: !reducedMotion() });
revealOnScroll($$('.website-card, .mind-dump'));
followCursor($('#portrait-eyes'));
setUpCopyEmail($('#copy-email'), $('#email'));
