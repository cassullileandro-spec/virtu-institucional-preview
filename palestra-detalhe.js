document.querySelectorAll('[data-talk-carousel]').forEach(carousel => {
  const track = carousel.querySelector('.talk-track');
  const controls = carousel.querySelector('.talk-controls');
  const previous = controls?.querySelector('[data-step="-1"]');
  const next = controls?.querySelector('[data-step="1"]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let automatic = carousel.hasAttribute('data-autoplay');

  function syncControls() {
    if (!controls) return;

    const end = track.scrollWidth - track.clientWidth;
    controls.hidden = end < 2;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = end - track.scrollLeft < 2;
  }

  function move(direction) {
    const [first, second] = track.children;
    const step = second.offsetLeft - first.offsetLeft;
    track.scrollBy({
      left: step * direction,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  controls?.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;

    automatic = false;
    move(Number(button.dataset.step));
  });

  if (controls) {
    track.addEventListener('scroll', syncControls, { passive: true });
    new ResizeObserver(syncControls).observe(track);
    syncControls();
  }

  if (automatic) {
    let timer;
    track.addEventListener('pointerdown', () => { automatic = false; });
    track.addEventListener('wheel', event => {
      if (event.deltaX || event.shiftKey) automatic = false;
    }, { passive: true });
    track.addEventListener('keydown', () => { automatic = false; });

    new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry.isIntersecting || !automatic) return;

      timer = setInterval(() => {
        if (!automatic) {
          clearInterval(timer);
          return;
        }
        if (reducedMotion.matches || document.hidden || controls?.hidden ||
            carousel.matches(':hover, :focus-within')) return;

        const end = track.scrollWidth - track.clientWidth;
        if (end < 2) return;

        if (end - track.scrollLeft < 2) track.scrollTo({ left: 0, behavior: 'instant' });
        else move(1);
      }, 4000);
    }, { threshold: .45 }).observe(track);
  }
});
