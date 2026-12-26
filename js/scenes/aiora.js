// Aiora: three strings lead to a phone, thoughts fall into its list and get
// sorted, a focus timer runs, then the camera moves into the screen.
// The words live in content/aiora.js.

import { INK } from '../art/palette.js';
import { captions, thoughts } from '../content/aiora.js';
import { blend, clamp, ease, indexAt, mix, seg } from '../lib/motion.js';
import { drawLine, PHONE, readyLine, WIDE } from '../lib/dom.js';

// Each thought owns one row of the phone's list, in the phone drawing's own 200 x 400 units.
const ROW = { x: 30, w: 140, h: 30, y: (i) => 78 + i * 36 };
const PHONE_UNITS = 200;
const KEEP_BUTTON = { x: 63, y: 317 };
const LET_GO_BUTTON = { x: 137, y: 317 };
const RING_LENGTH = 389.6;
const FOCUS_SECONDS = 1500;
const TAG_TILTS = [-4, 3, -2];

// On phones the scene ends early, because the next section slides up over it.
const PHONE_END = 0.88;
// The most useful single frame: everything sorted, the timer about to start.
const STILL_FRAME = 0.792;

const emptyRow = (_, i) =>
  `<rect x="${ROW.x}" y="${ROW.y(i)}" width="${ROW.w}" height="${ROW.h}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 5" opacity=".3"/>`;

const filledRow = ({ row }, i) =>
  `<g class="phone-row" opacity="0">
    <rect x="${ROW.x}" y="${ROW.y(i)}" width="${ROW.w}" height="${ROW.h}" fill="${row}" stroke="${INK}" stroke-width="2"/>
    <path d="M${ROW.x + 10} ${ROW.y(i) + 11}h${60 + ((i * 23) % 50)}M${ROW.x + 10} ${ROW.y(i) + 20}h${34 + ((i * 17) % 30)}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
  </g>`;

