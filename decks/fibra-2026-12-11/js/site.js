(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const print = params.has('print');
  const reduce = params.has('rm') || print || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduce;

  document.documentElement.classList.replace('no-js', 'js');
  if (still) document.body.classList.add('still');
  if (print) document.body.classList.add('print-mode');

  const head = $('#siteHead');
  const sections = $$('main > section.chapter[id]');
  const navLinks = $$('.chapter-nav a');
  const navFor = (id) => navLinks.find((a) => a.getAttribute('href') === `#${id}`);
  const foot = $('.site-foot');

  let ticking = false;
  function onScroll() {
    ticking = false;
    if (!head) return;
    const hh = head.offsetHeight;
    const probe = hh / 2;
    const line = innerHeight * 0.38;
    let under = null;
    let current = null;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.height === 0) continue;
      if (r.top <= probe && r.bottom > probe) under = s;
      if (r.top <= line && r.bottom > line) current = s;
    }
    const theme = under?.dataset.theme || 'dark';
    head.classList.toggle('is-light', theme === 'light' || theme === 'mint');
    head.classList.toggle('is-solid', (under?.getBoundingClientRect().top ?? 99) < hh || scrollY > 40);
  }

  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  addEventListener('resize', onScroll);
  onScroll();

  if (foot) {
    const pinIO = new IntersectionObserver(
      ([e]) => {
        document.body.classList.toggle(
          'pdf-pin-hidden',
          e.isIntersecting || e.boundingClientRect.top < innerHeight * 0.55,
        );
      },
      { threshold: 0, rootMargin: '0px 0px -72px 0px' },
    );
    pinIO.observe(foot);
  }

  const fmt = (n, dec = 0) =>
    n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  function playReveal(el) {
    el.classList.add('is-in', 'visible');
    $$('[data-count]', el).forEach((node) => {
      const raw = node.dataset.count;
      if (raw === undefined || raw === '') return;
      const to = parseFloat(raw);
      const dec = +(node.dataset.dec || 0);
      if (still || Number.isNaN(to)) {
        node.textContent = fmt(to, dec);
        return;
      }
      const start = performance.now();
      const dur = 1400;
      const step = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - (1 - p) ** 3;
        node.textContent = fmt(to * eased, dec);
        if (p < 1) requestAnimationFrame(step);
        else node.textContent = fmt(to, dec);
      };
      requestAnimationFrame(step);
    });
  }

  const revealNodes = $$('.reveal');
  if (still) {
    revealNodes.forEach(playReveal);
  } else {
    const seen = new WeakSet();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || seen.has(e.target)) return;
          seen.add(e.target);
          playReveal(e.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    revealNodes.forEach((el) => io.observe(el));
  }

  addEventListener(
    'scroll',
    () => {
      const id = sections.find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= innerHeight * 0.38 && r.bottom > innerHeight * 0.22;
      })?.id;
      navLinks.forEach((a) => a.removeAttribute('aria-current'));
      const a = id && navFor(id);
      if (a) a.setAttribute('aria-current', 'true');
    },
    { passive: true },
  );
})();