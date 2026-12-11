import { initMist } from './mist.js';

const params = new URLSearchParams(location.search);
const reduceMotion = params.has('rm') || params.has('print') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = reduceMotion || params.has('still');
const printMode = params.has('print');
const noWebGL = params.has('nowebgl') || still;

const state = {
  lang: 'en',
  slide: 0,
  reader: false,
  overview3d: false,
  kpis: null,
  transitioning: false,
};

const els = {
  slides: () => [...document.querySelectorAll('.deck .slide')],
  stage: document.querySelector('.deck-stage'),
  deck: document.querySelector('.deck'),
  viewport: document.querySelector('.deck-viewport'),
  curtain: document.getElementById('luma-curtain'),
  drawer: document.getElementById('source-drawer'),
  drawerBody: document.getElementById('source-drawer-body'),
  hudDots: document.getElementById('slide-dots'),
  ecosystem: document.getElementById('ecosystem-canvas'),
};

async function loadKpis() {
  const res = await fetch('data/kpis.json');
  state.kpis = await res.json();
  document.querySelectorAll('[data-kpi]').forEach((node) => {
    const path = node.getAttribute('data-kpi').split('.');
    let v = state.kpis;
    for (const k of path) v = v?.[k];
    if (v && typeof v === 'object' && 'value' in v) {
      node.textContent = v.display ?? (v.decimals != null ? Number(v.value).toFixed(v.decimals) : String(v.value));
    }
  });
}

function scaleStage() {
  const frame = document.querySelector('.deck-frame');
  const stage = els.stage;
  if (!frame || !stage || printMode || state.reader) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / 1920, vh / 1080) * 0.96;
  frame.style.width = `${Math.round(1920 * scale)}px`;
  frame.style.height = `${Math.round(1080 * scale)}px`;
  stage.style.transform = `scale(${scale})`;
}

let ecosystemShowHub = null;
let openSourcePayload = null;

function setLang(lang) {
  state.lang = lang;
  document.documentElement.lang = lang === 'es' ? 'es' : 'en';
  document.body.classList.toggle('lang-es', lang === 'es');
  document.querySelectorAll('[data-en]').forEach((el) => {
    const show = lang === 'en';
    el.hidden = !show;
    el.setAttribute('aria-hidden', show ? 'false' : 'true');
  });
  document.querySelectorAll('[data-es]').forEach((el) => {
    const show = lang === 'es';
    el.hidden = !show;
    el.setAttribute('aria-hidden', show ? 'false' : 'true');
  });
  document.querySelectorAll('.lang-toggle button').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
  });
  const closeBtn = document.getElementById('source-drawer-close');
  if (closeBtn?.dataset.ariaEn) {
    closeBtn.setAttribute('aria-label', lang === 'es' ? closeBtn.dataset.ariaEs : closeBtn.dataset.ariaEn);
  }
  renderSourceDrawer();
  const focus = els.ecosystem?.dataset.focus;
  if (focus && ecosystemShowHub) ecosystemShowHub(focus);
}

function updateDots() {
  els.hudDots?.querySelectorAll('button').forEach((btn, i) => {
    const on = i === state.slide;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-current', on ? 'true' : 'false');
  });
}

function runLumaTransition(cb) {
  if (still || !els.curtain) {
    cb();
    return;
  }
  state.transitioning = true;
  els.curtain.classList.add('is-active');
  requestAnimationFrame(() => {
    els.curtain.classList.add('is-wipe');
    setTimeout(() => {
      cb();
      els.curtain.classList.remove('is-wipe');
      els.curtain.classList.add('is-reveal');
      setTimeout(() => {
        els.curtain.classList.remove('is-active', 'is-reveal');
        state.transitioning = false;
      }, 420);
    }, 420);
  });
}

