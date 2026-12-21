/* Virtù web motion — editorial reveals, interaction feedback and dialog choreography. */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const review = new URLSearchParams(location.search).get('grid') === '1';
  const easeOut = 'cubic-bezier(.16, 1, .3, 1)';
  const easeIn = 'cubic-bezier(.4, 0, 1, 1)';
  const animated = new Set();
  const dialogs = new WeakMap();
  let observer;
  const seen = new WeakSet();

  const root = document.documentElement;
  let lastY = window.scrollY;
  let idleTimer;
  function markScrolling() {
    if (!root.classList.contains('virtu-scrolling')) {
      root.classList.add('virtu-scrolling');
      document.dispatchEvent(new Event('virtu:scroll-start'));
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      root.classList.remove('virtu-scrolling');
      document.dispatchEvent(new Event('virtu:scroll-idle'));
    }, 240);
  }
  addEventListener('scroll', () => {
    if (scrollY === lastY) return;
    lastY = scrollY;
    markScrolling();
  }, {passive:true});
  addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) markScrolling();
  }, {passive:true});
  addEventListener('touchmove', markScrolling, {passive:true});

  function registerMarquees() {
    if (!('IntersectionObserver' in window)) return;
    const tracks = document.querySelectorAll('.home-clients-track,.sh-photo-track,.phd-gallery-track,.vg-gallery-track,.mt-gallery-track,.ed-photo-track');
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => target.toggleAttribute('data-virtu-offscreen', !isIntersecting));
    }, {rootMargin:'100px'});
    tracks.forEach(track => {
      track.setAttribute('data-virtu-offscreen','');
      visibility.observe(track);
    });
  }

  const enabled = () => !reduced.matches && !review && typeof Element.prototype.animate === 'function';

  function play(element, frames, options) {
    const animation = element.animate(frames, options);
    const record = { element, animation };
    animated.add(record);
    const release = () => animated.delete(record);
    animation.addEventListener('finish', release, { once: true });
    animation.addEventListener('cancel', release, { once: true });
    return animation;
  }

  function cancelDialog(dialog) {
    const previous = dialogs.get(dialog);
    if (!previous) return;
    for (const animation of previous) animation.cancel();
    dialogs.delete(dialog);
  }

  function openDialog(dialog, isMenu) {
    if (!enabled()) return;
    cancelDialog(dialog);
    const drawer = isMenu && mobile.matches;
    const travel = drawer ? '100% 0' : '0 18px';
    dialog.toggleAttribute('data-motion-drawer', drawer);
    const animations = [play(dialog, [
      { translate: travel, opacity: drawer ? 1 : .25 },
      { translate: '0 0', opacity: 1 },
    ], { duration: drawer ? 450 : 340, easing: easeOut })];

    if (isMenu) {
      const links = dialog.querySelectorAll('.menu-main a, .menu-side > a');
      links.forEach((link, index) => {
        animations.push(play(link, [
          { translate: drawer ? '15px 0' : '0 12px', opacity: .15 },
          { translate: '0 0', opacity: 1 },
        ], { duration: 390, delay: 90 + Math.min(index, 8) * 32, easing: easeOut, fill: 'backwards' }));
      });
    }
    dialogs.set(dialog, animations);
  }

  function closeDialog(dialog, isMenu) {
    if (!dialog.open || dialog.hasAttribute('data-motion-closing')) return;
    if (!enabled()) { cancelDialog(dialog); dialog.close(); return; }
    const computed = getComputedStyle(dialog);
    const start = { translate: computed.translate === 'none' ? '0 0' : computed.translate, opacity: computed.opacity };
    cancelDialog(dialog);
    dialog.setAttribute('data-motion-closing', '');
    const drawer = isMenu && mobile.matches;
    const animation = play(dialog, [start, {
      translate: drawer ? '100% 0' : '0 12px',
      opacity: drawer ? 1 : 0,
    }], { duration: drawer ? 250 : 190, easing: easeIn });
    const complete = () => {
      if (!dialog.hasAttribute('data-motion-closing')) return;
      dialog.removeAttribute('data-motion-closing');
      if (dialog.open) dialog.close();
    };
    animation.addEventListener('finish', complete, { once: true });
    animation.addEventListener('cancel', complete, { once: true });
    dialogs.set(dialog, [animation]);
  }

  window.VirtuMotion = { openDialog, closeDialog, cancelDialog };

  // The same prepared, one-time editorial reveal drives all page text.
  const homeSelector = [
    '.in-deck h2', '.in-deck-corpo > p', '.in-deck-corpo > a',
    '.home-clients-heading > h2', '.home-clients-heading > p',
    '.in-dores h2', '.in-dores-lista > li', '.in-dores .ed-link',
    '.in-solucoes-intro h2', '.vd-passage dl > div',
    '.virtu-bio__copy > p', '.virtu-bio__title', '.virtu-bio__cta',
    '.in-depo h2', '.in-depo .in-citacao', '.formulario-copy > h2',
    '.formulario-copy > p', '.in-faq h2',
  ].join(',');
  const cardSelector = [
    '.vi-feature', '.vi-value', '.vi-service-link', '.vi-pillar-card', '.em-card',
    '.palestra-conteudo__card', '.pd-slide', '.pd-fcards .ed-fcard', '.talk-topic',
    '.mt-pillar', '.mt-topic', '.mt-format', '.mt-audience article',
    '.sh-pillar', '.sh-topic', '.sh-audience-card', '.sh-farm-step',
    '.vg-objectives article', '.vg-process-card', '.vg-audience article', '.vg-metrics article',
    '.phd-pillar', '.phd-topic', '.phd-audience article',
    '.mv-module', '.mv-audience-list li', '.pd-depo-card', '.pd-grade .ed-ev',
    '.virtu-timeline__copy', '.process-grid > *', '.approved-stack > *',
  ].join(',');
  const actionGroups = '.pd-acoes-editorial,.mv-actions,.sh-actions,.mt-actions,.vg-actions,.phd-actions,.talk-actions,.talk-hero-actions,.em-hero-actions,.pal-video-acoes,.vi-actions,.pl-ix-acts,.pd-hero-acoes';
  const textSelector = 'h1,h2,h3,p,.t-eyebrow,.t-subtitle,.ed-label,.talk-label,.pd-hero-autora,.pd-hero-chamada,a.t-button,a.button,a.sb-btn,a.ed-link,a.vi-button,a.talk-button,a.phd-btn,a.vg-btn';
  const skip = '[hidden],[aria-hidden="true"],.sr-only,.ct-sr,.t-art,dialog,form,.t-faq__q,.ed-h-em,.ed-typed,.ed-word-in,.ed-word,.ed-line-in';
  const imageSelector = '.vi-culture-picture,.vi-manifesto-photos,.vi-career-application-image,.vi-quote-editorial-image,.mv-study-art,.phd-scenario-art,.phd-delivery-art,.vg-scenario-art,.vg-delivery-art,.pd-experiencia-figura,.talk-experience-media';
  const facts = '.mv-facts-grid,.sh-facts,.mt-facts,.vg-facts,.phd-facts,.talk-numbers dl > div,.pd-numeros dl > div,.vi-stats-grid > div';
  const registered = new Map();
  const reveals = new Map();
  const revealEase = 'cubic-bezier(.18, .75, .25, 1)';

  function settle(element) {
    const animation = reveals.get(element);
    if (animation) { reveals.delete(element); animation.cancel(); }
    observer?.unobserve(element);
    seen.add(element);
    element.dataset.virtuMotionState = 'complete';
  }

  function reveal(element) {
    observer?.unobserve(element);
    if (!enabled() || document.hidden || element.matches(':focus-within')) { settle(element); return; }
    const {role, delay, opacity} = registered.get(element);
    const distance = role === 'heading' ? 34 : role === 'image' ? 16 : 24;
    const animation = play(element, [
      {opacity: role === 'image' ? .55 : 0, translate: `0 ${distance}px`},
      {opacity, translate: '0 0'},
    ], {duration: role === 'heading' || role === 'image' ? 760 : 620, delay, easing: revealEase, fill: 'backwards'});
    reveals.set(element, animation);
    element.dataset.virtuMotionState = 'running';
    animation.addEventListener('finish', () => {
      reveals.delete(element);
      seen.add(element);
      element.dataset.virtuMotionState = 'complete';
    }, {once:true});
  }

  function registerMotion() {
    if (observer || !enabled() || !('IntersectionObserver' in window)) return;
    const main = document.querySelector('main');
    if (!main) return;
    const home = main.matches('.in-home');
    const hero = main.querySelector('h1');
    const heroArea = hero?.closest('[data-ui-section="hero"],#inicio,section');
    const freshHero = !home && scrollY < 8 && (!location.hash || location.hash === '#inicio');
    const candidates = new Map();

    function add(element, role) {
      if (!element || seen.has(element) || candidates.has(element) || element.closest(skip)) return;
      if (element.closest('.ed-depo-videos,.ed-strip-track,.home-clients-track,[data-album]')) return;
      for (let parent = element.parentElement; parent && parent !== main; parent = parent.parentElement) {
        if (candidates.has(parent)) return;
      }
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2 || style.display === 'none' || style.visibility === 'hidden' || ['absolute','fixed'].includes(style.position)) return;
      if (Number(style.opacity) < .74) return;
      candidates.set(element, {role, opacity: Number(style.opacity)});
    }

    if (home) {
      main.querySelectorAll(homeSelector).forEach(element => add(element, element.matches('h2,.vd-passage dl > div:first-child') ? 'heading' : 'copy'));
    } else {
      const proxima = !!main.querySelector('.pd-hero-video');
      main.querySelectorAll(cardSelector).forEach(element => {
        if (proxima && element.matches('.ed-ev,.ed-fcard')) return;
        add(element,'card');
      });
      main.querySelectorAll('.home-clients-heading.is-typing').forEach(element => add(element,'heading'));
      main.querySelectorAll(actionGroups).forEach(element => add(element,'copy'));
      main.querySelectorAll(facts).forEach(element => add(element,'metric'));
      main.querySelectorAll(textSelector).forEach(element => add(element, element.matches('h1,h2,h3') ? 'heading' : 'copy'));
      main.querySelectorAll(imageSelector).forEach(element => add(element,'image'));
    }

    // The observer never sends an already visible heading backwards to its starting position.
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
    }, {rootMargin: '0px 0px -2% 0px', threshold: 0});

    for (const [element, config] of candidates) {
      const siblings = [...element.parentElement.children].filter(node => candidates.has(node));
      const delay = Math.max(0, Math.min(siblings.indexOf(element), 3) * 55);
      registered.set(element, {...config, delay});
      element.dataset.virtuMotion = config.role;
      const visible = element.getBoundingClientRect().top < innerHeight - 8;
      if (visible && !(freshHero && heroArea?.contains(element) && ['heading','copy','metric'].includes(config.role))) {
        settle(element);
      } else {
        element.dataset.virtuMotionState = 'waiting';
        if (visible) reveal(element);
        else observer.observe(element);
      }
    }
  }

  function stopMotion() {
    observer?.disconnect();
    observer = undefined;
    [...animated].forEach(({animation}) => animation.cancel());
    registered.forEach((_, element) => {
      element.removeAttribute('data-virtu-motion-state');
      element.removeAttribute('data-virtu-motion');
    });
    registered.clear();
    reveals.clear();
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) stopMotion();
    else registerMotion();
  });
  document.addEventListener('focusin', event => {
    const element = event.target.closest('[data-virtu-motion-state="waiting"],[data-virtu-motion-state="running"]');
    if (element) settle(element);
  });
  document.addEventListener('DOMContentLoaded', () => { registerMarquees(); registerMotion(); }, {once:true});
})();
