// The header names the section on screen and steps aside while you read.

const TURN = 6; // px of scroll before a change of direction counts

export class Header {
  constructor(el, sections) {
    this.el = el;
    this.name = el.querySelector('.section-name');
    this.sections = sections;
    this.onScreen = new Set();
    this.current = null;
    this.lastY = scrollY;
  }

  /** `hides` is off for people who ask for reduced motion. */
  start({ hides }) {
    const middle = new IntersectionObserver((entries) => this.update(entries), { rootMargin: '-50% 0px -50% 0px' });
    this.sections.forEach((section) => middle.observe(section));
    if (hides) addEventListener('scroll', () => this.step(), { passive: true });
  }

  /** Scenes overlap at the handoffs, so the later one on screen gives the name. */
  update(entries) {
    entries.forEach(({ isIntersecting, target }) => this.onScreen[isIntersecting ? 'add' : 'delete'](target));
    const last = this.sections.findLast((section) => this.onScreen.has(section));
    if (!last || last === this.current) return;
    this.current = last;
    this.write();
    if (!this.isReading()) this.el.classList.remove('is-hidden');
  }

  /** For a scene that covers more than one subject. */
  rename(section, label) {
    if (section.dataset.label === label) return;
    section.dataset.label = label;
    if (section === this.current) this.write();
  }

  write() {
    const { label } = this.current.dataset;
    this.name.textContent = label ? `/ ${label}` : '';
  }

  /** Plain sections are for reading; scenes keep the header in view. */
  isReading() {
    return Boolean(this.current?.closest('.band'));
  }

  step() {
    const moved = scrollY - this.lastY;
    if (Math.abs(moved) <= TURN) return;
    this.el.classList.toggle('is-hidden', moved > 0 && this.isReading());
    this.lastY = scrollY;
  }
}
