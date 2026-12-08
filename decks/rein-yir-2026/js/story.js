(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const reduce = params.has('rm') || params.has('print') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('#story');
  const story = $('#storyBox');
  if (!stage || !story || !window.gsap) return;
  const cards = $$('.card', story);
  const vo = $('#vo');
  const caption = $('.caption', story);
  const progress = $('.progress', story);
  const btnPause = $('#btnPause');
  const btnMute = $('#btnMute');

  // Same cues as assets/audio/intro-en.vtt; used only when the .vtt cannot be fetched (e.g. opened from file://).
  const INLINE_VTT = `WEBVTT

00:00.000 --> 00:03.200
In 2026, REIN Hubs grew into a network of five university hubs

00:03.200 --> 00:07.800
across Colombia, Peru, Costa Rica, Guatemala and El Salvador.

00:07.800 --> 00:11.200
Around 1,400 people took part in our programmes.

00:11.200 --> 00:15.800
Our ventures mobilised 42.2 million dollars across 23 deals,

00:15.800 --> 00:19.200
created about 1,000 green jobs,

00:19.200 --> 00:24.800
and could avoid up to 4.3 million tonnes of CO2 over the life of their assets.

00:24.800 --> 00:29.600
This is the year in review. Scroll on to see the hubs, the founders and what comes next in 2027.`;
  const CUE_TO_CARD = [1, 1, 2, 3, 4, 5, 6];

  let cues = [];
  let cardStart = [];
  let cur = 0;
  let curCue = -1;
  let mode = 'idle';
  let audioOK = false;
  let clockBase = 0;
  let clockStart = 0;
  let activeTl = null;
  let inView = true;
  const idle = [];

  const toSec = (s) => s.trim().split(':').reduce((acc, p) => acc * 60 + parseFloat(p), 0);
  function parseVTT(txt) {
    return txt.replace(/\r/g, '').split(/\n\n+/).map((block) => {
      const lines = block.split('\n');
      const i = lines.findIndex((l) => l.includes('-->'));
      if (i < 0) return null;
      const [a, b] = lines[i].split('-->');
      return { start: toSec(a), end: toSec(b.split(' ').filter(Boolean)[0]), text: lines.slice(i + 1).join(' ').trim() };
    }).filter(Boolean);
  }
  async function loadCues() {
    try {
      const r = await fetch(vo.dataset.vtt);
      if (!r.ok) throw new Error(r.status);
      cues = parseVTT(await r.text());
    } catch {
      cues = parseVTT(INLINE_VTT);
    }
    cardStart = cards.map((_, k) => {
      const c = cues.filter((_, ci) => CUE_TO_CARD[ci] === k);
      return c.length ? { start: Math.min(...c.map((x) => x.start)), end: Math.max(...c.map((x) => x.end)) } : null;
    });
  }

  $$('.split', story).forEach((el) => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.dataset.i = i;
      s.textContent = c === ' ' ? '\u00A0' : c;
      el.appendChild(s);
    });
  });
  $$('.words', story).forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="w"><span class="ch" data-i="${i}">${w}</span></span>`).join('');
  });
  $$('.type-layer.base', story).forEach((base) => {
    const top = base.cloneNode(true);
    top.classList.replace('base', 'top');
    top.setAttribute('aria-hidden', 'true');
    const disc = base.parentNode.querySelector('.disc');
    (disc || base).after(top);
  });
  $('.dots', story).innerHTML = '<i></i>'.repeat(90);
  $('.deals', story).innerHTML = '<i></i>'.repeat(23);
  const stems = $('.stems', story);
  const STEMS = [[8, 46], [17, 70], [27, 38], [37, 82], [48, 58], [58, 90], [68, 50], [79, 74], [90, 42]];
  stems.innerHTML = STEMS.map(([x, h], i) => {
    const y = 100 - h;
    const leaf = (cy, dir) => `<ellipse class="leaf" cx="${x + dir * 3.2}" cy="${cy}" rx="3.4" ry="1.7" transform="rotate(${dir * -30} ${x + dir * 3.2} ${cy})" fill="${i % 3 === 1 ? '#FF6633' : '#335D4F'}"/>`;
    return `<path class="stem" d="M${x} 100 C ${x} ${100 - h * 0.5}, ${x + (i % 2 ? 2 : -2)} ${y + 10}, ${x} ${y}" stroke="#335D4F" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:5px"/>` +
      leaf(y + h * 0.35, 1) + leaf(y + h * 0.6, -1) + `<circle class="bud" cx="${x}" cy="${y}" r="2.2" fill="${i % 2 ? '#FF6633' : '#F7F0E3'}"/>`;
  }).join('');
  progress.innerHTML = cards.map(() => '<span class="seg"><i></i></span>').join('');
  const segs = $$('.seg i', progress);
  const band = $('.band', story);

  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function finalState(card) {
    $$('.count', card).forEach((el) => { el.textContent = fmt(+el.dataset.to); });
    if (card.dataset.mr) card.style.setProperty('--mr', card.dataset.mr);
  }

  function revealBand(instant) {
    if (reduce || instant) { gsap.set(band, { scaleX: 1, autoAlpha: 1 }); return; }
    gsap.fromTo(band, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' });
  }

  function enter(card, origin) {
    const tl = gsap.timeline();
    const chars = $$('.ch', card);
    const shapes = $$('.shape', card);
    const rise = $$('.rise', card);
    if (card.classList.contains('c1')) gsap.set(band, { scaleX: 0 });
    if (reduce) {
      gsap.set(card, { clipPath: 'none', opacity: 0 });
      tl.to(card, { opacity: 1, duration: 0.25 });
      finalState(card);
      if (card.classList.contains('c1')) tl.call(() => revealBand(true));
      return tl;
    }
    const [ox, oy] = origin || [100, 50];
    tl.fromTo(card, { clipPath: `circle(0% at ${ox}% ${oy}%)`, opacity: 1 },
      { clipPath: `circle(150% at ${ox}% ${oy}%)`, duration: 0.85, ease: 'expo.inOut', clearProps: 'clipPath' });
    tl.from(chars, { yPercent: 118, rotate: 7, duration: 1, ease: 'expo.out', stagger: (i, el) => +el.dataset.i * 0.06 }, 0.3);
    tl.from(shapes, { scale: 0, rotate: -140, duration: 1.1, ease: 'back.out(1.5)', stagger: 0.08 }, 0.35);
    tl.from(rise, { y: 40, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, 0.45);
    if (card.dataset.mr) tl.fromTo(card, { '--mr': '0cqw' }, { '--mr': card.dataset.mr, duration: 1.2, ease: 'expo.out' }, 0.5);
    $$('.count', card).forEach((el) => {
      const o = { v: 0 };
      tl.to(o, { v: +el.dataset.to, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.v); } }, 0.45);
    });
    if (card.classList.contains('c2')) tl.from($$('.dots i', card), { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { each: 0.008, from: 'random' } }, 0.4);
    if (card.classList.contains('c3')) tl.from($$('.deals i', card), { y: -60, scale: 0.2, autoAlpha: 0, duration: 0.7, ease: 'bounce.out', stagger: 0.035 }, 0.8);
    if (card.classList.contains('c4')) {
      tl.fromTo($$('.stem', card), { strokeDasharray: 400, strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.out', stagger: 0.08 }, 0.4);
      tl.from($$('.leaf, .bud', card), { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(3)', stagger: 0.03 }, 1.1);
    }
    if (card.classList.contains('c5')) tl.fromTo($$('.rings i', card), { scale: 0.9, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 2.6, ease: 'power1.out', stagger: 0.8, repeat: -1 }, 0.9);
    if (card.classList.contains('c1') && mode !== 'play') tl.call(() => revealBand(), null, 1.5);
    return tl;
  }

  function goTo(i, { origin, fromClock } = {}) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    if (i === cur) return;
    const prev = cards[cur];
    const next = cards[i];
    cards.forEach((c) => { if (c !== prev) c.classList.remove('is-leaving'); });
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    next.classList.add('is-active');
    story.dataset.theme = next.dataset.theme;
    if (activeTl) activeTl.progress(1).kill();
    activeTl = enter(next, origin);
    activeTl.call(() => prev.classList.remove('is-leaving'), null, reduce ? 0.25 : 0.86);
    cur = i;
    $('#announce').textContent = next.getAttribute('aria-label');
    if (!fromClock && (mode === 'play' || mode === 'paused')) {
      if (i === 0) stop();
      else seek(cardStart[i].start + 0.01);
    }
    if (mode === 'idle' || mode === 'ended') paintSegments();
  }

  const now = () => (audioOK ? vo.currentTime : mode === 'play' ? clockBase + (performance.now() - clockStart) / 1000 : clockBase);
  function seek(s) {
    if (audioOK) vo.currentTime = s;
    else { clockBase = s; clockStart = performance.now(); }
    curCue = -2;
  }
  async function play() {
    mode = 'play';
    story.classList.add('is-playing');
    setPauseUI();
    goTo(1, { fromClock: true });
    curCue = -2;
    try {
      vo.currentTime = 0;
      await vo.play();
      audioOK = true;
    } catch {
      audioOK = false;
      clockBase = 0;
      clockStart = performance.now();
    }
  }
  function pause() {
    if (mode !== 'play') return;
    if (audioOK) vo.pause(); else clockBase = now();
    mode = 'paused';
    idle.forEach((t) => t.pause());
    if (activeTl) activeTl.pause();
    setPauseUI();
  }
  function resume() {
    if (mode !== 'paused') return;
    mode = 'play';
    if (audioOK) vo.play(); else clockStart = performance.now();
    idle.forEach((t) => t.resume());
    if (activeTl) activeTl.resume();
    setPauseUI();
  }
  function stop() {
    vo.pause();
    mode = 'idle';
    story.classList.remove('is-playing');
    idle.forEach((t) => t.resume());
    setPauseUI();
  }
  function ended() {
    mode = 'ended';
    story.classList.remove('is-playing');
    goTo(6, { fromClock: true });
    paintSegments();
    setPauseUI();
  }
  function setPauseUI() {
    const paused = mode !== 'play';
    btnPause.setAttribute('aria-pressed', String(paused));
    btnPause.setAttribute('aria-label', paused ? 'Play the story' : 'Pause');
  }

  function paintSegments(time) {
    segs.forEach((s, k) => {
      let pct;
      if (time === undefined) pct = k <= cur ? 1 : 0;
      else if (k === 0) pct = 1;
      else {
        const c = cardStart[k];
        pct = c ? Math.max(0, Math.min(1, (time - c.start) / (c.end - c.start))) : 0;
      }
      s.style.width = `${pct * 100}%`;
    });
  }

  let capCue = -1;
  function paintCaption(ci, time) {
    if (ci !== capCue) {
      capCue = ci;
      caption.innerHTML = ci >= 0 ? cues[ci].text.split(/\s+/).map((w) => `<span>${w} </span>`).join('') : '';
    }
    if (ci < 0) return;
    const c = cues[ci];
    const words = caption.children;
    const lit = Math.ceil(((time - c.start) / (c.end - c.start)) * words.length * 1.15);
    for (let k = 0; k < words.length; k++) words[k].classList.toggle('on', reduce || k < lit);
  }

  function tick() {
    if (mode === 'play' || mode === 'paused') {
      const time = now();
      const total = cues.length ? cues[cues.length - 1].end : 30;
      const ci = cues.findIndex((c) => time >= c.start && time < c.end);
      if (ci !== curCue) {
        curCue = ci;
        if (ci === 1) revealBand();
        if (ci >= 0 && CUE_TO_CARD[ci] !== cur) goTo(CUE_TO_CARD[ci], { fromClock: true });
      }
      paintSegments(time);
      paintCaption(ci, time);
      if (mode === 'play' && (time >= total || (audioOK && vo.ended))) ended();
    }
    requestAnimationFrame(tick);
  }

  const originFrom = (e) => {
    const r = story.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  story.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    const [x, y] = originFrom(e);
    goTo(cur + (x < 33 ? -1 : 1), { origin: [x, y] });
  });
  $('.nav.prev', stage).addEventListener('click', () => goTo(cur - 1, { origin: [0, 50] }));
  $('.nav.next', stage).addEventListener('click', () => goTo(cur + 1, { origin: [100, 50] }));
  $('#btnPlay').addEventListener('click', play);
  $('#btnReplay').addEventListener('click', play);
  btnPause.addEventListener('click', () => (mode === 'play' ? pause() : mode === 'paused' ? resume() : play()));
  btnMute.addEventListener('click', () => {
    vo.muted = !vo.muted;
    btnMute.setAttribute('aria-pressed', String(vo.muted));
    btnMute.setAttribute('aria-label', vo.muted ? 'Unmute' : 'Mute');
  });
  addEventListener('keydown', (e) => {
    if (!inView || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') goTo(cur + 1, { origin: [100, 50] });
    else if (e.key === 'ArrowLeft') goTo(cur - 1, { origin: [0, 50] });
    else if (e.key === ' ' || e.key === 'k') {
      if (e.target.closest && e.target.closest('a, button') && !story.contains(e.target)) return;
      e.preventDefault();
      btnPause.click();
    } else if (e.key === 'm' || e.key === 'M') btnMute.click();
  });

  new IntersectionObserver(([en]) => {
    inView = en.intersectionRatio > 0.35;
    if (!inView && mode === 'play') pause();
    idle.forEach((t) => (inView && mode !== 'paused' ? t.resume() : t.pause()));
  }, { threshold: [0, 0.35, 0.6] }).observe(stage);

  if (!reduce) {
    $$('.float', story).forEach((el, i) => idle.push(gsap.to(el, { y: i % 2 ? 14 : -14, rotate: i % 2 ? 6 : -6, duration: 3 + (i % 3), ease: 'sine.inOut', yoyo: true, repeat: -1 })));
    $$('.spin', story).forEach((el) => idle.push(gsap.to(el, { rotate: 360, duration: 14, ease: 'none', repeat: -1 })));
    $$('.band-track', story).forEach((el) => idle.push(gsap.to(el, { xPercent: -50, duration: 16, ease: 'none', repeat: -1 })));
    $$('.card[data-drift]', story).forEach((card) => {
      const [x, y] = card.dataset.drift.split(',');
      idle.push(gsap.to(card, { '--mx': `${x}cqw`, '--my': `${y}cqh`, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    });
  }

  story.dataset.theme = cards[0].dataset.theme;
  activeTl = enter(cards[0], [50, 50]);
  paintSegments();
  setPauseUI();

  window.__story = {
    goTo: (i) => { goTo(i); activeTl.progress(1); cards.forEach((c) => c.classList.remove('is-leaving')); if (i === 1) revealBand(true); },
    play,
    pause,
    get card() { return cur; },
    get mode() { return mode; },
  };

  loadCues().then(() => {
    const startCard = parseInt(params.get('card'), 10);
    if (startCard > 0) window.__story.goTo(startCard);
    requestAnimationFrame(tick);
    document.documentElement.dataset.storyReady = '1';
  });
})();
