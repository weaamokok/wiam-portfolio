// Small helpers for measuring and updating the page.

export const PHONE = 760; // narrower than this is a phone
export const WIDE = 900; // from here captions sit beside the art, not above it

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The section's sticky stage never moves; its centre and size are measured inside it. */
export function boxIn(stage, el) {
  const s = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    x: r.left + r.width / 2 - s.left,
    y: r.top + r.height / 2 - s.top,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
}

/** Radius that covers a w by h screen from the point x, y. */
export const reach = (x, y, w, h) => Math.hypot(Math.max(x, w - x), Math.max(y, h - y));

/** Screen height while a phone browser's bars are showing. */
export function smallScreenHeight() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:100vh;height:100svh;visibility:hidden';
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height;
}

/** Prepares a line to be drawn with drawLine, and returns its length. */
export function readyLine(path) {
  const length = path.getTotalLength();
  path.style.strokeDasharray = length;
  return length;
}

export const drawLine = (path, length, share) => {
  path.style.strokeDashoffset = length * (1 - share);
};

/** Splits a heading into words so they can light up one by one. */
export function setWords(heading, text) {
  heading.innerHTML = text.split(' ').map((word) => `<span class="word">${word}</span>`).join(' ');
}

/** share 1 lights every word; `pace` above 1 finishes early. */
export function lightWords(heading, share, pace) {
  const words = heading.querySelectorAll('.word');
  words.forEach((word, i) => word.classList.toggle('on', share * pace > i / words.length));
}
