(() => {
  const timeline = document.querySelector('.mv-fronts-timeline');
  if (!timeline) return;

  const steps = [...timeline.querySelectorAll('.mv-fronts-step')];
  const markers = steps.map(step => step.querySelector('.mv-fronts-marker'));
  const vertical = matchMedia('(max-width: 1000px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  let pending = false;

  function render() {
    pending = false;
    if (reduced.matches) {
      timeline.removeAttribute('data-animated');
      steps.forEach(step => {
        step.removeAttribute('data-active');
        step.style.removeProperty('--mv-segment-progress');
      });
      return;
    }

    const centers = markers.map(marker => {
      const bounds = marker.getBoundingClientRect();
      return bounds.top + bounds.height / 2;
    });
    const desktopProgress = clamp((innerHeight * .86 - centers[0]) / (innerHeight * .48)) * (steps.length - 1);
    const readingPoint = innerHeight * .72;

    timeline.setAttribute('data-animated', '');
    steps.forEach((step, index) => {
      const nextCenter = centers[index + 1];
      const active = vertical.matches ? centers[index] <= readingPoint : desktopProgress >= index && centers[0] <= innerHeight * .86;
      const progress = vertical.matches && nextCenter !== undefined
        ? clamp((readingPoint - centers[index]) / Math.max(nextCenter - centers[index], 1))
        : clamp(desktopProgress - index);
      step.toggleAttribute('data-active', active);
      step.style.setProperty('--mv-segment-progress', progress);
    });
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(render);
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  reduced.addEventListener('change', schedule);
  vertical.addEventListener('change', schedule);
  schedule();
})();
