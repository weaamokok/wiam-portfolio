// More work: Presto's north star shrinks into the middle of a constellation
// with one star for each project. The list lives in content/projects.js.
// This is the last part of the Presto scene, so it is drawn by scenes/presto.js.

import { CREAM, INK, PINK } from '../art/palette.js';
import { projects } from '../content/projects.js';
import { ease, mix, seg } from '../lib/motion.js';
import { drawLine, PHONE, readyLine } from '../lib/dom.js';

const STAR = 'M0 -1 C.1 -.27 .27 -.1 1 0 C.27 .1 .1 .27 0 1 C-.1 .27 -.27 .1 -1 0 C-.27 -.1 -.1 -.27 0 -1Z';
const BIG_STAR_RADIUS = 150; // as drawn, before scaling
const STILL_FRAME = 0.7;

// `spot` picks which of a project's two places is used, `starAt` is where the big star settles.
const SKIES = {
  wide: { spot: 'wide', viewBox: '0 0 1000 700', starAt: [620, 360], starScale: 0.38 },
  phone: { spot: 'phone', viewBox: '0 272 400 572', starAt: [200, 560], starScale: 0.32 },
};

/** Names near the edge of a phone grow inwards. */
function anchorFor(x, sky) {
  if (sky === SKIES.phone && x > 260) return 'text-anchor="end" x="18"';
  if (sky === SKIES.phone && x < 100) return 'text-anchor="start" x="-18"';
  return 'text-anchor="middle"';
}

function projectStar({ name, year }, [x, y], i, sky) {
  const below = y > sky.starAt[1];
  const anchor = anchorFor(x, sky);
  return `<g class="project-star" data-index="${i}" tabindex="0" role="button" aria-label="${name}, ${year}" transform="translate(${x} ${y})">
    <g class="project-star-art">
      <path d="${STAR}" transform="scale(20)" fill="${CREAM}" stroke="${INK}" stroke-width=".08"/>
      <circle r="30" fill="transparent"/>
      <text y="${below ? 40 : -42}" ${anchor}>${name}</text>
      <text class="year" y="${below ? 56 : -26}" ${anchor}>${year}</text>
    </g>
  </g>`;
}

/** `star` is the north star on the board; the big star here takes over from it. */
export function createProjects(el, { stage, star }) {
  const $ = (selector) => el.querySelector(selector);
  const caption = $('.projects-caption');
  const svg = $('.constellation');
  const lines = $('#star-lines');
  const bigStar = $('#big-star');
  const list = $('#star-list');
  const card = $('.project-card');

  let sky = SKIES.wide;
  let string = null;
  let stringLength = 1;
  let spokes = [];
  let stars = [];
  let origin = null; // where the north star was when the projects took over
  let measuredAt = '';

  list.addEventListener('click', openFrom);
  list.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openFrom(event);
  });
  $('.project-close').addEventListener('click', close);

  function openFrom({ target }) {
    const picked = target.closest('.project-star');
    if (!picked) return;
    const { name, year, about } = projects[picked.dataset.index];
    $('#project-year').textContent = year;
    $('#project-name').textContent = name;
    $('#project-about').textContent = about;
    card.hidden = false;
  }

  function close() {
    card.hidden = true;
  }

  function layout({ force }) {
    const size = `${innerWidth}x${stage.clientHeight}`;
    if (!force && size === measuredAt) return;
    measuredAt = size;
    sky = innerWidth < PHONE ? SKIES.phone : SKIES.wide;
    origin = null;
    svg.setAttribute('viewBox', sky.viewBox);
    placeSky();
    buildSky();
  }

  // On phones the stars start right under the caption.
  function placeSky() {
    svg.style.top = svg.style.height = '';
    if (sky !== SKIES.phone) return;
    const display = el.style.display;
    el.style.display = 'block';
    const top = caption.offsetTop + caption.offsetHeight + 10;
    el.style.display = display;
    svg.style.top = `${top}px`;
    svg.style.height = `${stage.clientHeight - top - 10}px`;
  }

  function buildSky() {
    const spots = projects.map((project) => project[sky.spot]);
    list.innerHTML = projects.map((project, i) => projectStar(project, spots[i], i, sky)).join('');
    lines.innerHTML =
      `<path id="star-string" d="M${spots.map((spot) => spot.join(' ')).join(' L')}Z" fill="none" stroke="${PINK}" stroke-width="2.5"/>` +
      spots
        .map(
          ([x, y]) =>
            `<path d="M${sky.starAt.join(' ')} L${x} ${y}" stroke="${CREAM}" stroke-width="1.2" stroke-dasharray="3 7" opacity="0" fill="none"/>`,
        )
        .join('');
    [string, ...spokes] = lines.children;
    stringLength = readyLine(string);
    stars = [...list.querySelectorAll('.project-star-art')];
  }

  function draw(p) {
    const night = ease(seg(p, 0, 0.12));
    const dawn = ease(seg(p, 0.84, 0.98));
    el.style.display = p > 0 ? 'block' : 'none';
    el.style.background =
      dawn > 0
        ? `color-mix(in srgb, var(--ink) ${Math.round((1 - dawn) * 100)}%, var(--cream))`
        : `rgba(18,16,16,${night})`;
    svg.style.opacity = 1 - dawn;
    caption.style.opacity = seg(p, 0.1, 0.18) * (1 - dawn);

    drawBigStar(p);
    drawLine(string, stringLength, seg(p, 0.18, 0.56));
    spokes.forEach((spoke, i) =>
      spoke.setAttribute('opacity', seg(p, 0.18 + i * 0.035, 0.23 + i * 0.035) * 0.6),
    );
    stars.forEach((art, i) => {
      const t = ease(seg(p, 0.16 + i * 0.035, 0.21 + i * 0.035));
      art.style.opacity = t;
      art.setAttribute('transform', `scale(${mix(0.2, 1, t)}) rotate(${(1 - t) * 90})`);
    });

    const open = p >= 0.3 && dawn === 0;
    list.style.pointerEvents = p > 0.3 ? 'auto' : 'none';
    if (!open) close();
  }

  // Starts exactly over the north star, then settles in the middle.
  function drawBigStar(p) {
    star.style.visibility = p > 0 ? 'hidden' : 'visible';
    if (p <= 0) origin = null;
    else origin ??= northStarSpot();

    const [x, y] = sky.starAt;
    const from = origin ?? { x, y, scale: 1 };
    const t = ease(seg(p, 0.04, 0.2));
    bigStar.setAttribute(
      'transform',
      `translate(${mix(from.x, x, t)} ${mix(from.y, y, t)}) rotate(${t * 45}) scale(${mix(from.scale, sky.starScale, t)})`,
    );
  }

  /** Where the north star is on screen, in this drawing's own units. */
  function northStarSpot() {
    const box = star.querySelector('path').getBoundingClientRect();
    const matrix = svg.getScreenCTM();
    if (!matrix) return null;
    const unit = 1 / matrix.a;
    return {
      x: (box.left + box.width / 2 - matrix.e) * unit,
      y: (box.top + box.height / 2 - matrix.f) * unit,
      scale: ((box.width / 2) * unit) / BIG_STAR_RADIUS,
    };
  }

  function still() {
    draw(STILL_FRAME);
    star.style.visibility = 'visible';
  }

  return { el, layout, draw, still };
}
