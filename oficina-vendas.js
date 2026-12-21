(() => {
  const track = document.querySelector('.sh-topics');
  const controls = document.querySelector('.sh-carousel-controls');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (track && controls) {
    const previous = controls.querySelector('[data-sh-prev]');
    const next = controls.querySelector('[data-sh-next]');
    const cards = [...track.children];
    const refresh = () => {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    };
    const move = direction => {
      const distance = cards[1].offsetLeft - cards[0].offsetLeft;
      track.scrollBy({ left: direction * distance, behavior: motion.matches ? 'auto' : 'smooth' });
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', refresh, { passive: true });
    new ResizeObserver(refresh).observe(track);
    track.addEventListener('toggle', event => {
      if (!event.target.matches('.sh-topic-details[open]')) return;
      const card = event.target.closest('.sh-topic');
      const bounds = card.getBoundingClientRect();
      const viewport = track.getBoundingClientRect();
      if (bounds.left < viewport.left || bounds.right > viewport.right) {
        track.scrollBy({ left: bounds.left - viewport.left, behavior: motion.matches ? 'auto' : 'smooth' });
      }
    }, true);
    controls.hidden = false;
    refresh();
  }

})();
