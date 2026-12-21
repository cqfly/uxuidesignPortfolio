/* Site behaviour: 3D scenes, menu, sliders, scroll and hover animations. */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll progress ---------- */

  // 0 when the tracked part of the element reaches the bottom of the screen,
  // 1 when the element has left through the top. `offset` is how much of the
  // element must be visible before progress starts (0 = as soon as it enters).
  function progressOf(el, offset) {
    const box = el.getBoundingClientRect();
    const vh = innerHeight;
    const start = box.top + Math.min(box.height * offset, vh);
    const range = Math.max(vh + box.bottom - start, 1);
    return clamp((vh - start) / range, 0, 1);
  }

  // Value at `p` for keyframes like [[0, 0.5], [0.48, 1.5], [1, 1]].
  function at(frames, p) {
    if (p <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      const [p1, v1] = frames[i];
      const [p0, v0] = frames[i - 1];
      if (p <= p1) return v0 + (v1 - v0) * ((p - p0) / (p1 - p0));
    }
    return frames[frames.length - 1][1];
  }

  // Runs `draw(progress)` with a slight lag, so motion eases behind the scroll.
  const tracks = [];
  function track(read, draw) {
    const item = { read, draw, value: read() };
    draw(item.value);
    tracks.push(item);
  }
  gsap.ticker.add(() => {
    for (const t of tracks) {
      const target = t.read();
      if (Math.abs(target - t.value) < 0.0002) continue;
      t.value += (target - t.value) * (calm ? 1 : 0.12);
      t.draw(t.value);
    }
  });

  /* ---------- Scroll effects ---------- */

  if (!calm) {
    $$('[data-fx="scroll-pulse"]').forEach((el) => {
      // Measure the parent: the element itself changes size as it animates.
      const box = el.parentElement;
      track(() => progressOf(box, 0), (p) => {
        gsap.set(el, { scale: at([[0, 0.5], [0.48, 1.5], [1, 1]], p) });
      });
    });

    $$('[data-fx="about"]').forEach((el) => {
      const title = $('.heading-10.about-me', el);
      if (title) track(() => progressOf(el, 1), (p) => gsap.set(title, { y: at([[0, 187], [0.45, -111]], p) }));
    });

    $$('[data-fx="hero-grow"]').forEach((el) => {
      const scene = $('.spline-scene-14');
      if (scene) track(() => progressOf(el, 0), (p) => gsap.set(scene, { scale: at([[0, 1], [0.39, 1.5]], p) }));
    });
  }

  /* ---------- Animated text ---------- */

  // Scroll position where a heading plays: when it is 60% down the screen.
  // Headings on the first screen play at once, and ones near the end of the
  // page play before the scroll runs out, so none can stay hidden.
  function playPoint(el) {
    const top = el.getBoundingClientRect().top + scrollY;
    if (top < innerHeight) return -1;
    return Math.min(top - innerHeight * 0.6, ScrollTrigger.maxScroll(window) - 1);
  }

  function animateText() {
    if (!$('[text-split]') || !window.SplitType || calm) return;
    new SplitType('[text-split]', { types: 'words, chars', tagName: 'span' });

    const effects = {
      'words-slide-up': ['.word', { opacity: 0, yPercent: 100, duration: 0.5, ease: 'back.out(2)', stagger: { amount: 0.5 } }],
      'words-rotate-in': ['.word', { rotationX: -90, transformPerspective: 1000, duration: 0.6, ease: 'power2.out', stagger: { amount: 0.6 } }],
      'words-slide-from-right': ['.word', { opacity: 0, x: '1em', duration: 0.6, ease: 'power2.out', stagger: { amount: 0.2 } }],
      'letters-slide-up': ['.char', { yPercent: 100, duration: 0.2, ease: 'power1.out', stagger: { amount: 0.6 } }],
      'letters-fade-in': ['.char', { opacity: 0, duration: 0.2, ease: 'power1.out', stagger: { amount: 0.8 } }]
    };

    // Add any of the names above as an attribute, next to text-split, to use it.
    for (const [name, [parts, from]] of Object.entries(effects)) {
      $$(`[${name}]`).forEach((el) => {
        const words = $$(parts, el);
        if (!words.length) return;
        const tl = gsap.timeline({ paused: true }).from(words, from);
        ScrollTrigger.create({ trigger: el, start: 'top bottom', onLeaveBack: () => tl.progress(0).pause() });
        ScrollTrigger.create({ trigger: el, start: () => playPoint(el), onEnter: () => tl.play() });
      });
    }
  }

  /* ---------- "Read case study" buttons ---------- */

  if (matchMedia('(hover: hover) and (min-width: 992px)').matches && !calm) {
    $$('.button3').forEach((button) => {
      const label = $('.button3_text-wrap.is-1', button);
      const labelIcon = $('.button3_icon.is-1', button);
      const hover = $('.button3_text-wrap.is-2', button);
      const hoverIcon = $('.button3_icon.is-2', button);
      const fill = $('.butto3_background', button);
      if (!label || !hover || !fill) return;
      const move = (el, to, duration, ease, delay = 0) =>
        gsap.to(el, { ...to, duration, ease, delay, overwrite: 'auto' });

      gsap.set(hover, { yPercent: 200, scale: 0.8 });
      gsap.set(hoverIcon, { xPercent: 200 });

      button.addEventListener('mouseenter', () => {
        move(fill, { yPercent: 100 }, 0.5, 'power3.out');
        move(hover, { yPercent: 0, scale: 1, opacity: 1 }, 0.4, 'expo.out', 0.1);
        move(hoverIcon, { xPercent: 0 }, 0.5, 'expo.out', 0.1);
      });
      button.addEventListener('mouseleave', () => {
        gsap.set(label, { yPercent: -200, scale: 0.8 });
        gsap.set(labelIcon, { xPercent: -200 });
        move(hover, { yPercent: 200, scale: 0.8 }, 0.5, 'power3.out');
        move(hoverIcon, { xPercent: 200 }, 0.5, 'power3.out');
        move(fill, { yPercent: 200 }, 0.5, 'power3.out');
        move(label, { yPercent: 0, scale: 1 }, 0.5, 'power3.out');
        move(labelIcon, { xPercent: 0 }, 0.5, 'expo.out');
      });
    });
  }

  /* ---------- Click to zoom ---------- */

  $$('[data-fx="zoom"]').forEach((img) => {
    img.addEventListener('click', () => {
      const zoomed = img.classList.toggle('is-zoomed');
      img.style.transform = zoomed ? `translateX(${img.dataset.zoomX || 0}px) scale(${img.dataset.zoom})` : 'none';
    });
  });

  /* ---------- Mobile menu ---------- */

  $$('[data-menu-icon]').forEach((icon) => {
    const links = $('.link-contaianer', icon.parentElement);
    const player = window.lottie && lottie.loadAnimation({
      container: icon, renderer: 'svg', loop: false, autoplay: false, path: icon.dataset.menuIcon
    });
    const frame = { now: 0 };
    let open = false;

    function toggle(next) {
      open = next;
      icon.setAttribute('aria-expanded', open);
      const duration = calm ? 0 : 1;
      gsap.to(links, { xPercent: open ? 100 : 0, duration, ease: 'power1.inOut' });
      if (!player) return;
      gsap.to(frame, {
        now: open ? 0.36 : 0, duration, ease: 'power1.inOut',
        onUpdate: () => player.goToAndStop(frame.now * (player.totalFrames || 0), true)
      });
    }
    icon.setAttribute('aria-expanded', 'false');
    icon.addEventListener('click', () => toggle(!open));
    icon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(!open); }
    });
    links.addEventListener('click', (e) => { if (open && e.target.closest('a')) toggle(false); });
    matchMedia('(min-width: 992px)').addEventListener('change', () => {
      open = false; frame.now = 0;
      icon.setAttribute('aria-expanded', 'false');
      gsap.set(links, { xPercent: 0 });
      if (player) player.goToAndStop(0, true);
    });
  });

  /* ---------- Sliders ---------- */

  $$('.w-slider').forEach((slider) => {
    const mask = $('.w-slider-mask', slider);
    const slides = $$('.w-slide', mask);
    const prev = $('.w-slider-arrow-left', slider);
    const next = $('.w-slider-arrow-right', slider);
    const nav = $('.w-slider-nav', slider);
    const { duration = 500, easing = 'ease', infinite, hideArrows, navSpacing } = slider.dataset;
    const curve = easing === 'ease-in-quad' ? 'cubic-bezier(.55, .085, .68, .53)' : 'ease';
    let pages = [0];
    let index = 0;

    // Group slides into pages: a page starts where a slide no longer fits.
    function measure() {
      const width = mask.clientWidth;
      const limit = Math.max(width - (next.offsetWidth ? next.offsetWidth + 40 : 100), 0);
      let x = 0;
      let left = 0;
      pages = [0];
      slides.forEach((slide) => {
        const style = getComputedStyle(slide);
        if (x - left > limit) { left += width; pages.push(x); }
        x += slide.offsetWidth + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
      });
      if (nav.children.length !== pages.length) {
        nav.replaceChildren(...pages.map((_, i) => {
          const dot = document.createElement('div');
          dot.className = 'w-slider-dot';
          if (nav.classList.contains('w-num')) dot.textContent = i + 1;
          if (navSpacing) dot.style.marginLeft = dot.style.marginRight = `${navSpacing}px`;
          button(dot, `Show slide ${i + 1} of ${pages.length}`, () => go(i));
          return dot;
        }));
      }
      go(Math.min(index, pages.length - 1), true);
    }

    function go(i, instant) {
      const last = pages.length - 1;
      if (i < 0) i = infinite === 'true' || infinite === '1' ? last : 0;
      if (i > last) i = infinite === 'true' || infinite === '1' ? 0 : last;
      index = i;
      slides.forEach((slide) => {
        slide.style.transition = instant || calm ? 'none' : `transform ${duration}ms ${curve}`;
        slide.style.transform = `translateX(${-pages[i]}px)`;
      });
      [...nav.children].forEach((dot, n) => {
        dot.classList.toggle('w-active', n === i);
        dot.setAttribute('aria-pressed', n === i);
      });
      if (hideArrows === 'true' || hideArrows === '1') {
        prev.style.display = i === 0 ? 'none' : '';
        next.style.display = i === last ? 'none' : '';
      }
    }

    function button(el, label, action) {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', label);
      el.addEventListener('click', action);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); action(); }
      });
    }

    slider.setAttribute('role', 'region');
    slider.setAttribute('aria-label', 'Image slider');
    button(prev, 'Previous slide', () => go(index - 1));
    button(next, 'Next slide', () => go(index + 1));

    let startX = null;
    mask.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const moved = e.clientX - startX;
      startX = null;
      if (Math.abs(moved) > 40) go(index + (moved < 0 ? 1 : -1));
    });
    mask.addEventListener('dragstart', (e) => e.preventDefault());

    new ResizeObserver(measure).observe(mask);
    addEventListener('load', measure);
    measure();
  });

  /* ---------- 3D scenes (Spline) ---------- */

  const sceneMotion = {
    // Card on the home page: slides and turns as it scrolls through the screen.
    'card-scene': (app, el) => {
      const object = app.findObjectById('4b63576c-74f2-4291-a8a7-a8495dfcb0f7');
      if (!object) return;
      track(() => progressOf(el, 0.5), (p) => {
        object.position.x = at([[0.14, 145], [0.42, -435]], p);
        object.rotation.y = at([[0.14, 0], [0.42, -0.4]], p);
      });
    },
    // Word Repo hero: letters grow with the page scroll.
    'word-scene': (app) => {
      const letters = app.findObjectById('8aa8834d-4f70-4548-bb47-6b98d42a22ba');
      const base = app.findObjectById('b4ec5422-1c06-4ec5-b92b-fe2e4bbdd04e');
      const page = () => clamp(scrollY / Math.max(document.documentElement.scrollHeight - innerHeight, 1), 0, 1);
      track(page, (p) => {
        if (letters) {
          const size = at([[0, 0.79], [0.23, 2]], p);
          letters.scale.x = letters.scale.y = letters.scale.z = size;
          letters.position.y = at([[0, 137.16], [0.23, -176]], p);
        }
        if (base) base.position.y = at([[0, -84], [0.24, -237]], p);
      });
    }
  };

  async function loadScene(el) {
    try {
      const { Application } = await import(new URL('vendor/spline/runtime.js', document.baseURI));
      const app = new Application($('canvas', el), {
        wasmPath: new URL('vendor/spline/', document.baseURI).href
      });
      await app.load(new URL(el.dataset.scene, document.baseURI).href);
      el.dataset.loaded = 'true';
      const motion = sceneMotion[el.dataset.fx];
      if (motion && !calm) motion(app, el);
    } catch (error) {
      console.warn('3D scene could not load:', el.dataset.scene, error);
    }
  }

  // Scenes are large, so each one loads only when it is about to be seen.
  const nearby = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      nearby.unobserve(e.target);
      loadScene(e.target);
    });
  }, { rootMargin: '600px' });
  $$('[data-scene]').forEach((el) => nearby.observe(el));

  /* ---------- Start ---------- */

  function start() {
    try { animateText(); } finally { document.documentElement.classList.add('ready'); }
  }
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(start);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
