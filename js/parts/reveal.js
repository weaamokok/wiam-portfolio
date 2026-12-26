// Fades elements in the first time they are scrolled to.

export function revealOnScroll(elements) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-in');
        observer.unobserve(target);
      }),
    { threshold: 0.15 },
  );
  elements.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
