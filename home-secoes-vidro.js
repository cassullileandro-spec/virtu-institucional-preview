/* Entrance of the full-bleed cover artwork and the matching glass information band. */
(() => {
  const root = document.querySelector('.ed-vidro');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!root.matches('.in-solucoes')) {
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    root.classList.add('vd-js');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
    }), {threshold: .18});
    root.querySelectorAll('.vd-secao').forEach(section => observer.observe(section));
    return;
  }
  if (!window.gsap || !window.ScrollTrigger || new URLSearchParams(location.search).get('grid') === '1') return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const covers = [];
    root.querySelectorAll('.vd-secao').forEach(section => {
      const cover = section.querySelector('.vd-capa');
      const picture = cover.querySelector('picture');
      const light = document.createElement('span');
      light.className = 'vd-light';
      light.setAttribute('aria-hidden', 'true');
      cover.append(light);
      covers.push(light);
      gsap.timeline({scrollTrigger: {trigger: cover, start: 'top 94%', once: true},
        onStart: () => cover.dataset.homeCover = 'running',
        onComplete: () => cover.dataset.homeCover = 'complete'})
        .fromTo(picture, {opacity: .79}, {opacity: 1, duration: .9, ease:'power2.out', immediateRender: true}, 0)
        .fromTo(light, {opacity: .7, yPercent: 0}, {opacity: 0, yPercent: 22, duration: 1.05, ease: 'power2.out', immediateRender: false}, 0);
    });
    return () => covers.forEach(light => light.remove());
  });
})();
