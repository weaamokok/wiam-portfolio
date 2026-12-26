// The opening story: one drawing of Wiam stays on screen while the chapters
// change beside it. The words live in content/story.js.

import { chapters, codeSheets, PHONE_GREETING, SEESAW_VERDICTS } from '../content/story.js';
import { between, blend, clamp, ease, indexAt, mix, seg } from '../lib/motion.js';
import { drawLine, lightWords, PHONE, reach, readyLine, setWords, WIDE } from '../lib/dom.js';

const HERO_SHEET = 4; // this sheet of code grows into the detail card
const FINAL_LINE_COUNT = 12480;

// width / height of each exhibit's drawing
const EXHIBIT_SHAPES = { 'detail-card': 1.25, 'seesaw-card': 0.95, 'chart-card': 0.9, 'night-slips': 1.3 };

export function createStoryScene(el) {
  const stage = el.querySelector('.story-stage');
  const $ = (selector) => stage.querySelector(selector);
  const $$ = (selector) => [...stage.querySelectorAll(selector)];

  $('.code-sheets').innerHTML = codeSheets
    .map(({ code }) => `<div class="code-sheet"><pre>${code}</pre></div>`)
    .join('');

  const caption = $('.story-caption');
  const kicker = $('.story-kicker');
  const title = $('.story-caption h1');
  const role = $('.story-role');
  const body = $('.story-body');
  const intro = $('.story-intro');
  const hint = $('.scroll-hint');
  const name = $('.big-name');
  const letters = [...name.children];
  const portrait = $('.portrait');
  const eyes = $('#portrait-eyes');
  const counter = $('.line-counter');
  const sheets = $$('.code-sheet');
  const stamp = $('.cheap-stamp');
  const detail = $('#detail-card');
  const avatar = $('#detail-avatar');
  const button = $('#detail-button');
  const detailNote = $('#detail-note');
  const zoom = $('.zoom-circle');
  const seesaw = $('#seesaw-card');
  const plank = $('#seesaw-plank');
  const verdict = $('#seesaw-verdict');
  const chart = $('#chart-card');
  const chartLine = $('#chart-line');
  const chartLabels = $$('.chart-label');
  const night = $('#night-slips');
  const moon = $('.moon');
  const slips = $$('.slip').map((slip) => ({ slip, tilt: parseFloat(slip.style.getPropertyValue('--r')) }));
  const string = $('#story-string');

  const scribbles = $$('.scribble-line').map((line) => ({ line, length: readyLine(line) }));
  const chartLength = readyLine(chartLine);
  let stringLength = 1;
  let shown = -1;

  function layout() {
    placeExhibits();
    layString();
  }

  // Narrow screens put the exhibits under the caption, so they move whenever it changes height.
  function placeExhibits() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const face = H - portrait.offsetHeight * 0.5 + 40;
    const top = caption.offsetTop + caption.offsetHeight + 16;
    const room = Math.max(160, (W < PHONE ? face : H - 24) - top);

    [detail, seesaw, chart, night].forEach((exhibit) => {
      const shape = EXHIBIT_SHAPES[exhibit.id];
      const place =
        W < WIDE
          ? {
              top: `${top}px`,
              marginTop: '0',
              bottom: 'auto',
              left: 'auto',
              right: '16px',
              width: `${Math.min(W - 32, 460, Math.max(W * 0.62, room / shape))}px`,
              maxWidth: 'none',
            }
          : {
              top: '',
              marginTop: '',
              bottom: '',
              left: '',
              right: '',
              width: `${Math.min(0.42 * W, 480, (0.72 * H - 24) / shape)}px`,
              maxWidth: '',
            };
      Object.assign(exhibit.style, place);
    });
  }

  // Drawn in real pixels, so the string keeps an even thickness on every screen.
  function layString() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const at = (x, y) => `${x * W} ${y * H}`;
    string.ownerSVGElement.setAttribute('viewBox', `0 0 ${W} ${H}`);
    string.setAttribute('d', `M${at(0.18, 0.783)} C${at(0.42, 0.933)} ${at(0.89, 0.067)} ${at(0.86, 1)}`);
    stringLength = readyLine(string);
  }

  function draw(p) {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const view = { W, H, phone: W < PHONE };
    drawCaption(p, view);
    drawOpening(p, view);
    drawCode(p, view);
    drawDetails(p, view);
    drawSeesawAndChart(p);
    drawNight(p, view);
    drawBackground(p, view);
    drawLine(string, stringLength, seg(p, 0.9, 0.99));
    eyes.setAttribute('transform', p < 0.12 ? '' : p < 0.37 ? 'translate(1 -2)' : 'translate(4 0)');
  }

  function drawCaption(p, { phone }) {
    const i = indexAt(chapters, p);
    const chapter = chapters[i];
    const opening = i === 0;

    if (i !== shown) {
      shown = i;
      kicker.textContent = chapter.kicker;
      setWords(title, chapter.title);
      body.innerHTML = chapter.body;
      role.textContent = chapter.role ?? '';
      placeExhibits();
    }

    const read = opening ? 1 : seg(p, chapter.at, chapters[i + 1]?.at ?? 1);
    lightWords(title, read, 3.2);
    kicker.style.opacity = opening ? 1 : seg(read, 0, 0.08);
    body.style.opacity = opening ? 1 : seg(read, 0.28, 0.42);
    role.style.opacity = phone ? 1 - seg(p, 0.03, 0.06) : 1;

    caption.classList.toggle('is-opening', phone && opening);
    const line = phone && opening ? PHONE_GREETING : chapter.kicker;
    if (kicker.textContent !== line) kicker.textContent = line;
  }

  // The letters of the name drop away and Wiam steps aside.
  function drawOpening(p, { W, H, phone }) {
    hint.style.opacity = intro.style.opacity = 1 - seg(p, 0, 0.03);

    const drop = phone ? H : (H - name.offsetTop) * 1.15;
    letters.forEach((letter, i) => {
      const t = seg(p, 0.05 + i * 0.008, 0.11 + i * 0.008);
      letter.style.transform = `translateY(${t * drop}px) rotate(${t * (i % 2 ? 14 : -10)}deg)`;
    });

    const aside = ease(seg(p, 0.07, 0.13));
    const width = portrait.offsetWidth;
    const small = phone ? 0.5 : 0.62;
    const from = W / 2 - width / 2;
    const to = (phone ? 4 : Math.max(16, W * 0.04)) - (width * (1 - small)) / 2;
    portrait.style.transform = `translate(${mix(from, to, aside)}px,0) scale(${mix(1, small, aside)})`;
  }

  // Sheets of code rain down, get stamped, then all but one are swept away.
  function drawCode(p, { W, H, phone }) {
    const grow = ease(seg(p, 0.355, 0.39));
    const swept = ease(seg(p, 0.35, 0.385));

    sheets.forEach((sheet, i) => {
      const { x, y, tilt } = codeSheets[i];
      const land = ease(seg(p, 0.13 + i * 0.011, 0.19 + i * 0.011));
      const px = ((phone ? x - 20 : x) * W) / 100;
      const py = mix(-H * 0.9, (y * H) / 100 + (phone ? H * 0.26 : 0), land);

      if (i === HERO_SHEET) {
        const sx = mix(1, detail.offsetWidth / sheet.offsetWidth, grow);
        const sy = mix(1, detail.offsetHeight / sheet.offsetHeight, grow);
        sheet.firstChild.style.opacity = 1 - clamp(grow / 0.2);
        sheet.style.zIndex = grow > 0.3 ? 9 : '';
        sheet.style.opacity = land * (1 - seg(p, 0.39, 0.4));
        sheet.style.transformOrigin = '0 0';
        sheet.style.transform =
          `translate(${mix(px, detail.offsetLeft, grow)}px,${mix(py, detail.offsetTop, grow)}px) ` +
          `rotate(${mix(tilt, 0, grow)}deg) scale(${sx},${sy})`;
      } else {
        sheet.style.opacity = land;
        sheet.style.transform =
          `translate(${px - swept * W * 1.1}px,${py + swept * H * 0.3}px) rotate(${tilt - swept * 70}deg)`;
      }
    });

    counter.style.opacity = between(p, 0.14, 0.27);
    counter.textContent = `lines generated: ${Math.round(FINAL_LINE_COUNT * seg(p, 0.13, 0.25)).toLocaleString('en')}`;

    const hit = seg(p, 0.29, 0.31);
    stamp.style.opacity = hit;
    stamp.style.transform =
      `translate(calc(-50% - ${swept * W * 1.1}px),-50%) rotate(${-12 - swept * 60}deg) scale(${mix(2.6, 1, ease(hit))})`;
  }

  // The button gets nudged into place, then the avatar swallows the screen.
  function drawDetails(p, { W, H }) {
    detail.style.opacity = p >= 0.39 && p < 0.53 ? 1 : 0;
    const off = 1 - ease(seg(p, 0.41, 0.445));
    button.setAttribute('transform', `translate(${off * 18} ${off * -10}) rotate(${off * -4} 160 290)`);
    scribbles.forEach(({ line, length }, i) => drawLine(line, length, seg(p, 0.445 + i * 0.01, 0.46 + i * 0.01)));
    detailNote.style.opacity = seg(p, 0.46, 0.47);

    const swallow = seg(p, 0.47, 0.505);
    if (swallow === 0 || p >= 0.535) {
      zoom.style.opacity = 0;
      return;
    }
    const from = avatar.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const x = from.left - box.left + from.width / 2;
    const y = from.top - box.top + from.height / 2;
    const size = mix(from.width, 2 * reach(x, y, W, H), ease(swallow));
    zoom.style.opacity = 1;
    zoom.style.transformOrigin = '0 0';
    zoom.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${size / 100})`;
  }

  // The seesaw drops in, settles, and turns over into the chart.
  function drawSeesawAndChart(p) {
    const drop = seg(p, 0.508, 0.555);
    const turnAway = seg(p, 0.6, 0.615);
    const turnIn = seg(p, 0.615, 0.63);
    const swing = Math.sin(drop * Math.PI * 3) * (1 - drop) * 10;
    seesaw.style.opacity = p >= 0.508 && p < 0.615 ? 1 : 0;
    seesaw.style.transform =
      `perspective(900px) translateY(${(1 - ease(drop)) * -110}vh) rotate(${swing}deg) rotateY(${turnAway * 90}deg)`;

    const settle = seg(p, 0.55, 0.6);
    plank.setAttribute('transform', `rotate(${Math.sin(settle * Math.PI * 3) * (1 - settle) * 14} 180 246)`);
    verdict.textContent = SEESAW_VERDICTS[settle < 0.33 ? 0 : settle < 0.66 ? 1 : 2];

    const fall = seg(p, 0.73, 0.77);
    chart.style.opacity = p >= 0.615 && p < 0.77 ? 1 : 0;
    chart.style.transform =
      `perspective(900px) rotateY(${(turnIn - 1) * 90}deg) translateY(${ease(fall) * 110}vh) rotate(${fall * 24}deg)`;
    drawLine(chartLine, chartLength, seg(p, 0.64, 0.71));
    chartLabels.forEach((label, i) => (label.style.opacity = seg(p, 0.65 + i * 0.02, 0.67 + i * 0.02)));
  }

  function drawNight(p, { W, H }) {
    night.style.opacity = p > 0.73 && p < 0.9 ? 1 : 0;
    const rise = 1 - ease(seg(p, 0.73, 0.78)) + ease(seg(p, 0.865, 0.895)) * 1.3;
    moon.style.transform = `translateY(${rise * H * 0.7}px)`;
    slips.forEach(({ slip, tilt }, i) => {
      const land = ease(seg(p, 0.77 + i * 0.02, 0.8 + i * 0.02));
      const leave = ease(seg(p, 0.87, 0.9));
      slip.style.opacity = land;
      slip.style.transform =
        `translate(${leave * W * 0.6}px,${(1 - land) * -H * 0.5}px) rotate(${tilt + (1 - land) * 30 + leave * 20}deg)`;
    });
  }

  function drawBackground(p, { phone }) {
    const dark = seg(p, 0.73, 0.76) * (1 - seg(p, 0.87, 0.9));
    const last = p > 0.88;
    const teal = last ? 1 : p >= 0.505 ? 1 - seg(p, 0.6, 0.625) : 0;
    const clay = phone ? 1 - seg(p, 0.03, 0.1) : 0;

    let color = blend('var(--teal)', teal, 'var(--cream)');
    if (dark > 0) color = blend('var(--ink)', dark, last ? 'var(--teal)' : 'var(--cream)');
    if (clay > 0) color = blend('var(--clay)', clay, color);

    stage.classList.toggle('dark', dark > 0.5);
    // phones colour the section itself, so it also fills in behind the browser's bars
    stage.style.background = phone ? '' : color;
    el.style.backgroundColor = phone ? color : '';
  }

  function still() {
    draw(0);
    if (el.querySelector('.story-text')) return;
    const text = chapters
      .slice(1, -1)
      .map((chapter) => `<div><h2>${chapter.title}</h2><p>${chapter.body}</p></div>`)
      .join('');
    el.insertAdjacentHTML('beforeend', `<div class="story-text">${text}</div>`);
  }

  return { el, stage, layout, draw, still };
}
