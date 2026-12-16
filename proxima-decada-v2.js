/* A PRÓXIMA DÉCADA v2 · (1) abas de setor trocam o grupo de logos · (2) trilho 01–07 dos slides · (3) botão de WhatsApp sai da frente do conteúdo. Sem texto novo. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* 1) abas de setor */
  const abas = [...document.querySelectorAll('.pd-abas .pd-aba')];
  const atual = document.querySelector('.pd-atual');
  const escolhe = (aba, foco) => {
    abas.forEach(a => {
      const on = a === aba;
      a.setAttribute('aria-selected', on ? 'true' : 'false');
      a.tabIndex = on ? 0 : -1;
      const painel = document.getElementById(a.getAttribute('aria-controls'));
      if (painel) painel.hidden = !on;
    });
    if (atual) atual.textContent = aba.textContent.trim();
    if (foco) aba.focus();
  };
  abas.forEach((a, i) => {
    a.addEventListener('click', () => escolhe(a));
    a.addEventListener('keydown', e => {
      const k = e.key;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(k)) return;
      e.preventDefault();
      const n = k === 'Home' ? 0 : k === 'End' ? abas.length - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
      escolhe(abas[n], true);
    });
  });

  /* 2) slides dos módulos + trilho */
  const pista = document.querySelector('.pd-pista');
  const itens = [...document.querySelectorAll('.pd-trilho-i')];
  if (pista && itens.length) {
    const slides = [...pista.querySelectorAll('.pd-slide')];
    const marca = n => itens.forEach((b, i) => { b.classList.toggle('on', i === n); b.toggleAttribute('aria-current', i === n); });
    itens.forEach((b, i) => b.addEventListener('click', () => {
      pista.scrollTo({left: slides[i].offsetLeft, behavior: reduce.matches ? 'auto' : 'smooth'});
      marca(i);
    }));
    let tick = 0;
    pista.addEventListener('scroll', () => {
      cancelAnimationFrame(tick);
      tick = requestAnimationFrame(() => marca(Math.max(0, Math.min(slides.length - 1, Math.round(pista.scrollLeft / pista.clientWidth)))));
    }, {passive: true});
    marca(0);
  }

  /* 3) botão de WhatsApp: some enquanto estiver por cima de texto, botão, campo ou vídeo; volta quando o espaço está livre.
        Zonas inteiras sem botão: faixa de autores (texto que corre) e o nome gigante de "Quem é". */
  const wa = document.querySelector('.pd-wa');
  if (!wa) return;
  const ZONAS = '.pd-autores,.ed-signature';
  const CTRL = 'a[href],button,input,select,textarea,video,summary';
  const visivel = el => el.checkVisibility ? el.checkVisibility({checkOpacity: true, visibilityProperty: true}) : el.getClientRects().length > 0;
  const bate = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  let textos = [], ctrls = [], zonas = [], pronto = false;
  const indexa = () => {
    textos = []; ctrls = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => /\S/.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('script,style,dialog:not([open]),[hidden],[aria-hidden="true"],.pd-wa,.pd-autores,.ed-signature,.pd-big') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    while (w.nextNode()) textos.push(w.currentNode);
    ctrls = [...document.querySelectorAll(CTRL)].filter(el => !el.closest('.pd-wa,[hidden],dialog:not([open]),.ed-signature,.pd-autores') && !el.matches('.skip-link'));
    zonas = [...document.querySelectorAll(ZONAS)];
    pronto = true;
  };
  const cobre = () => {
    const r = wa.getBoundingClientRect();
    const box = {left: r.left - 6, right: r.right + 6, top: r.top - 6, bottom: r.bottom + 6};
    if (box.bottom < 0 || box.top > innerHeight) return false;
    for (const z of zonas) if (bate(box, z.getBoundingClientRect())) return true;
    for (const el of ctrls) {
      const c = el.getBoundingClientRect();
      if (c.width && c.height && bate(box, c) && visivel(el)) return true;
    }
    const rg = document.createRange();
    for (const n of textos) {
      const pai = n.parentElement.getBoundingClientRect();
      if (!bate(box, pai)) continue;
      if (!visivel(n.parentElement)) continue;
      rg.selectNodeContents(n);
      for (const l of rg.getClientRects()) if (l.width > 1 && bate(box, l)) return true;
    }
    return false;
  };
  let busy = 0, tempo = 0;
  const confere = () => {
    busy = 0;
    if (!pronto) indexa();
    if (wa.matches(':focus-within')) { wa.classList.remove('is-away'); return; }
    wa.classList.toggle('is-away', cobre());
  };
  const agenda = () => { if (!busy) busy = requestAnimationFrame(confere); };
  addEventListener('scroll', agenda, {passive: true});
  addEventListener('resize', () => { pronto = false; agenda(); });
  document.addEventListener('toggle', () => { pronto = false; agenda(); }, true);
  const inicia = () => { indexa(); confere(); tempo = setInterval(agenda, 400); };
  if (document.readyState === 'complete') inicia(); else addEventListener('load', inicia);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { pronto = false; agenda(); });
})();

/* botão fixo do topo: recolhe ao rolar para baixo, volta ao rolar para cima */
(() => {
  const cab = document.querySelector('.pd-header');
  if (!cab) return;
  let ultimo = scrollY, busy = 0;
  const confere = () => {
    busy = 0;
    const y = scrollY, d = y - ultimo;
    if (y < 80 || d < -6) cab.classList.remove('pd-recolhe');
    else if (d > 6) cab.classList.add('pd-recolhe');
    if (Math.abs(d) > 6) ultimo = y;
  };
  addEventListener('scroll', () => { if (!busy) busy = requestAnimationFrame(confere); }, {passive: true});
})();
