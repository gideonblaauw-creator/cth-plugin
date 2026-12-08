(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const print = params.has('print');
  const reduce = params.has('rm') || print || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduce || params.has('still');
  const body = document.body;
  if (still) body.classList.add('still');
  if (print) body.classList.add('print-mode');
  const animate = !still && !!window.gsap;

  // ---------- header: theme follows the section under it; nav marks the current chapter ----------
  const head = $('#siteHead');
  const stage = $('#story');
  const sections = [...$$('main > section[id]'), $('.site-foot')].filter(Boolean);
  const navLinks = $$('.chapter-nav a');
  const navFor = (id) => navLinks.find((a) => a.getAttribute('href') === `#${id}`);
  const foot = $('.site-foot');
  const setScrollPad = () => body.classList.toggle('has-scroll-pad', matchMedia('(max-width: 900px)').matches && !body.classList.contains('on-story'));
  let ticking = false;
  function onScroll() {
    ticking = false;
    const hh = head.offsetHeight;
    const probe = hh / 2;
    const line = innerHeight * 0.4;
    let under = null;
    let current = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.height === 0) continue;
      if (r.top <= probe && r.bottom > probe) under = s;
      if (r.top <= line && r.bottom > line) current = s;
    }
    const theme = under ? (under.classList.contains('site-foot') ? 'dark' : under.dataset.theme) : 'dark';
    head.classList.toggle('is-light', theme === 'light');
    const stageBottom = stage.getBoundingClientRect().bottom;
    head.classList.toggle('is-solid', stageBottom <= hh);
    body.classList.toggle('on-story', stageBottom > hh);
    const id = current && (current.classList.contains('site-foot') ? 'next' : current.id);
    navLinks.forEach((a) => a.removeAttribute('aria-current'));
    const a = id && navFor(id);
    if (a) a.setAttribute('aria-current', 'true');
    setScrollPad();
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  setScrollPad();
  addEventListener('resize', setScrollPad, { passive: true });
  if (foot) {
    const pinIO = new IntersectionObserver(([e]) => {
      body.classList.toggle('pdf-pin-hidden', e.isIntersecting || e.boundingClientRect.top < innerHeight * 0.55);
    }, { threshold: 0, rootMargin: '0px 0px -72px 0px' });
    pinIO.observe(foot);
  }

  // ---------- split display type into word-wrapped characters ----------
  $$('.hub .split, .closing .split').forEach((el) => {
    const text = el.textContent.trim();
    const heading = el.closest('h2');
    if (heading) heading.setAttribute('aria-label', text);
    el.textContent = '';
    let i = 0;
    text.split(' ').forEach((word, wi) => {
      if (wi) el.appendChild(document.createTextNode(' '));
      const w = document.createElement('span');
      w.className = 'wd';
      [...word].forEach((c) => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.dataset.i = i++;
        s.textContent = c;
        w.appendChild(s);
      });
      el.appendChild(w);
    });
  });

  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  // ---------- replay from the closing chapter ----------
  const replay = $('#replayFromEnd');
  if (replay) replay.addEventListener('click', (e) => {
    e.preventDefault();
    stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (window.__story) window.__story.play();
  });

  if (!animate) {
    document.documentElement.dataset.chaptersReady = '1';
    return;
  }

  // ---------- hub + closing entrances ----------
  function build(sec) {
    const tl = gsap.timeline({ paused: true });
    const chars = $$('.ch', sec);
    const rise = $$('.a-rise', sec);
    const shapes = $$('.a-shape', sec);
    const photo = $('.photo', sec);
    const ghost = $('.ghost', sec);
    const num = $('.sh-num', sec);
    const stat = $('.hero-stat', sec);
    const card = $('.hcard', sec);

    if (ghost) tl.from(ghost, { autoAlpha: 0, scale: 0.86, rotate: -6, duration: 1.8, ease: 'expo.out' }, 0);
    if (chars.length) tl.from(chars, { yPercent: 118, rotate: 7, duration: 1, ease: 'expo.out', stagger: (i, el) => +el.dataset.i * 0.045 }, 0.1);
    if (photo) tl.fromTo(photo, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.05);
    if (photo && photo.querySelector('img')) tl.from(photo.querySelector('img'), { scale: 1.25, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 0.15);
    if (num) tl.from(num, { xPercent: -30, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }, 0.3);
    if (shapes.length) tl.from(shapes, { scale: 0, rotate: -120, duration: 1.1, ease: 'back.out(1.6)', stagger: 0.09 }, 0.35);
    if (rise.length) tl.from(rise, { y: 44, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.35);
    if (stat) {
      const n = $('.n', stat);
      const to = +n.dataset.count;
      const o = { v: 0 };
      tl.from(stat, { y: 40, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0.4);
      tl.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { n.textContent = fmt(o.v); }, onComplete: () => { n.textContent = fmt(to); } }, 0.45);
    }
    if (card) {
      const morph = $('.morph', card);
      if (morph) tl.from(morph, { scale: 0.2, rotate: -90, duration: 1.4, ease: 'expo.out' }, 0.6);
      const bars = $$('.rank i', card);
      if (bars.length) tl.from(bars, { scaleX: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07 }, 0.85);
      const steps = $$('.stack li', card);
      if (steps.length) tl.from(steps, { x: -40, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.14 }, 0.85);
      const win = $('.winner', card);
      if (win) tl.from(win, { scale: 0.7, autoAlpha: 0, duration: 0.9, ease: 'back.out(2)' }, 0.95);
      const dots = $$('.full-cohort s.on', card);
      if (dots.length) tl.from(dots, { scale: 0, duration: 0.45, ease: 'back.out(3)', stagger: 0.05 }, 0.9);
    }
    const land = $('.map-panel .draw', sec);
    if (land) tl.from(land, { scale: 0.6, autoAlpha: 0, transformOrigin: '50% 50%', duration: 1.4, ease: 'expo.out' }, 0.3);

    const idle = [];
    $$('.a-spin', sec).forEach((el) => idle.push(gsap.to(el, { rotate: 360, duration: 16, ease: 'none', repeat: -1, paused: true })));
    $$('.map-panel .pulse', sec).forEach((el, i) => idle.push(gsap.fromTo(el, { attr: { r: 10 }, opacity: 0.9 }, { attr: { r: 60 }, opacity: 0, duration: 2.6, ease: 'power1.out', repeat: -1, delay: i * 1.3, paused: true })));
    tl.progress(0).pause();
    return { tl, idle };
  }

  // hub share rows sit below the fold of their chapter; reveal them on their own
  const rowIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      rowIO.unobserve(e.target);
      gsap.fromTo(e.target, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out' });
    });
  }, { threshold: 0.2 });
  $$('.hub .share-row').forEach((row) => { row.classList.remove('a-rise'); gsap.set(row, { autoAlpha: 0 }); rowIO.observe(row); });

  const anims = new Map();
  $$('.hub, .closing').forEach((sec) => anims.set(sec, build(sec)));
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const a = anims.get(e.target);
      if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); a.tl.play(); }
      a.idle.forEach((t) => (e.isIntersecting ? t.play() : t.pause()));
    });
  }, { threshold: 0.22 });
  anims.forEach((_, sec) => io.observe(sec));

  document.documentElement.dataset.chaptersReady = '1';
})();