function setSlide(index, { animate = true } = {}) {
  const slides = els.slides();
  if (!slides.length) return;
  if (state.transitioning && animate) return;
  if (state.transitioning && !animate) {
    state.transitioning = false;
    els.curtain?.classList.remove('is-active', 'is-wipe', 'is-reveal');
  }
  index = Math.max(0, Math.min(slides.length - 1, index));
  const apply = () => {
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
    });
    state.slide = index;
    updateDots();
    updateHudMistButton();
    if (!printMode && !state.reader) history.replaceState(null, '', `#${index + 1}`);
    if (state.overview3d) layoutOverview3d();
  };
  if (animate && index !== state.slide && !state.reader) runLumaTransition(apply);
  else apply();
}

function nextSlide() {
  setSlide(state.slide + 1);
}
function prevSlide() {
  setSlide(state.slide - 1);
}

function toggleReader() {
  state.reader = !state.reader;
  document.body.classList.toggle('reader-mode', state.reader);
  if (state.reader) {
    state.overview3d = false;
    document.body.classList.remove('overview-3d');
    els.stage.style.transform = 'scale(1)';
    document.querySelector('.deck-frame').style.width = '100%';
    document.querySelector('.deck-frame').style.height = 'auto';
  } else {
    scaleStage();
    setSlide(state.slide, { animate: false });
  }
}

const OVERVIEW = { cols: 5, cardW: 348, cardH: 196, gapX: 22, gapY: 26, startX: 64, startY: 108 };

function layoutOverview3d() {
  const slides = els.slides();
  slides.forEach((s, i) => {
    const col = i % OVERVIEW.cols;
    const row = Math.floor(i / OVERVIEW.cols);
    const x = OVERVIEW.startX + col * (OVERVIEW.cardW + OVERVIEW.gapX);
    const y = OVERVIEW.startY + row * (OVERVIEW.cardH + OVERVIEW.gapY);
    s.style.setProperty('--ov-x', `${x}px`);
    s.style.setProperty('--ov-y', `${y}px`);
    s.dataset.overviewIndex = String(i + 1);
  });
}

function updateHudMistButton() {
  const btn = document.getElementById('btn-mist-reveal');
  if (!btn) return;
  const cover = document.querySelector('.slide-cover');
  const onCover = state.slide === 0 && !state.overview3d;
  const mistActive = onCover && cover && !cover.classList.contains('mist-revealed');
  btn.hidden = !mistActive;
  btn.style.display = mistActive ? '' : 'none';
}

function toggleOverview3d(force) {
  const next = force ?? !state.overview3d;
  state.overview3d = next;
  document.body.classList.toggle('overview-3d', next);
  if (next) {
    state.reader = false;
    document.body.classList.remove('reader-mode');
    scaleStage();
    layoutOverview3d();
  } else {
    els.slides().forEach((s) => {
      s.style.removeProperty('--ov-x');
      s.style.removeProperty('--ov-y');
      delete s.dataset.overviewIndex;
    });
  }
  updateHudMistButton();
}

function chapterTitle(source) {
  if (!source) return state.lang === 'es' ? 'Fuente' : 'Source';
  if (state.lang === 'es') return source.chapter_es || source.chapter || 'Fuente';
  return source.chapter_en || source.chapter || 'Source';
}

function renderSourceDrawer() {
  if (!els.drawer || !els.drawerBody || !openSourcePayload) return;
  if (!els.drawer.classList.contains('open')) return;
  const title = chapterTitle(openSourcePayload);
  const url = openSourcePayload.url || state.kpis?.meta?.source_deck;
  els.drawerBody.innerHTML = `<h3>${title}</h3><p><a href="${url}" target="_blank" rel="noopener">${url}</a></p>`;
}

function openSource(source) {
  if (!els.drawer || !els.drawerBody) return;
  openSourcePayload = source;
  const title = chapterTitle(source);
  const url = source.url || state.kpis?.meta?.source_deck;
  els.drawerBody.innerHTML = `<h3>${title}</h3><p><a href="${url}" target="_blank" rel="noopener">${url}</a></p>`;
  els.drawer.hidden = false;
  els.drawer.classList.add('open');
}

function closeSource() {
  els.drawer?.classList.remove('open');
  els.drawer.hidden = true;
}

