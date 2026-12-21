// Reproduz o mesmo avanço da linha em qualquer timeline da Virtù.
(() => {
  const timelines = document.querySelectorAll('.virtu-timeline');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!timelines.length || !('IntersectionObserver' in window)) return;

  const observers = [];
  const configure = () => {
    observers.forEach(observer => observer.disconnect());
    observers.length = 0;
    timelines.forEach(timeline => {
      const steps = [...timeline.children];
      steps.forEach(step => {
        step.style.removeProperty('--timeline-progress');
        step.style.removeProperty('--timeline-delay');
      });
      if (motion.matches) return;
      steps.forEach(step => step.style.setProperty('--timeline-progress', '0'));
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const index = steps.indexOf(entry.target);
          steps.slice(0, index + 1).forEach((step, i) => {
            step.style.setProperty('--timeline-delay', `${i * 120}ms`);
            step.style.setProperty('--timeline-progress', '1');
            observer.unobserve(step);
          });
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
      steps.forEach(step => observer.observe(step));
      observers.push(observer);
    });
  };
  motion.addEventListener('change', configure);
  configure();
})();
