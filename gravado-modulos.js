(() => {
  const track = document.querySelector('#mv-modulos-pista');
  const controls = document.querySelector('.mv-curriculum-controls');
  if (!track || !controls) return;

  const cards = [...track.querySelectorAll('.mv-module')];
  const [previous, next] = controls.querySelectorAll('button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function refresh() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
  }

  function move(direction) {
    const distance = cards[1].offsetLeft - cards[0].offsetLeft;
    track.scrollBy({
      left: direction * distance,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', refresh, { passive: true });
  new ResizeObserver(refresh).observe(track);

  track.addEventListener('toggle', event => {
    const card = event.target;
    if (!card.matches('.mv-module[open]')) return;
    const bounds = card.getBoundingClientRect();
    const viewport = track.getBoundingClientRect();
    if (bounds.left < viewport.left || bounds.right > viewport.right) {
      track.scrollBy({
        left: bounds.left - viewport.left,
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    }
  }, true);

  controls.hidden = false;
  refresh();
})();