function initEcosystem() {
  const root = els.ecosystem;
  if (!root || !state.kpis) return;
  const hubs = state.kpis.hubs;
  const detail = document.getElementById('ecosystem-detail');
  const resetBtn = document.getElementById('ecosystem-reset');

  function showHub(id) {
    root.dataset.focus = id;
    root.querySelectorAll('[data-hub]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.getAttribute('data-hub') === id);
    });
    const h = hubs[id];
    if (!detail || !h) return;
    const lang = state.lang;
    detail.classList.add('open');
    const extraEn = {
      Colombia: '80 ClimateLaunchpad 2026 applications',
      Peru: '11 ventures in the 2026 incubation portfolio',
      'Costa Rica': '7 ventures in the 2026 incubation portfolio',
      Guatemala: '32 ClimateLaunchpad 2026 applications',
      'El Salvador': '4 ventures in the 2026 incubation portfolio',
    };
    const extraEs = {
      Colombia: '80 postulaciones a ClimateLaunchpad 2026',
      Peru: '11 ventures en la cartera de incubación 2026',
      'Costa Rica': '7 ventures en la cartera de incubación 2026',
      Guatemala: '32 postulaciones a ClimateLaunchpad 2026',
      'El Salvador': '4 ventures en la cartera de incubación 2026',
    };
    const extra = lang === 'es' ? extraEs[id] : extraEn[id];
    const src = h.source || {};
    detail.innerHTML = `
      <div class="eco-detail-panel panel-solid">
        <p class="eyebrow">${id}</p>
        <p class="hero-kpi eco-detail-kpi">${h.hero_stat}</p>
        <p class="eco-detail-label">${lang === 'es' ? h.hero_label_es : h.hero_label_en}</p>
        <p class="lede eco-detail-extra">${extra}</p>
        <button type="button" class="source-chip eco-detail-source">
          <span data-en>ⓘ Source</span><span data-es hidden>ⓘ Fuente</span>
        </button>
      </div>`;
    detail.querySelectorAll('[data-en]').forEach((el) => {
      const show = lang === 'en';
      el.hidden = !show;
    });
    detail.querySelectorAll('[data-es]').forEach((el) => {
      const show = lang === 'es';
      el.hidden = !show;
    });
    const chapterEsByHub = {
      Colombia: 'Capítulo 04 · Colombia',
      Peru: 'Capítulo 05 · Perú',
      'Costa Rica': 'Capítulo 06 · Costa Rica',
      Guatemala: 'Capítulo 07 · Guatemala',
      'El Salvador': 'Capítulo 08 · El Salvador',
    };
    detail.querySelector('.eco-detail-source')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openSource({
        url: src.url,
        chapter_en: src.chapter,
        chapter_es: chapterEsByHub[id] || src.chapter,
      });
    });
  }

  ecosystemShowHub = showHub;

  root.querySelectorAll('[data-hub]').forEach((btn) => {
    btn.addEventListener('click', () => showHub(btn.getAttribute('data-hub')));
  });
  resetBtn?.addEventListener('click', () => {
    root.removeAttribute('data-focus');
    root.querySelectorAll('[data-hub]').forEach((btn) => btn.classList.remove('is-selected'));
    if (detail) {
      detail.classList.remove('open');
      detail.innerHTML = '';
    }
  });
}

function initSourceChips() {
  document.body.addEventListener('click', (ev) => {
    const chip = ev.target.closest('.source-chip');
    if (!chip) return;
    const raw = chip.getAttribute('data-source');
    if (!raw) return;
    try {
      openSource(JSON.parse(raw));
    } catch {
      openSource({ chapter: chip.textContent.trim(), url: state.kpis?.meta?.source_deck });
    }
  });
  document.getElementById('source-drawer-close')?.addEventListener('click', closeSource);
}

