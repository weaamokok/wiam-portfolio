// Presto: the thought kept in Aiora turns over into order #4821, which travels
// through every app on the board and ends at the north star. The last third of
// the scroll belongs to the projects that grow out of that star.
// The words live in content/presto.js.

import { appIcons } from '../art/app-icons.js';
import { CREAM, INK, PAPER, PINK, PINK_LIT } from '../art/palette.js';
import { apps, captions, operators, orderNote } from '../content/presto.js';
import { clamp, ease, indexAt, mix, seg } from '../lib/motion.js';
import { drawLine, lightWords, readyLine, setWords, WIDE } from '../lib/dom.js';
import { createProjects } from './projects.js';

const PRESTO_SHARE = 0.667; // of the scroll; the rest is the projects
const INTRO_SHARE = 0.11; // of Presto's part, before the board starts moving
const LABEL_SWITCH = 0.7; // the header says "more work" from here

const PRINTER = apps.findIndex(({ icon }) => icon === 'printer');
const CARD_TILTS = [-3, 2, -2, 3, -1, 2, 0];

// Wide screens: a fixed board. The cards go around the operators in the middle.
const WIDE_CENTER = [450, 350];
const WIDE_BOARD = {
  narrow: false,
  width: 1000,
  height: 700,
  card: { w: 200, h: 78, scale: 1.22 },
  spots: apps.map(({ wide }) => wide),
  center: WIDE_CENTER,
  star: WIDE_CENTER,
  starScale: 1,
  bend: 90,
  stringStart: -60,
  receiptRoom: 150,
  ticket: { lift: 64, scale: 1.3 },
  dim: 0.55,
};

/** Narrow screens: two columns that share whatever height is left under the captions. */
function narrowBoard(W, room) {
  const unit = Math.min(W / 400, 1.35);
  const width = W / unit;
  const height = Math.max(420, room / unit);
  const first = 74;
  const gaps = apps.length - 1;
  const step = Math.max(44, (height - first - 132) / gaps);
  const starScale = Math.min(1, height / 620);
  return {
    narrow: true,
    width,
    height,
    card: { w: 178, h: 84, scale: 0.95 },
    spots: apps.map((_, i) => [width / 2 + (i % 2 ? 101 : -101), first + i * step]),
    center: [width / 2, first + gaps * step + 84],
    star: [width / 2, height + 20 - 200 * starScale],
    starScale,
    bend: -Math.min(60, step * 0.7),
    stringStart: -10,
    receiptRoom: (2 * step - 80) / 0.95 + 4,
    ticket: { lift: 50, scale: 0.85 },
    dim: 0.75,
  };
}

/** A rectangle cut out by hand: every corner is slightly off. */
function paperShape(w, h) {
  const off = () => Math.random() * 5 - 2.5;
  const corner = (x, y) => `${x + off()} ${y + off()}`;
  return `M${corner(-w / 2, -h / 2)} L${corner(w / 2, -h / 2)} L${corner(w / 2, h / 2)} L${corner(-w / 2, h / 2)}Z`;
}

/** Long jobs take two lines on narrow cards. */
function jobText(job, x, narrow) {
  if (!narrow || job.length < 13) return `<text class="app-job" x="${x}" y="18">${job}</text>`;
  const words = job.split(' ');
  const half = Math.ceil(words.length / 2);
  return (
    `<text class="app-job" x="${x}" y="15">${words.slice(0, half).join(' ')}</text>` +
    `<text class="app-job" x="${x}" y="31">${words.slice(half).join(' ')}</text>`
  );
}

function appCard({ name, job, icon }, [x, y], i, { card, narrow }) {
  const { w, h, scale } = card;
  const shape = paperShape(w, h);
  const textX = -w / 2 + 58;
  return `<g class="app-card" transform="translate(${x} ${y}) scale(${scale}) rotate(${CARD_TILTS[i % CARD_TILTS.length]})">
    <path d="${shape}" fill="${INK}" transform="translate(6 6)"/>
    <path class="app-paper" d="${shape}" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(${-w / 2 + 30} 0)">${appIcons[icon]}</g>
    <text x="${textX}" y="${narrow ? -8 : -4}">${name}</text>
    ${jobText(job, textX, narrow)}
    <g class="app-check" opacity="0" transform="translate(${w / 2 - 6} ${-h / 2 + 4})">
      <circle r="15" fill="${PINK}" stroke="${INK}" stroke-width="3"/>
      <path d="M-7 0l5 5 9 -10" fill="none" stroke="${CREAM}" stroke-width="3.5" stroke-linecap="round"/>
    </g>
  </g>`;
}

function receiptFor([x, y], { card, narrow, receiptRoom }) {
  return `<g transform="translate(${x + (narrow ? -6 : -10)} ${y + (card.h / 2) * card.scale - 5}) scale(${card.scale})">
    <clipPath id="receipt-slot"><rect x="-26" y="0" width="52" height="${receiptRoom}"/></clipPath>
    <g clip-path="url(#receipt-slot)"><g id="receipt-roll">
      <path d="M-22 0h44v118l-5.5 6-5.5-6-5.5 6-5.5-6-5.5 6-5.5-6-5.5 6-5.5-6z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M-14 20h28M-14 34h20M-14 48h28M-14 62h14M-14 86h28" stroke="${INK}" stroke-width="2" opacity=".6"/>
      <text x="0" y="104" text-anchor="middle" style="font:700 9px Rubik">1×</text>
      <text x="0" y="114" text-anchor="middle" style="font:700 9px Rubik">oat milk</text>
    </g></g>
  </g>`;
}

