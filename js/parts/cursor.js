// A square follows the mouse, and at the top of the page the drawing's eyes do too.

import { reducedMotion } from '../lib/dom.js';

const TRAIL = 0.18; // share of the remaining distance covered each frame
const LOOK = { x: 3, y: 2.5, range: 300 };

export function followCursor(eyes) {
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  document.body.append(dot);

  const mouse = { x: -100, y: -100 };
  const trail = { ...mouse };

  function lookAtMouse() {
    const box = eyes.getBoundingClientRect();
    const dx = mouse.x - (box.left + box.width / 2);
    const dy = mouse.y - (box.top + box.height / 2);
    const angle = Math.atan2(dy, dx);
    const far = Math.min(1, Math.hypot(dx, dy) / LOOK.range);
    eyes.setAttribute('transform', `translate(${Math.cos(angle) * LOOK.x * far} ${Math.sin(angle) * LOOK.y * far})`);
  }

  function follow() {
    trail.x += (mouse.x - trail.x) * TRAIL;
    trail.y += (mouse.y - trail.y) * TRAIL;
    dot.style.transform = `translate(${trail.x - dot.offsetWidth / 2}px,${trail.y - dot.offsetHeight / 2}px)`;
    if (!reducedMotion()) requestAnimationFrame(follow);
  }

  addEventListener(
    'pointermove',
    (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      dot.classList.add('on');
      dot.classList.toggle('big', Boolean(event.target.closest('a,button')));
      if (scrollY < innerHeight * 0.5) lookAtMouse();
    },
    { passive: true },
  );
  follow();
}
