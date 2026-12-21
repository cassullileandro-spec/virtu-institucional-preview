'use strict';
(() => {
  const home = document.querySelector('.editorial-home');
  if (!home) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = home.querySelector('.pd-hero-video');
  if (film) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
    }).observe(film);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) film.pause();
    });
  }
  const videos = [...home.querySelectorAll('video:not(.ed-hero-film)')];
  videos.forEach(video => video.addEventListener('play', () => {
    videos.forEach(other => { if (other !== video) other.pause(); });
  }));

  const albums = JSON.parse(home.querySelector('#home-album-data').textContent);
  const dialog = home.querySelector('#home-album');
  const strip = dialog.querySelector('.ed-faixa');
  const count = dialog.querySelector('.ed-cont');
  let total = 0;
  const index = () => Math.round(strip.scrollLeft / strip.clientWidth);
  const updateCount = () => { count.textContent = `${Math.min(total, index() + 1)} / ${total}`; };
  home.querySelectorAll('[data-album]').forEach(button => button.addEventListener('click', () => {
    const photos = albums[button.dataset.album];
    if (!photos?.length) return;
    dialog.querySelector('#album-title').textContent = button.dataset.nome;
    total = photos.length;
    strip.replaceChildren(...photos.map((src, i) => {
      const image = document.createElement('img');
      image.src = src;
      image.alt = `${button.dataset.nome} — foto ${i + 1}`;
      image.loading = i > 1 ? 'lazy' : 'eager';
      return image;
    }));
    openDialog(dialog, button);
    strip.scrollLeft = 0;
    updateCount();
  }));
  const move = step => strip.scrollTo({left: (index() + step) * strip.clientWidth, behavior: motion.matches ? 'instant' : 'smooth'});
  dialog.querySelector('.ed-ant').addEventListener('click', () => move(-1));
  dialog.querySelector('.ed-seg').addEventListener('click', () => move(1));
  strip.addEventListener('scroll', updateCount, {passive:true});
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  home.querySelectorAll('[data-format]').forEach(link => link.addEventListener('click', () => {
    home.querySelector('#formato').value = link.dataset.format;
  }));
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
  const moreEvents = home.querySelector('.ed-more-events') || document.createElement('button'); // A Próxima Década: a página mostra todos os eventos
  const eventsGrid = home.querySelector('.ed-gal');
  const colapsa = !!home.querySelector('.ed-more-events');
  moreEvents.hidden = false;
  if (colapsa) eventsGrid.classList.add('is-collapsed');
  moreEvents.addEventListener('click', () => {
    const expanded = moreEvents.getAttribute('aria-expanded') !== 'true';
    moreEvents.setAttribute('aria-expanded', String(expanded));
    eventsGrid.classList.toggle('is-collapsed', !expanded);
    if (expanded) [...eventsGrid.children].slice(6).forEach((card, i) => { card.classList.add('is-new'); card.style.animationDelay = `${i * 70}ms`; });
    else [...eventsGrid.children].forEach(card => card.classList.remove('is-new'));
    moreEvents.textContent = expanded ? 'Mostrar menos álbuns' : 'Ver todos os 11 álbuns';
    if (!expanded) home.querySelector('#eventos').scrollIntoView({behavior:'instant'});
    window.ScrollTrigger?.refresh();
  });

  home.querySelector('#proposal-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = `Olá! Quero solicitar uma proposta para uma palestra da Veridiana Cavalheri.\n\nNome: ${data.get('nome')}\nEmpresa: ${data.get('empresa')}\nE-mail: ${data.get('email')}\nWhatsApp: ${data.get('tel')}\nFormato: ${data.get('formato')}\nParticipantes: ${data.get('pessoas') || 'A definir'}\nData e cidade: ${data.get('data') || 'A definir'}`;
    const link = document.createElement('a');
    link.href = 'https://wa.me/5566996982504?text=' + encodeURIComponent(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Mensagem preparada — continuar no WhatsApp ↗';
    const status = home.querySelector('#ok');
    status.hidden = false;
    status.replaceChildren(link);
    link.click();
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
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
