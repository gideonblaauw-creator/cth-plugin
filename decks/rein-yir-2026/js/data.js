(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const reduce = params.has('rm') || params.has('print') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduce || params.has('still');
  const root = document.getElementById('data');
  if (!root) return;
  const hasGsap = !!window.gsap;

  const host = document.getElementById('globe');
  const fallback = () => { host.classList.add('is-fallback'); document.documentElement.dataset.globe = 'fallback'; };
  if (params.has('nowebgl') || params.has('print')) fallback();
  else {
    import(new URL('./globe.bundle.js', document.currentScript.src).href)
      .then((m) => m.initGlobe(host, { reduce }))
      .then(() => { host.classList.add('is-3d'); document.documentElement.dataset.globe = '3d'; })
      .catch(() => fallback());
  }

  const show = (el, v) => {
    const dec = +(el.dataset.dec || 0);
    el.textContent = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };
  function countUp(el) {
    const to = parseFloat(el.dataset.count);
    if (still || !hasGsap) return show(el, to);
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => show(el, o.v), onComplete: () => show(el, to) });
  }
  const grow = (els, prop, delay = 0.15) => {
    if (still || !hasGsap || !els.length) return;
    gsap.from(els, { [prop]: 0, duration: 1.3, ease: 'expo.out', stagger: 0.06, delay });
  };

  function play(el) {
    el.classList.add('is-in');
    $$('[data-count]', el).forEach(countUp);
    if (el.classList.contains('bar')) grow([el.querySelector('.fill')], 'scaleX');
    grow($$('.hbars i, .top5 i', el), 'scaleX', 0.25);
    grow($$('.trend i, .cols i', el), 'scaleY', 0.25);
    if (!still && hasGsap && el.querySelector('.cohort-dots')) gsap.from($$('.cohort-dots s.on', el), { scale: 0, duration: 0.5, ease: 'back.out(3)', stagger: 0.05, delay: 0.7 });
    if (el.classList.contains('jobs')) drawWaffle();
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play(e.target);
    });
  }, { threshold: 0.25 });
  const targets = [...$$('.reveal', root), root.querySelector('.stats')];

  if (!still && hasGsap) {
    const heroIO = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      heroIO.disconnect();
      gsap.from('#data .hero h2', { y: 60, autoAlpha: 0, duration: 1.1, ease: 'expo.out' });
      gsap.from('#data .hero .eyebrow', { x: -30, autoAlpha: 0, duration: 0.9, ease: 'expo.out' });
      gsap.from('#data .stat', { y: 30, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, delay: 0.3 });
    }, { threshold: 0.3 });
    heroIO.observe(root.querySelector('.hero'));
  }

  // deals: 23 orbiting lights
  const pc = document.getElementById('particles');
  const pg = pc.getContext('2d');
  const COLORS = ['#FF6633', '#FF8A5C', '#FFB59B', '#F7F0E3'];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const parts = Array.from({ length: 23 }, (_, i) => ({
    r: 0.2 + (i % 8) * 0.045 + rnd() * 0.02,
    a: rnd() * Math.PI * 2,
    s: (0.12 + rnd() * 0.22) * (i % 3 ? 1 : -1),
    tilt: -0.35 + (i % 5) * 0.06,
    size: 3 + (i % 4),
    c: COLORS[i % 4],
  }));
  function sizeCanvas() {
    const r = pc.getBoundingClientRect();
    pc.width = Math.max(1, r.width * Math.min(devicePixelRatio, 2));
    pc.height = Math.max(1, r.height * Math.min(devicePixelRatio, 2));
    drawParticles(performance.now(), true);
  }
  let last = performance.now();
  let pVisible = false;
  let pPending = false;
  function drawParticles(now, once) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const W = pc.width, H = pc.height, k = W / 420;
    pg.fillStyle = reduce || once ? '#132B23' : 'rgba(19,43,35,0.16)';
    pg.fillRect(0, 0, W, H);
    const cx = W * 0.56, cy = H * 0.62;
    const core = pg.createRadialGradient(cx, cy, 0, cx, cy, 60 * k);
    core.addColorStop(0, 'rgba(255,102,51,0.55)');
    core.addColorStop(1, 'rgba(255,102,51,0)');
    pg.fillStyle = core;
    pg.beginPath(); pg.arc(cx, cy, 60 * k, 0, Math.PI * 2); pg.fill();
    parts.forEach((p) => {
      if (!reduce && !once) p.a += p.s * dt * 2;
      const rx = p.r * W * 0.95, ry = rx * 0.42;
      const x0 = Math.cos(p.a) * rx, y0 = Math.sin(p.a) * ry;
      const x = cx + x0 * Math.cos(p.tilt) - y0 * Math.sin(p.tilt);
      const y = cy + x0 * Math.sin(p.tilt) + y0 * Math.cos(p.tilt);
      pg.shadowColor = p.c;
      pg.shadowBlur = 16 * k;
      pg.fillStyle = p.c;
      pg.beginPath(); pg.arc(x, y, p.size * k, 0, Math.PI * 2); pg.fill();
    });
    pg.shadowBlur = 0;
    if (!once) loopParticles();
  }
  function loopParticles() {
    if (reduce || !pVisible || pPending) return;
    pPending = true;
    requestAnimationFrame((t) => { pPending = false; drawParticles(t); });
  }
  new ResizeObserver(sizeCanvas).observe(pc);
  new IntersectionObserver(([e]) => { pVisible = e.isIntersecting; last = performance.now(); loopParticles(); }).observe(pc);

  // jobs: 1,000 squares
  const wc = document.getElementById('waffle');
  const wg = wc.getContext('2d');
  let waffleDone = false;
  function drawWaffle() {
    if (waffleDone) return;
    waffleDone = true;
    const cols = 40, rows = 25, cell = wc.width / cols, gap = 3;
    const shade = (i) => ['#8FC2A6', '#A9D3BB', '#79B394', '#CFE6D9'][(i * 7 + (i % 13)) % 4];
    const paint = (n) => {
      wg.clearRect(0, 0, wc.width, wc.height);
      for (let i = 0; i < cols * rows; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        wg.fillStyle = i < n ? shade(i) : 'rgba(207,230,217,0.08)';
        wg.fillRect(c * cell + gap / 2, r * cell + gap / 2, cell - gap, cell - gap);
      }
    };
    if (still || !hasGsap) return paint(1000);
    const o = { n: 0 };
    gsap.to(o, { n: 1000, duration: 2.2, ease: 'power2.inOut', onUpdate: () => paint(Math.round(o.n)) });
  }

  // co2 rings
  const rg = $$('.rg', root);
  if (!reduce && hasGsap) rg.forEach((c, i) => gsap.fromTo(c, { attr: { r: 30 }, opacity: 1 }, { attr: { r: 100 }, opacity: 0, duration: 4, ease: 'none', repeat: -1, delay: i }));
  else rg.forEach((c, i) => c.setAttribute('r', 30 + i * 18));

  if (still) targets.forEach(play);
  else targets.forEach((el) => io.observe(el));
})();
