// Home institucional V1: derivado de home-editorial.js, sem o filme com som, álbuns, formulário e carrossel de eventos (seções que saíram da home).
'use strict';
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroFilm = home.querySelector('.ed-hero-film');
  let heroVisible = true;
  // Sem botão de pausa: o vídeo do hero toca sozinho; para só com prefers-reduced-motion, aba oculta ou hero fora da tela.
  const syncHero = () => {
    const paused = motion.matches || document.hidden || !heroVisible;
    if (paused) heroFilm.pause();
    else heroFilm.play().catch(() => {});
  };
  // Native autoplay can start after the observer has already paused an off-screen film.
  heroFilm.addEventListener('play', syncHero);
  motion.addEventListener('change', syncHero);
  document.addEventListener('visibilitychange', syncHero);
  new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; syncHero(); }).observe(home.querySelector('.ed-opening'));
  syncHero();

  const signature = home.querySelector('.ed-signature');
  let syncSignature = () => {};
  new IntersectionObserver(([entry]) => {
    signature.classList.toggle('is-visible', entry.isIntersecting);
    syncSignature();
  }).observe(signature);
  document.addEventListener('visibilitychange', () => {
    signature.classList.toggle('is-hidden', document.hidden);
    syncSignature();
  });

  // Trilhos do celular: rotulam a região, entram no teclado só quando rolam de verdade e mostram progresso e posição ("01 / 07").
  const rails = [...home.querySelectorAll('.ed-rail')].map(rail => {
    const meta = document.createElement('div');
    meta.className = 'ed-rail-meta';
    meta.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('div');
    bar.className = 'ed-rail-bar';
    bar.append(document.createElement('i'));
    const counter = document.createElement('span');
    counter.className = 'ed-rail-count';
    meta.append(bar, counter);
    rail.after(meta);
    const pad = n => String(n).padStart(2, '0');
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth, scrolls = max > 4;
      const thumb = bar.firstChild, kids = rail.children;
      thumb.style.width = (scrolls ? rail.clientWidth / rail.scrollWidth * 100 : 100) + '%';
      thumb.style.transform = `translateX(${scrolls ? rail.scrollLeft / max * (rail.scrollWidth / rail.clientWidth - 1) * 100 : 0}%)`;
      const step = kids.length > 1 ? kids[1].offsetLeft - kids[0].offsetLeft : 0;
      const index = scrolls && step ? Math.min(kids.length - 1, Math.round(rail.scrollLeft / step)) : 0;
      counter.textContent = `${pad(index + 1)} / ${pad(kids.length)}`;
      if (scrolls) { rail.tabIndex = 0; rail.setAttribute('role', 'region'); rail.setAttribute('aria-label', `${rail.dataset.rail} — deslize para ver mais`); }
      else { rail.removeAttribute('tabindex'); rail.removeAttribute('role'); rail.removeAttribute('aria-label'); }
    };
    rail.addEventListener('scroll', update, {passive:true});
    return update;
  });
  const updateRails = () => rails.forEach(update => update());
  addEventListener('resize', updateRails);
  updateRails();
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    home.querySelectorAll('.home-clients-heading').forEach(el => {
      gsap.from(el, {y:24, opacity:0, duration:.65, ease:'power3.out', scrollTrigger:{trigger:el, start:'top 92%', once:true}});
    });
    home.querySelectorAll('.ed-journeys summary').forEach(frame => {
      gsap.from(frame, {y:20, opacity:0, duration:.65, ease:'power3.out', scrollTrigger:{trigger:frame, start:'top 92%', once:true}});
    });
  });
  mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    if (!signature.querySelector('.ed-signature-marquee')) return; // Quem é com arte única: sem nome em carrossel
    const track = signature.querySelector('.ed-signature-marquee');
    signature.classList.add('is-scroll-driven');
    const drift = gsap.to(track, {xPercent:-50, duration:40, ease:'none', repeat:-1, paused:true});
    const scroll = ScrollTrigger.create({trigger:signature, start:'top bottom', end:'bottom top'});
    const followScroll = (_, delta) => {
      const target = 1 + Math.min(Math.abs(scroll.getVelocity()) / 1800, 1.8);
      drift.timeScale(drift.timeScale() + (target - drift.timeScale()) * (1 - Math.exp(-delta / 220)));
    };
    syncSignature = () => {
      const active = signature.classList.contains('is-visible') && !document.hidden;
      drift.paused(!active);
      gsap.ticker.remove(followScroll);
      if (active) gsap.ticker.add(followScroll);
      else drift.timeScale(1);
    };
    syncSignature();
    return () => {
      gsap.ticker.remove(followScroll);
      signature.classList.remove('is-scroll-driven');
      syncSignature = () => {};
    };
  });
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    if (!signature.querySelector('.ed-signature-marquee')) return; // Quem é com arte única: sem nome em carrossel
    const track = signature.querySelector('.ed-signature-marquee');
    const scene = signature.querySelector('.ed-signature-scenes img');
    const setX = gsap.quickSetter(track, 'x', 'px');
    const setScale = gsap.quickSetter(scene, 'scale');
    let target = 0, current = 0;
    const trigger = ScrollTrigger.create({trigger:signature, start:'top top', end:'bottom bottom', onUpdate:self => {
      target = self.progress;
    }});
    target = current = trigger.progress;
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth * .94);
    const tick = (_, delta) => {
      current += (target - current) * (1 - Math.exp(-delta / 200));
      setX((window.innerWidth - track.scrollWidth) / 2 + (.5 - current) * distance()); // centro do nome no centro do palco a meio da rolagem
      setScale(1 + .06 * current);
    };
    gsap.ticker.add(tick);
    tick(0, 1000);
    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      gsap.set([track, scene], {clearProps:'transform'});
    };
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const originals = [];
    home.querySelectorAll('.ed-wrap h2, .ed-vhead h2, .ed-journeys > h2').forEach(heading => {
      originals.push([heading, heading.innerHTML]);
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(node => {
        const fragment = document.createDocumentFragment();
        // Keep nonbreaking phrases together when creating word entrances.
        node.textContent.split(/([ \t\r\n]+)/).forEach(word => {
          if (!word.trim()) fragment.append(document.createTextNode(word));
          else {
            const span = document.createElement('span');
            span.className = 'ed-word';
            if (heading.hasAttribute('data-word-reveal')) span.textContent = word;
            else { span.classList.add('is-mask'); const inner = document.createElement('span'); inner.className = 'ed-word-in'; inner.textContent = word; span.append(inner); }
            fragment.append(span);
          }
        });
        node.replaceWith(fragment);
      });
      const reveal = heading.hasAttribute('data-word-reveal');
      if (reveal) gsap.from(heading.querySelectorAll('.ed-word'), {opacity:.25, stagger:.08, ease:'none', scrollTrigger:{trigger:heading, start:'top 85%', end:'bottom 60%', scrub:.5}});
      else gsap.from(heading.querySelectorAll('.ed-word-in'), {yPercent:105, duration:.9, stagger:.07, ease:'power4.out', scrollTrigger:{trigger:heading, start:'top 88%', once:true}});
    });
    return () => { originals.forEach(([heading, html]) => { heading.innerHTML = html; }); };
  });
  const initialHash = location.hash;
  let navigated = false;
  const noteNavigation = () => { navigated = true; };
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  if (initialHash) inputs.forEach(type => window.addEventListener(type, noteNavigation, {once:true, passive:true}));
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, {once:true}));
  Promise.all([document.fonts.ready, loaded]).then(() => {
    ScrollTrigger.refresh();
    // Font metrics can move a deep-linked section after the browser's initial jump.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (initialHash && !navigated && location.hash === initialHash) document.getElementById(initialHash.slice(1))?.scrollIntoView({behavior:'instant', block:'start'});
      inputs.forEach(type => window.removeEventListener(type, noteNavigation));
    }));
  });
})();
