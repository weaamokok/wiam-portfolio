// The handoff: the Aiora website card grows into the WIAM.md page.
//
// It needs the whole card on one screen. Shorter screens, and people who ask
// for reduced motion, get two plain sections instead.

import { INK, PINK } from '../art/palette.js';
import { ease, mix, seg } from '../lib/motion.js';
import { boxIn, reach, reducedMotion, smallScreenHeight } from '../lib/dom.js';

const CARD = { border: 3, shadow: 6, tilt: -1.2 };
const PAGE = { border: 0, shadow: 10, tilt: -0.6 };

/** `about` is the section that holds the page. */
export function createPageHandoff(el, { about }) {
  const stage = el.querySelector('.website-stage');
  const spread = el.querySelector('.website-spread');
  const growing = el.querySelector('.growing-page');
  const thumb = el.querySelector('.website-thumb');
  const page = about.querySelector('.md-page');

  const art = thumb.querySelector('svg').cloneNode(true);
  const name = page.querySelector('h2').cloneNode(true);
  growing.append(art, name);

  let pinned = false;

  function layout() {
    const cardHeight = stage.querySelector('.wrap').offsetHeight;
    pinned = !reducedMotion() && cardHeight + 32 <= smallScreenHeight();
    el.classList.toggle('is-pinned', pinned);
    about.classList.toggle('is-pinned', pinned);
    if (pinned) return;
    page.style.opacity = thumb.style.visibility = '';
    page.classList.add('is-taped');
  }

  function draw(p) {
    if (!pinned) return;
    const t = seg(p, 0.23, 0.885);
    const land = seg(t, 0, 0.88);
    const g = ease(land);
    const done = t >= 1;
    const from = boxIn(stage, thumb);
    const to = boxIn(stage, page);

    const radius = ease(seg(t, 0, 0.72)) * reach(from.x, from.y, stage.clientWidth, stage.clientHeight);
    spread.style.clipPath = `circle(${radius}px at ${from.x}px ${from.y}px)`;

    const w = mix(from.w, to.w, g);
    const x = mix(from.x, to.x, g) - w / 2;
    const y = mix(from.y - from.h / 2, to.y - to.h / 2, g);
    const tilt = mix(CARD.tilt, PAGE.tilt, g) - Math.sin(Math.PI * land) * 3;
    const shadow = mix(CARD.shadow, PAGE.shadow, g);
    Object.assign(growing.style, {
      visibility: t > 0 && !done ? 'visible' : 'hidden',
      width: `${w}px`,
      height: `${mix(from.h, to.h, g)}px`,
      borderWidth: `${mix(CARD.border, PAGE.border, g)}px`,
      transform: `translate(${x}px,${y}px) rotate(${tilt}deg)`,
      boxShadow: `${shadow}px ${shadow}px 0 color-mix(in srgb, ${PINK} ${Math.round(g * 100)}%, ${INK})`,
    });
    art.style.opacity = 1 - seg(t, 0.2, 0.5);
    name.style.opacity = seg(t, 0.45, 0.7);

    thumb.style.visibility = t > 0 ? 'hidden' : '';
    page.style.opacity = seg(t, 0.88, 0.98);
    page.classList.toggle('is-taped', done);
    about.classList.toggle('is-solid', done);
  }

  return { el, stage, layout, draw, still() {} };
}