export function createAioraScene(el) {
  const stage = el.querySelector('.aiora-stage');
  const $ = (selector) => stage.querySelector(selector);
  const $$ = (selector) => [...stage.querySelectorAll(selector)];

  $('#thoughts').innerHTML = thoughts.map(({ text }) => `<div class="thought"><span>${text}</span></div>`).join('');
  $('#phone-rows').innerHTML = thoughts.map(emptyRow).join('') + thoughts.map(filledRow).join('');

  const caption = $('.aiora-caption');
  const title = $('.aiora-caption b');
  const wordmark = $('.aiora-wordmark');
  const letters = [...wordmark.children];
  const phone = $('.aiora-phone');
  const list = $('#phone-list');
  const rows = $$('.phone-row');
  const keepButton = $('#phone-keep');
  const letGoButton = $('#phone-let-go');
  const timer = $('#phone-timer');
  const ring = $('#timer-ring');
  const clock = $('#timer-clock');
  const pile = $('#thoughts');
  const notes = [...pile.children];
  const keptLabel = $('.sort-label.kept');
  const letGoLabel = $('.sort-label.let-go');
  const closeup = $('.closeup');
  const strings = $('.strings');
  const lines = $$('.string');
  const knot = $('#strings-knot');
  const tags = $$('.string-tag');

  // where the phone sits, its size, and the size of each thought
  let fit = { w: 0, h: 0, cx: 0, cy: 0, notes: [] };

  /** Finds the biggest phone that clears the tallest caption. */
  function layout() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const text = measureCaptions();
    let w;
    let cx;
    let cy;

    if (W >= WIDE) {
      keptLabel.style.top = letGoLabel.style.top = '';
      w = Math.min(0.34 * H, 0.52 * W, (H - 48) / 2);
      cx = Math.max(0.64 * W, text.right + 40 + w / 2);
      if (cx + w / 2 > W - 24) {
        w = Math.max(120, W - 24 - text.right - 40);
        cx = text.right + 40 + w / 2;
      }
      cy = 0.54 * H;
      if (cy + w > H - 16) cy = H - 16 - w;
      if (cy - w < 70) cy = 70 + w;
    } else {
      w = Math.max(90, Math.min(0.3 * H, 0.46 * W, (H - text.bottom - 52 - 20) / 2));
      cx = W / 2;
      cy = text.bottom + 52 + w;
      keptLabel.style.top = letGoLabel.style.top = `${text.bottom + 8}px`;
    }

    fit = { w, h: 2 * w, cx, cy, notes: notes.map((note) => [note.offsetWidth, note.offsetHeight]) };
    stage.style.setProperty('--cx', `${cx}px`);
    stage.style.setProperty('--cy', `${cy}px`);
    phone.style.width = `${w}px`;
  }

  function measureCaptions() {
    const box = stage.getBoundingClientRect();
    const showing = title.textContent;
    let bottom = 0;
    let right = 0;
    captions.forEach(({ text }) => {
      title.textContent = text;
      bottom = Math.max(bottom, caption.getBoundingClientRect().bottom - box.top);
      right = Math.max(right, title.getBoundingClientRect().right - box.left);
    });
    title.textContent = showing;
    return { bottom, right };
  }

  function draw(progress) {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const narrow = W < PHONE;
    const p = narrow ? clamp(progress / PHONE_END) : progress;
    const teal = Math.max(1 - seg(p, 0, 0.1), seg(p, 0.8, 0.9));

    const words = captions[indexAt(captions, p)].text;
    if (title.textContent !== words) title.textContent = words;
    stage.style.setProperty('--kicker', blend('var(--ink)', teal, 'var(--pink-ink)'));

    drawStrings(p, W, H, narrow);
    letters.forEach((letter, i) => {
      letter.style.transform = `translateY(${(1 - ease(seg(p, i * 0.02, 0.1 + i * 0.02))) * 105}%)`;
    });
    drawThoughts(p, W, H);
    drawTimer(p);
    drawCloseup(p, W, H);

    // phones colour the section itself, so it also fills in behind the browser's bars
    const color = blend('var(--teal)', teal, 'var(--cream)');
    stage.style.background = narrow ? '' : color;
    el.style.backgroundColor = narrow ? color : '';
  }

  // Each string runs from the edge of the screen through its tag to the top of the phone.
  function drawStrings(p, W, H, narrow) {
    const box = stage.getBoundingClientRect();
    const target = phone.getBoundingClientRect();
    const kx = target.left - box.left + target.width / 2;
    const ky = target.top - box.top - 8;
    const spots = narrow
      ? [[0.74, 0.33], [0.26, 0.92], [0.76, 0.9]]
      : [[0.82, 0.26], [0.2, 0.84], [0.85, 0.66]];
    const starts = [[W * 0.86, 0], [-20, H * 0.97], [W + 20, H * 0.95]];
    const visible = 1 - seg(p, 0.15, 0.2);

    strings.setAttribute('viewBox', `0 0 ${W} ${H}`);
    lines.forEach((line, i) => {
      const tx = spots[i][0] * W;
      const ty = spots[i][1] * H;
      const [sx, sy] = starts[i];
      const bend = i === 0 ? sx - 4 : (sx + tx) / 2 + (i === 1 ? 0 : -40);
      const leave = i === 1 ? [tx + (kx - tx) * 0.8, ty] : [tx, ty - H * 0.25];
      const arrive = [kx + (tx < kx ? -1 : 1) * 40, ky - H * 0.18];
      line.setAttribute(
        'd',
        `M${sx} ${sy} Q${bend} ${(sy + ty) / 2 + 40} ${tx} ${ty} C${leave.join(' ')} ${arrive.join(' ')} ${kx} ${ky}`,
      );
      drawLine(line, readyLine(line), mix(i ? 0 : 0.08, 1, seg(p, i * 0.012, 0.09 + i * 0.012)));
      line.style.opacity = visible;

      const tag = tags[i];
      const pop = seg(p, 0.03 + i * 0.012, 0.05 + i * 0.012);
      tag.style.left = `${tx}px`;
      tag.style.top = `${ty}px`;
      tag.style.opacity = pop * visible;
      tag.style.transform = `translate(-50%,-50%) rotate(${TAG_TILTS[i]}deg) scale(${mix(0.6, 1, ease(pop))})`;
    });

    const tie = seg(p, 0.1, 0.125);
    knot.setAttribute('cx', kx);
    knot.setAttribute('cy', ky);
    knot.setAttribute('r', mix(2, 14, ease(tie)));
    knot.style.opacity = tie * visible;
  }

  function drawThoughts(p, W, H) {
    let kept = 0;
    let keepPress = 0;
    let letGoPress = 0;

    notes.forEach((note, i) => {
      const { keep } = thoughts[i];
      const pose = poseOf(i, kept, p, W, H);
      const shift = pose.leaving ? ROW.y(pose.slot) - ROW.y(i) : 0;

      rows[i].setAttribute('opacity', pose.row);
      rows[i].setAttribute('transform', `translate(0 ${pose.row ? shift : 0})`);
      note.firstChild.style.opacity = pose.text;
      note.style.zIndex = pose.flying ? 6 : 4;
      note.style.opacity = clamp(pose.opacity);
      note.style.transform =
        `translate(-50%,-50%) translate(${pose.x}px,${pose.y}px) perspective(600px) ` +
        `rotateX(${pose.tip}deg) rotate(${pose.turn}deg) scale(${pose.sx},${pose.sy})`;

      if (keep) {
        kept += 1;
        keepPress = Math.max(keepPress, pose.press);
      } else {
        letGoPress = Math.max(letGoPress, pose.press);
      }
    });

    press(keepButton, KEEP_BUTTON, keepPress);
    press(letGoButton, LET_GO_BUTTON, letGoPress);
    letGoLabel.style.opacity = seg(p, 0.63, 0.67) * (1 - seg(p, 0.8, 0.86));
  }

  const press = (button, { x, y }, amount) =>
    button.setAttribute('transform', `translate(${x} ${y}) scale(${1 + amount * 0.14}) translate(${-x} ${-y})`);

  /**
   * Where thought i is at progress p, measured from the middle of the phone.
   * In: it drifts from outside. Land: it shrinks into its own row.
   * Out: it peels off that row, and is kept or let go.
   */
  function poseOf(i, keptBefore, p, W, H) {
    const { x: fromX, y: fromY, tilt, keep } = thoughts[i];
    const [noteW, noteH] = fit.notes[i];
    const wide = W >= WIDE;
    const unit = fit.w / PHONE_UNITS;
    const rowY = (n) => (ROW.y(n) + ROW.h / 2 - PHONE_UNITS) * unit;
    const rowSx = (ROW.w * unit) / noteW;
    const rowSy = (ROW.h * unit) / noteH;
    const spread = (fromX / 100) * W * (wide ? 0.66 : 1);

    const drift = ease(seg(p, 0.17 + i * 0.022, 0.29 + i * 0.022));
    const land = ease(seg(p, 0.42 + i * 0.018, 0.51 + i * 0.018));
    const out = seg(p, 0.615 + i * 0.018, 0.7 + i * 0.018);

    if (out === 0) {
      const far = 1 + (1 - drift) * 1.6;
      return {
        x: mix(spread * far, 0, land),
        y: mix((fromY / 100) * H * far, rowY(i), land),
        turn: tilt * (1 + (1 - drift) * 3) * (1 - land),
        sx: mix(1, rowSx, land),
        sy: mix(1, rowSy, land),
        opacity: drift * (1 - seg(land, 0.94, 1)),
        text: 1 - seg(land, 0.55, 0.9),
        tip: 0,
        row: seg(land, 0.9, 0.97),
        slot: i,
        press: 0,
        leaving: false,
        flying: false,
      };
    }

    const lift = Math.sin(Math.PI * seg(out, 0, 0.55));
    const grow = ease(seg(out, 0, 0.4));
    const pose = {
      opacity: 1,
      text: seg(out, 0.08, 0.3),
      tip: -38 * lift,
      row: out < 0.02 ? 1 : 0,
      slot: i,
      press: Math.sin(Math.PI * seg(out, 0, 0.4)),
      leaving: out >= 0.02,
      flying: out < 1,
    };

    if (!keep) {
      const up = seg(out, 0.18, 1) ** 2;
      return Object.assign(pose, {
        x: mix(0, spread * 0.7, up),
        y: mix(rowY(i), -fit.cy - noteH, up) - lift * 14,
        sx: mix(rowSx, 0.95, grow) + lift * 0.1,
        sy: mix(rowSy, 0.95, grow) + lift * 0.1,
        turn: tilt * 2.4 * up,
        opacity: 1 - seg(out, 0.82, 1),
      });
    }

    pose.slot = keptBefore;
    if (wide) {
      const slide = ease(seg(out, 0.22, 1));
      return Object.assign(pose, {
        x: mix(0, 0.22 * W, slide),
        y: mix(rowY(i), (-0.12 + keptBefore * 0.16) * H, slide) - lift * 18,
        sx: mix(rowSx, 0.78, grow) + lift * 0.12,
        sy: mix(rowSy, 0.78, grow) + lift * 0.12,
        turn: (-6 + keptBefore * 5) * ease(out),
      });
    }

    // no room beside the phone: pop out towards the reader, then settle in the top rows
    const back = ease(seg(out, 0.55, 1));
    const side = keptBefore % 2 ? 1 : -1;
    return Object.assign(pose, {
      x: mix(0, side * fit.w * 0.3, grow) * (1 - back),
      y: mix(rowY(i), rowY(keptBefore), ease(out)),
      sx: mix(mix(rowSx, 0.95, grow), rowSx, back),
      sy: mix(mix(rowSy, 0.95, grow), rowSy, back),
      turn: side * 5 * grow * (1 - back),
      text: pose.text * (1 - seg(back, 0.5, 0.9)),
      opacity: 1 - seg(back, 0.94, 1),
      row: out < 0.02 ? 1 : seg(back, 0.9, 0.97),
    });
  }

  function drawTimer(p) {
    const swap = seg(p, 0.795, 0.84);
    list.style.opacity = 1 - swap;
    timer.style.opacity = swap * (1 - seg(p, 0.915, 0.935));

    const run = seg(p, 0.8, 0.87);
    const left = Math.round(FOCUS_SECONDS * (1 - run));
    const pad = (n) => String(n).padStart(2, '0');
    ring.style.strokeDashoffset = RING_LENGTH * (1 - run);
    clock.textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
  }

  // The phone falls back, its screen grows past the edges, and the next text comes out of it.
  function drawCloseup(p, W, H) {
    const tilt = ease(seg(p, 0.88, 0.925));
    const zoom = seg(p, 0.92, 0.98);
    const zoomed = ease(zoom);
    const fill = 1.3 * Math.max(W / (fit.w * 0.84), H / (fit.h * 0.895));
    const scale = mix(1, fill, zoomed * zoomed);
    const fallen = tilt * (1 - zoomed);

    phone.style.transformOrigin = '50% 50.25%';
    phone.style.zIndex = zoom > 0 ? 8 : 2;
    phone.style.transform =
      `translate(-50%,-50%) perspective(${fit.h * 1.6}px) translateY(${fallen * fit.h * 0.18}px) ` +
      `rotateX(${64 * fallen}deg) scale(${scale})`;

    const text = closeup.firstElementChild;
    const textScale = Math.min(1, (fit.w * 0.84 * scale * 0.8) / text.offsetWidth);
    const lift =
      W < PHONE ? ease(seg(p, 0.968, 1)) * Math.max(0, H / 2 - 90 - (text.offsetHeight * textScale) / 2) : 0;
    const x = mix(fit.cx, W / 2, zoomed) - W / 2;
    const y = mix(fit.cy, H / 2, zoomed) - H / 2 - lift;
    closeup.style.opacity = seg(p, 0.945, 0.962);
    closeup.style.transform = `translate(${x}px,${y}px) scale(${textScale})`;

    const around = 1 - tilt;
    caption.style.opacity = around;
    pile.style.opacity = around;
    keptLabel.style.opacity = seg(p, 0.63, 0.68) * around;
    wordmark.style.opacity = (1 - 0.75 * seg(p, 0.16, 0.26)) * around;
  }

  const still = () => draw(stage.clientWidth < PHONE ? STILL_FRAME * PHONE_END : STILL_FRAME);

  return { el, stage, layout, draw, still };
}
