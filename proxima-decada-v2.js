/* A Próxima Década: carrosséis de marcas e módulos, além do contato flutuante. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const marcas = document.querySelector('#logos-setores');
  if (marcas) {
    const grupo = marcas.querySelector('.home-clients-group');
    const repeticao = grupo.cloneNode(true);
    repeticao.setAttribute('aria-hidden', 'true');
    grupo.after(repeticao);

    let interacaoManual = false, visivel = false, quadro = 0, anterior = 0, restante = 0;
    const podeRolar = () => visivel && !interacaoManual && !reduce.matches && !document.hidden && !document.documentElement.classList.contains('virtu-scrolling') && !marcas.matches(':hover, :focus-within');
    let larguraGrupo = grupo.offsetWidth;
    new ResizeObserver(() => { larguraGrupo = grupo.offsetWidth; }).observe(grupo);
    const rolar = agora => {
      quadro = 0;
      if (!podeRolar()) return;
      if (anterior) {
        restante += Math.min(agora - anterior, 64) * .048;
        const passo = Math.floor(restante);
        if (passo && larguraGrupo) {
          marcas.scrollLeft = (marcas.scrollLeft + passo) % larguraGrupo;
          restante -= passo;
        }
      }
      anterior = agora;
      quadro = requestAnimationFrame(rolar);
    };
    const atualizar = () => {
      if (podeRolar()) {
        if (!quadro) quadro = requestAnimationFrame(rolar);
      } else {
        cancelAnimationFrame(quadro);
        quadro = 0;
        anterior = 0;
      }
    };
    marcas.addEventListener('pointerdown', () => {
      interacaoManual = true;
      atualizar();
    }, {passive: true});
    ['mouseenter', 'mouseleave', 'focusin', 'focusout'].forEach(evento => {
      marcas.addEventListener(evento, () => requestAnimationFrame(atualizar));
    });
    document.addEventListener('visibilitychange', atualizar);
    document.addEventListener('virtu:scroll-start', atualizar);
    document.addEventListener('virtu:scroll-idle', atualizar);
    reduce.addEventListener('change', atualizar);
    new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      if (!visivel) interacaoManual = false;
      atualizar();
    }).observe(marcas);
    atualizar();
  }

  /* Módulos: as setas usam o mesmo trilho do gesto de deslizar. */
  const pista = document.querySelector('.pd-pista');
  const controles = document.querySelector('.pd-modulos-controles');
  if (pista && controles) {
    const [primeiro, segundo] = pista.children;
    const [anterior, proximo] = controles.querySelectorAll('button');
    const atualizar = () => {
      anterior.disabled = pista.scrollLeft <= 1;
      proximo.disabled = pista.scrollLeft >= pista.scrollWidth - pista.clientWidth - 1;
    };
    const mover = direcao => {
      pista.scrollBy({
        left: direcao * (segundo.offsetLeft - primeiro.offsetLeft),
        behavior: reduce.matches ? 'auto' : 'smooth'
      });
    };
    anterior.addEventListener('click', () => mover(-1));
    proximo.addEventListener('click', () => mover(1));
    pista.addEventListener('scroll', atualizar, {passive:true});
    new ResizeObserver(atualizar).observe(pista);
    controles.hidden = false;
    atualizar();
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
