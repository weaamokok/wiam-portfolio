// The letter: the WIAM.md page folds into the envelope above "Say hello".
//
// It needs the envelope and every line on one screen. Shorter screens, and
// people who ask for reduced motion, get the plain section with a sealed letter.

import { INK, PINK } from '../art/palette.js';
import { ease, mix, seg } from '../lib/motion.js';
import { boxIn, drawLine, reach, readyLine, reducedMotion } from '../lib/dom.js';

// When each part plays, as a share of the scroll.
const TIMES = {
  spread: [0.12, 0.52],
  shrink: [0.12, 0.6],
  fold: [0.6, 0.7],
  seal: 0.7,
  string: [0.62, 0.86],
  lines: [0.64, 0.8],
  lineStep: 0.03,
};

const PAGE = { border: 0, shadow: 10, tilt: -0.6 };
const LETTER = { border: 3, shadow: 6, tilt: -3 };

/** `about` is the section that holds the page; `footer` slides over the foot of this scene. */
export function createLetterScene(el, { about, footer }) {
  const $ = (selector) => el.querySelector(selector);
  const stage = $('.letter-stage');
  const spread = $('.letter-spread');
  const string = $('#letter-string-path');
  const envelope = $('.envelope');
  const folds = $('#envelope-folds');
  const flap = $('#envelope-flap');
  const folding = $('.folding-page');
  const wrap = stage.querySelector('.wrap');
  const lines = [...wrap.children].filter((child) => child !== envelope);
  const page = about.querySelector('.md-page');

  const copy = page.cloneNode(true);
  copy.classList.add('is-taped');
  folding.append(copy);

  let pinned = false;
  let stringLength = 0;
  let stringFor = ''; // the stage size the string was laid out for

  // Tabbing to a link that has not arrived yet brings the scene to its end.
  stage.addEventListener('focusin', () => {
    const unfinished = el.getBoundingClientRect().bottom > innerHeight * 1.2;
    if (pinned && unfinished) $('#contact').scrollIntoView();
  });

  function layout() {
    el.classList.remove('is-pinned');
    const foot = footer.offsetHeight;
    el.style.setProperty('--foot', `${foot}px`);
    pinned = !reducedMotion() && contentHeight() + foot + 24 <= innerHeight;
    el.classList.toggle('is-pinned', pinned);

    // the page stops with its last line in view and waits there to be folded
    about.classList.toggle('is-held', pinned);
    about.style.top = pinned ? `${Math.min(0, stage.clientHeight - about.offsetHeight)}px` : '';
    stringFor = '';
    if (!pinned) showPlain();
  }

  function contentHeight() {
    return [...wrap.children].reduce((height, child) => {
      const { marginTop, marginBottom } = getComputedStyle(child);
      return height + child.offsetHeight + parseFloat(marginTop) + parseFloat(marginBottom);
    }, 0);
  }

  function showPlain() {
    page.style.visibility = envelope.style.visibility = folds.style.opacity = '';
    flap.removeAttribute('transform');
    envelope.classList.add('is-sealed');
    lines.forEach((line) => (line.style.opacity = line.style.translate = ''));
  }

  function draw(p) {
    if (!pinned) return;
    const from = boxIn(stage, page);
    const to = boxIn(stage, envelope);
    drawPage(p, from, to);
    drawEnvelope(p);
    drawString(p, to);
    drawLines(p);
  }

  function drawPage(p, from, to) {
    const { width: W, height: H } = stage.getBoundingClientRect();
    const t = seg(p, ...TIMES.shrink);
    const g = ease(t);
    const x = mix(from.x, to.x, g);
    const y = mix(from.y, to.y, g);
    const flying = t > 0 && t < 1;

    page.style.visibility = t > 0 ? 'hidden' : '';
    folding.style.visibility = flying ? 'visible' : 'hidden';
    envelope.style.visibility = t >= 1 ? 'visible' : 'hidden';

    if (flying) {
      const w = mix(from.w, to.w, g);
      const h = mix(from.h, to.h, g);
      const tilt = mix(PAGE.tilt, LETTER.tilt, g) + Math.sin(Math.PI * t) * 4;
      const shadow = mix(PAGE.shadow, LETTER.shadow, g);
      Object.assign(folding.style, {
        width: `${w}px`,
        height: `${h}px`,
        borderWidth: `${mix(PAGE.border, LETTER.border, g)}px`,
        transform: `translate(${x - w / 2}px,${y - h / 2}px) rotate(${tilt}deg)`,
        boxShadow: `${shadow}px ${shadow}px 0 color-mix(in srgb, ${INK} ${Math.round(g * 100)}%, ${PINK})`,
      });
      copy.style.width = `${from.w}px`;
      copy.style.transform = `scale(${w / from.w},${h / from.h})`;
      copy.style.opacity = 1 - seg(t, 0.25, 0.6);
    }

    const centerY = Math.min(y, H);
    const radius = ease(seg(p, ...TIMES.spread)) * reach(x, centerY, W, H);
    spread.style.clipPath = `circle(${radius}px at ${x}px ${centerY}px)`;
  }

  function drawEnvelope(p) {
    const folded = ease(seg(p, ...TIMES.fold));
    flap.setAttribute('transform', `scale(1 ${folded})`);
    folds.style.opacity = folded;
    envelope.classList.toggle('is-sealed', p >= TIMES.seal);
  }

  function drawString(p, { x, y }) {
    const { width: W, height: H } = stage.getBoundingClientRect();
    const size = `${W}x${H}`;
    if (stringFor !== size) {
      stringFor = size;
      string.setAttribute(
        'd',
        `M-10 ${y - H * 0.13} Q${x * 0.55} ${y + H * 0.03} ${x} ${y} T${W + 10} ${y - H * 0.1}`,
      );
      stringLength = readyLine(string);
    }
    drawLine(string, stringLength, seg(p, ...TIMES.string));
  }

  function drawLines(p) {
    const [start, end] = TIMES.lines;
    lines.forEach((line, i) => {
      const t = ease(seg(p, start + i * TIMES.lineStep, end + i * TIMES.lineStep));
      line.style.opacity = t;
      line.style.translate = `0 ${(1 - t) * 36}px`;
    });
    wrap.style.pointerEvents = p > end ? 'auto' : 'none';
  }

  return { el, stage, layout, draw, still() {} };
}