function initHud() {
  const slides = els.slides();
  els.hudDots.innerHTML = slides
    .map((_, i) => `<button type="button" aria-label="Slide ${i + 1}"></button>`)
    .join('');
  els.hudDots.querySelectorAll('button').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (state.overview3d) {
        toggleOverview3d(false);
        setSlide(i, { animate: !still });
      } else setSlide(i);
    });
  });

  document.getElementById('btn-prev')?.addEventListener('click', prevSlide);
  document.getElementById('btn-next')?.addEventListener('click', nextSlide);
  document.getElementById('btn-reader')?.addEventListener('click', toggleReader);
  document.getElementById('btn-overview')?.addEventListener('click', () => toggleOverview3d());
  document.getElementById('btn-mist-reveal')?.addEventListener('click', () => {
    mistCtl?.reveal(1);
    const cover = document.querySelector('.slide-cover');
    cover?.classList.add('mist-revealed');
    cover?.style.setProperty('--mist-clear', '1');
    updateHudMistButton();
  });
  document.querySelectorAll('.lang-toggle button').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
}

function initKeys() {
  window.addEventListener('keydown', (ev) => {
    if (ev.target.closest('input, textarea, #source-drawer')) return;
    if (ev.key === 'ArrowRight' || ev.key === ' ') {
      ev.preventDefault();
      if (!state.reader) nextSlide();
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      if (!state.reader) prevSlide();
    } else if (ev.key === 'o' || ev.key === 'O') {
      ev.preventDefault();
      toggleOverview3d();
    } else if (ev.key === 'Escape') closeSource();
  });
}

function initCoverMist() {
  const canvas = document.getElementById('mist-canvas');
  const cover = document.querySelector('.slide-cover');
  if (!canvas || !cover) return null;

  if (still || noWebGL) {
    cover.classList.add('mist-revealed');
    return { reveal: () => cover.classList.add('mist-revealed') };
  }

  return initMist(canvas, {
    reduce: reduceMotion,
    noWebGL,
    onReveal: (p) => {
      cover.style.setProperty('--mist-clear', String(p));
      if (p > 0.85) {
        cover.classList.add('mist-revealed');
        updateHudMistButton();
      }
    },
  });
}

function initPrint() {
  if (!printMode) return;
  document.body.classList.add('print-all');
  els.slides().forEach((s) => s.classList.add('active'));
}

function slideFromHash() {
  const n = parseInt(location.hash.replace('#', ''), 10);
  return !isNaN(n) && n >= 1 ? n - 1 : 0;
}

let mistCtl;
(async function main() {
  await loadKpis();
  initHud();
  initKeys();
  initSourceChips();
  initEcosystem();
  initPrint();
  mistCtl = initCoverMist();
  setLang('en');
  setSlide(slideFromHash(), { animate: false });
  updateHudMistButton();
  scaleStage();
  window.addEventListener('resize', scaleStage);
  window.addEventListener('hashchange', () => {
    if (!state.reader) {
      if (state.overview3d) toggleOverview3d(false);
      setSlide(slideFromHash(), { animate: false });
    }
  });

  function navigateFromOverviewSlide(slideEl) {
    if (!slideEl) return;
    const hit = slideEl.querySelector('.overview-slide-hit');
    let idx = hit ? parseInt(hit.dataset.slide, 10) : NaN;
    if (isNaN(idx)) {
      const m = slideEl.id?.match(/^slide-(\d+)$/);
      if (m) idx = parseInt(m[1], 10) - 1;
    }
    if (!isNaN(idx)) {
      toggleOverview3d(false);
      setSlide(idx, { animate: !still });
    }
  }

  document.querySelectorAll('.overview-slide-hit').forEach((hit) => {
    hit.addEventListener('click', (ev) => {
      ev.stopPropagation();
      navigateFromOverviewSlide(hit.closest('.slide'));
    });
  });

  els.deck?.addEventListener('click', (ev) => {
    if (!state.overview3d) return;
    if (ev.target.closest('.overview-slide-hit')) return;
    const slideEl = ev.target.closest('.slide');
    if (slideEl) navigateFromOverviewSlide(slideEl);
  });
})();