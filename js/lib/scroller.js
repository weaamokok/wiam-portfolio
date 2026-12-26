// Runs the scroll scenes.
//
// A scene is { el, stage, layout(), draw(p), still() }:
//   el      the tall section that gives the scene its scroll length
//   stage   the sticky part that stays on screen
//   layout  measures; called at the start, on resize and once fonts are in.
//           `force` is off for a resize, so a scene can skip one that changes nothing
//   draw    paints the scene at progress p, and only when p has changed
//   still   the one frame shown to people who ask for reduced motion

import { clamp } from './motion.js';
import { reducedMotion } from './dom.js';

const WHEEL_EASING = 0.24; // share of the remaining distance covered each frame

export class Scroller {
  constructor(scenes) {
    this.scenes = scenes.map((scene) => ({ scene, at: null }));
    // a mouse wheel moves in steps, so it is smoothed; touch already is
    this.smooth = matchMedia('(pointer: fine)').matches;
    this.eased = scrollY;
    this.queued = false;
  }

  start() {
    const still = reducedMotion();
    const refresh = (force) => {
      this.scenes.forEach(({ scene }) => scene.layout({ force }));
      if (still) this.scenes.forEach(({ scene }) => scene.still());
      else this.redraw();
    };

    refresh(true);
    document.fonts?.ready.then(() => refresh(true));
    addEventListener('resize', () => refresh(false));
    if (!still) addEventListener('scroll', () => this.queue(), { passive: true });
  }

  redraw() {
    this.scenes.forEach((entry) => (entry.at = null));
    this.queue();
  }

  queue() {
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(() => this.tick());
  }

  tick() {
    this.queued = false;
    const gap = scrollY - this.eased;
    const jump = !this.smooth || Math.abs(gap) < 0.5 || Math.abs(gap) > innerHeight * 2;
    this.eased = jump ? scrollY : this.eased + gap * WHEEL_EASING;

    this.scenes.forEach((entry) => {
      const p = this.progress(entry.scene);
      if (p === entry.at) return;
      entry.at = p;
      entry.scene.draw(p);
    });
    if (this.eased !== scrollY) this.queue();
  }

  progress({ el, stage }) {
    const { top, height } = el.getBoundingClientRect();
    return clamp((this.eased - scrollY - top) / Math.max(1, height - stage.clientHeight));
  }
}