/** The string swings from card to card. */
function stringThrough(spots, { bend, stringStart }) {
  return spots.reduce((path, [x, y], i) => {
    if (i === 0) return `${path} Q${x - 60} ${y / 2} ${x} ${y}`;
    const [px, py] = spots[i - 1];
    return `${path} C${px + (x - px) * 0.2} ${py - bend} ${x - (x - px) * 0.2} ${y + bend} ${x} ${y}`;
  }, `M${spots[0][0]} ${stringStart}`);
}

/** How far along the path (0 to 1) it passes closest to a point. */
function shareNearest(path, length, [x, y], samples = 600) {
  let best = 0;
  let nearest = Infinity;
  for (let k = 0; k <= samples; k++) {
    const point = path.getPointAtLength((length * k) / samples);
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distance < nearest) {
      nearest = distance;
      best = k / samples;
    }
  }
  return best;
}

/** `header` is told when the scene moves on to the projects. */
export function createPrestoScene(el, { header }) {
  const stage = el.querySelector('.presto-stage');
  const $ = (selector) => stage.querySelector(selector);

  const curtain = $('.presto-curtain');
  const intro = $('.presto-intro');
  const introLine = $('.presto-intro-line');
  const introAnswer = $('.presto-intro-answer');
  const note = $('.order-note');
  const noteText = $('#order-note-text');
  const noteStatus = $('#order-note-status');
  const caption = $('.presto-caption');
  const title = $('.presto-caption h2');
  const body = $('.presto-caption p');
  const stats = $('.presto-stats');
  const stores = $('.store-links');
  const svg = $('.presto-board');
  const spokes = $('#board-spokes');
  const string = $('#board-string');
  const receipt = $('#board-receipt');
  const cards = $('#board-cards');
  const star = $('#north-star');
  const ticket = $('#board-ticket');
  const ticketStatus = $('#ticket-status');
  const projects = createProjects($('.projects'), { stage, star });

  let board = WIDE_BOARD;
  let stringLength = 1;
  let stops = []; // where on the string each app sits, 0 to 1
  let shown = -1;
  let measuredAt = '';

  function layout({ force }) {
    const size = `${innerWidth}x${stage.clientHeight}`;
    if (force || size !== measuredAt) {
      measuredAt = size;
      board = measureBoard();
      buildBoard();
      shown = -1;
    }
    projects.layout({ force });
  }

  function measureBoard() {
    if (innerWidth >= WIDE) {
      svg.style.top = svg.style.height = '';
      return WIDE_BOARD;
    }
    // the last caption shares the screen with the star, so it needs no room of its own
    const stageTop = stage.getBoundingClientRect().top;
    const lowest = captions.slice(0, -1).reduce((bottom, text) => {
      title.textContent = text.title;
      body.textContent = text.body;
      return Math.max(bottom, body.getBoundingClientRect().bottom - stageTop);
    }, 0);
    const top = lowest + 12;
    const room = stage.clientHeight - top;
    svg.style.top = `${top}px`;
    svg.style.height = `${Math.max(0, room)}px`;
    return narrowBoard(stage.clientWidth, room);
  }

  function buildBoard() {
    const { width, height, spots, center, receiptRoom } = board;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    cards.innerHTML =
      apps.map((app, i) => appCard(app, spots[i], i, board)).join('') +
      appCard(operators, center, apps.length, board);
    spokes.innerHTML = spots
      .map(
        ([x, y]) =>
          `<path d="M${center.join(' ')} L${x} ${y}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 9" fill="none" opacity="0"/>`,
      )
      .join('');

    string.setAttribute('d', stringThrough(spots, board));
    stringLength = readyLine(string);
    stops = spots.map((spot) => shareNearest(string, stringLength, spot));

    receipt.innerHTML = receiptFor(spots[PRINTER], board);
    // it prints only where the gap below the printer can show its text
    receipt.style.display = receiptRoom < 56 ? 'none' : '';
  }

  function draw(progress) {
    const q = clamp(progress / PRESTO_SHARE);
    const p = clamp((q - INTRO_SHARE) / (1 - INTRO_SHARE));
    drawIntro(q);
    drawCaption(p);
    drawOrder(p);
    landNote(q);
    drawStar(p);
    projects.draw(clamp((progress - PRESTO_SHARE) / (1 - PRESTO_SHARE)));
    header.rename(el, progress > LABEL_SWITCH ? 'more work' : 'presto');
  }

  function drawIntro(q) {
    const open = ease(seg(q, 0.078, 0.11)) * Math.hypot(stage.clientWidth, stage.clientHeight);
    const { text, status } = noteTurn(q) > 90 ? orderNote.after : orderNote.before;
    noteText.textContent = text;
    noteStatus.textContent = status;
    introLine.style.opacity = 1 - seg(q, 0.022, 0.036);
    introAnswer.style.opacity = seg(q, 0.038, 0.05) * (1 - seg(q, 0.072, 0.082));
    curtain.style.setProperty('--r', `${open}px`);
    curtain.style.display = q >= INTRO_SHARE ? 'none' : 'block';
    intro.style.display = q >= 0.135 ? 'none' : 'flex';
    caption.style.opacity = seg(q, 0.105, 0.125);
  }

  const noteTurn = (q) => seg(q, 0.022, 0.05) * 180;

  // The note flies to exactly where the order ticket starts.
  function landNote(q) {
    if (q >= 0.14) return;
    const turn = noteTurn(q);
    const move = ease(seg(q, 0.085, 0.115));
    const target = ticket.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const dx = target.left + target.width / 2 - box.left - note.offsetLeft - note.offsetWidth / 2;
    const dy = target.top + target.height / 2 - box.top - note.offsetTop - note.offsetHeight / 2;
    note.style.transform =
      `translate(${dx * move}px,${dy * move}px) rotateY(${turn > 90 ? turn - 180 : turn}deg) ` +
      `rotate(${-3 * (1 - move)}deg) scale(${mix(1, target.width / note.offsetWidth, move)})`;
    note.style.opacity = 1 - seg(q, 0.114, 0.128);
  }

  function drawCaption(p) {
    const i = indexAt(captions, p);
    if (i !== shown) {
      shown = i;
      setWords(title, captions[i].title);
      body.textContent = captions[i].body;
    }
    const arriving = i === 0 && p < 0.02; // the first caption is there before the board moves
    const read = seg(p, captions[i].at, captions[i + 1]?.at ?? 1);
    lightWords(title, arriving ? 1 : read, 3);
    body.style.opacity = arriving ? 1 : seg(read, 0.25, 0.4);
  }

  function drawOrder(p) {
    const at = mix(stops[0] * 0.9, 1, seg(p, 0.04, 0.62));
    drawLine(string, stringLength, at);

    const here = string.getPointAtLength(stringLength * at);
    const next = string.getPointAtLength(Math.min(stringLength, stringLength * at + 4));
    const heading = Math.atan2(next.y - here.y, next.x - here.x) * 57.3;
    const lean = Math.max(-14, Math.min(14, heading * 0.15));
    const { lift, scale } = board.ticket;
    ticket.setAttribute('transform', `translate(${here.x} ${here.y - lift}) rotate(${lean}) scale(${scale})`);
    ticket.style.opacity = seg(p, 0, 0.015) * (1 - seg(p, 0.66, 0.72));

    const reached = stops.reduce((last, stop, i) => (at >= stop - 0.002 ? i : last), -1);
    ticketStatus.textContent = reached < 0 ? orderNote.after.status : apps[reached].status;

    [...cards.children].forEach((card, i) => {
      const isApp = i < apps.length;
      const done = isApp ? i <= reached : p > 0.64;
      card.querySelector('.app-paper').setAttribute('fill', done ? PINK_LIT : CREAM);
      card.querySelector('.app-check').setAttribute('opacity', done ? 1 : 0);
      card.style.opacity = ease(isApp ? seg(p, 0.01 + i * 0.012, 0.05 + i * 0.012) : seg(p, 0.6, 0.64));
    });

    const printed = reached >= PRINTER ? seg(at, stops[PRINTER], stops[PRINTER] + 0.12) : 0;
    const rolledOut = Math.min(0, board.receiptRoom - 127);
    $('#receipt-roll').setAttribute('transform', `translate(0 ${mix(-130, rolledOut, ease(printed))})`);
    [...spokes.children].forEach((spoke, i) =>
      spoke.setAttribute('opacity', seg(p, 0.62 + i * 0.01, 0.66 + i * 0.01)),
    );
  }

  function drawStar(p) {
    const rise = ease(seg(p, 0.76, 0.88));
    const [x, y] = board.star;
    star.setAttribute('opacity', rise);
    star.setAttribute(
      'transform',
      `translate(${x} ${y - rise * 40}) rotate(${(1 - rise) * -120}) scale(${mix(0.1, 1, rise) * board.starScale})`,
    );
    [cards, string, spokes, receipt].forEach((part) => (part.style.opacity = 1 - board.dim * rise));

    const linksReady = p > 0.88;
    stats.style.opacity = seg(p, 0.86, 0.92);
    stores.style.opacity = seg(p, 0.88, 0.94);
    stores.style.pointerEvents = linksReady ? 'auto' : 'none';
    stores.style.visibility = linksReady ? 'visible' : 'hidden';
  }

  // Both parts are shown at once: the finished board, then the projects below it.
  function still() {
    if (projects.el.parentElement !== el) {
      el.append(projects.el);
      projects.layout({ force: true });
    }
    draw(PRESTO_SHARE);
    projects.still();
    header.rename(el, 'presto');
  }

  return { el, stage, layout, draw, still };
}
