// Navigation and scroll-driven entrance effects for the PHD page.
(() => {
  const page = document.querySelector('.page-phd');
  if (!page) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const track = page.querySelector('.phd-topic-track');
  const controls = page.querySelector('.phd-carousel-controls');
  if (track && controls) {
    const prev = controls.querySelector('[data-phd-prev]');
    const next = controls.querySelector('[data-phd-next]');
    const refresh = () => {
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    };
    const move = direction => {
      const first = track.children[0];
      const second = track.children[1];
      track.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft), behavior: motion.matches ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', refresh, { passive: true });
    new ResizeObserver(refresh).observe(track);
    controls.hidden = false;
    refresh();
  }
})();
