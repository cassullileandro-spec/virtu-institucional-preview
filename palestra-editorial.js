(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');

  document.querySelectorAll('[data-editorial-opening]').forEach(opening => {
    const video = opening.querySelector('.pd-opening-video');
    const frame = video.parentElement;
    let visible = false;

    function syncVideo() {
      if (!visible || document.hidden || reducedMotion.matches) {
        video.pause();
        if (reducedMotion.matches) frame.classList.remove('is-playing');
        return;
      }

      const source = mobile.matches ? video.dataset.mobileSrc : video.dataset.desktopSrc;
      const current = new URL(source, location.href).href;
      if (video.src !== current) {
        frame.classList.remove('is-playing');
        video.src = source;
      }
      if (video.paused) video.play().catch(() => {});
    }

    video.addEventListener('playing', () => {
      const revealFrame = () => { if (!video.paused && video.readyState >= 2) frame.classList.add('is-playing'); };
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(revealFrame);
      else revealFrame();
    });
    video.addEventListener('error', () => frame.classList.remove('is-playing'));
    reducedMotion.addEventListener('change', syncVideo);
    mobile.addEventListener('change', syncVideo);
    document.addEventListener('visibilitychange', syncVideo);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVideo();
    }).observe(opening);

    const numbers = opening.querySelector('.pd-opening-numeros');
    if (!window.gsap || reducedMotion.matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (reducedMotion.matches) return;

      const animation = gsap.matchMedia();
      animation.add('(prefers-reduced-motion: no-preference)', () => {
        const labels = [...numbers.querySelectorAll('dt')];
        const originals = labels.map(label => label.textContent.trim());
        const timeline = gsap.timeline();

        labels.forEach((label, index) => {
          const original = originals[index];
          const measure = document.createElement('span');
          const display = document.createElement('span');
          measure.className = 'ed-count-measure';
          measure.textContent = original;
          measure.setAttribute('aria-hidden', 'true');
          display.className = 'ed-count-display';
          display.textContent = original;
          display.setAttribute('aria-hidden', 'true');
          label.setAttribute('aria-label', original);
          label.replaceChildren(measure, display);
          timeline.fromTo(display, { y: 8, opacity: .85 }, {
            y: 0,
            opacity: 1,
            duration: .4,
            ease: 'power2.out',
          }, .075 * index);
        });

        return () => {
          timeline.kill();
          labels.forEach((label, index) => {
            label.textContent = originals[index];
            label.removeAttribute('aria-label');
          });
        };
      });
    }, { threshold: .35 });
    observer.observe(numbers);
  });

  document.querySelectorAll('[data-marquee]').forEach(track => {
    const items = [...track.children];
    const speed = Number(track.dataset.marquee);
    let cycle = 0;
    let visible = false;
    let manual = false;
    let animation = 0;
    let last = 0;
    let fraction = 0;

    function measure() {
      track.querySelectorAll('[data-marquee-copy]').forEach(item => item.remove());
      cycle = 0;
      if (reducedMotion.matches) return;

      const first = items[0].getBoundingClientRect();
      const lastItem = items.at(-1).getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      cycle = lastItem.right - first.left + gap;
      if (!cycle) return;

      const copies = Math.ceil((track.clientWidth + gap + 1) / cycle);
      const repeated = document.createDocumentFragment();
      for (let i = 0; i < copies; i++) {
        items.forEach(item => {
          const copy = item.cloneNode(true);
          copy.setAttribute('aria-hidden', 'true');
          copy.dataset.marqueeCopy = '';
          repeated.append(copy);
        });
      }
      track.append(repeated);
    }

    function canMove() {
      return cycle && visible && !manual && !document.hidden && !reducedMotion.matches &&
        !document.documentElement.classList.contains('virtu-scrolling') && !track.matches(':hover, :focus-within');
    }

    function advance(now) {
      animation = 0;
      if (!canMove()) {
        sync();
        return;
      }

      if (last) {
        fraction += Math.min(now - last, 64) * speed / 1000;
        const step = Math.floor(fraction);
        fraction -= step;
        if (step) track.scrollLeft = (track.scrollLeft + step) % cycle;
      }
      last = now;
      animation = requestAnimationFrame(advance);
    }

    function sync() {
      if (canMove()) {
        track.classList.add('is-auto-scrolling');
        if (!animation) animation = requestAnimationFrame(advance);
      } else {
        cancelAnimationFrame(animation);
        animation = 0;
        last = 0;
        track.classList.remove('is-auto-scrolling');
      }
    }

    function beginManual() {
      manual = true;
      sync();
    }

    track.addEventListener('pointerdown', beginManual, { passive: true });
    track.addEventListener('wheel', event => {
      if (event.deltaX || event.shiftKey) beginManual();
    }, { passive: true });
    track.addEventListener('keydown', beginManual);
    ['mouseenter', 'mouseleave', 'focusin', 'focusout'].forEach(event => {
      track.addEventListener(event, () => requestAnimationFrame(sync));
    });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('virtu:scroll-start', sync);
    document.addEventListener('virtu:scroll-idle', sync);
    reducedMotion.addEventListener('change', () => { measure(); sync(); });
    new ResizeObserver(() => { measure(); sync(); }).observe(track);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) manual = false;
      sync();
    }).observe(track);
  });
})();
