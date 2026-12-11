(function () {
  'use strict';

  var STAGE_W = 1920;
  var STAGE_H = 1080;
  var KPI_FALLBACK = {
    'ventures-cohort': '10',
    'cohort-weeks': '16',
    'hub-countries': '5',
    deals: '23',
    'ventures-network': '13',
    'co2-annual': '~125,000 t',
    'green-jobs': '~1,000',
    participants: '~1,400'
  };

  var params = new URLSearchParams(location.search);
  var printMode = params.has('print') || location.hash === '#print';
  var reduced = params.has('rm');
  var still = params.has('still');
  if (reduced) document.body.classList.add('reduced-motion');
  if (still) document.body.classList.add('still-mode');

  var frame = document.querySelector('.deck-frame');
  var stage = document.querySelector('.deck-stage');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.deck .slide'));
  var current = 0;

  function hydrateKpis(values) {
    Object.keys(values).forEach(function (k) {
      document.querySelectorAll('[data-kpi="' + k + '"]').forEach(function (el) {
        el.textContent = values[k];
        el.setAttribute('data-final', values[k]);
      });
    });
  }
  hydrateKpis(KPI_FALLBACK);

  var lang = localStorage.getItem('fibra-deck-lang') || 'en';
  document.documentElement.lang = lang;

  var btnLang = document.getElementById('btn-lang');
  if (btnLang) {
    btnLang.textContent = lang === 'en' ? 'EN | ES' : 'ES | EN';
    btnLang.addEventListener('click', function () {
      lang = lang === 'en' ? 'es' : 'en';
      document.documentElement.lang = lang;
      localStorage.setItem('fibra-deck-lang', lang);
      btnLang.textContent = lang === 'en' ? 'EN | ES' : 'ES | EN';
      refreshNetworkPanel();
      refreshOpDetail();
      refreshRoadmap();
      refreshTrack();
      if (deckData) {
        if (deckData.wrapped) initWrapped(deckData.wrapped);
        if (deckData.roadmap) initRoadmap(deckData.roadmap);
      }
    });
  }

  var reader = localStorage.getItem('fibra-deck-mode') === 'reader';
  var btnMode = document.getElementById('btn-mode');

  function applyMode() {
    document.body.classList.toggle('reader-mode', reader);
    if (btnMode) {
      btnMode.textContent = reader ? 'Reader' : 'Room';
      btnMode.setAttribute('aria-pressed', reader ? 'true' : 'false');
    }
    scaleStage();
  }
  if (btnMode) {
    btnMode.addEventListener('click', function () {
      reader = !reader;
      localStorage.setItem('fibra-deck-mode', reader ? 'reader' : 'room');
      applyMode();
    });
  }
  applyMode();

  function scaleStage() {
    if (!frame || !stage || printMode || reader) return;
    var scale = Math.min(innerWidth / STAGE_W, (innerHeight - 52) / STAGE_H) * 0.97;
    frame.style.width = Math.round(STAGE_W * scale) + 'px';
    frame.style.height = Math.round(STAGE_H * scale) + 'px';
    stage.style.transform = 'scale(' + scale + ')';
  }

  function setSlide(i, opts) {
    opts = opts || {};
    if (reader) return;
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === current && !opts.force) return;

    var prev = slides[current];
    var next = slides[i];
    if (prev && !reduced) prev.classList.remove('is-entering');

    function activate() {
      slides.forEach(function (s, idx) {
        s.classList.toggle('active', idx === i);
        s.style.setProperty('--vt-name', idx === i ? 'fibra-slide' : 'none');
      });
      current = i;
      updateDots();
      updateRail();
      if (!printMode) history.replaceState(null, '', '#' + (i + 1));
      if (!reduced && next) {
        next.classList.add('is-entering');
        window.setTimeout(function () {
          next.classList.remove('is-entering');
        }, 600);
      }
      animateCountersInSlide(next);
      animateBarsInSlide(next);
    }

    if (!reduced && document.startViewTransition && !opts.skipVT) {
      document.startViewTransition(activate);
    } else {
      activate();
    }
  }

  function next() {
    setSlide(current + 1);
  }
  function prev() {
    setSlide(current - 1);
  }

  function updateDots() {
    document.querySelectorAll('#slide-dots button').forEach(function (b, i) {
      var on = i === current;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function initDots() {
    var wrap = document.getElementById('slide-dots');
    if (!wrap) return;
    wrap.innerHTML = '';
    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Chapter ' + (i + 1));
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        setSlide(i);
      });
      wrap.appendChild(b);
    });
  }

  function initRail() {
    var rail = document.getElementById('chapter-rail');
    if (!rail) return;
    rail.innerHTML = '';
    slides.forEach(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.title = slide.getAttribute('data-menu-title') || 'Chapter ' + (i + 1);
      b.addEventListener('click', function () {
        setSlide(i);
      });
      rail.appendChild(b);
    });
  }

  function updateRail() {
    document.querySelectorAll('#chapter-rail button').forEach(function (b, i) {
      b.classList.toggle('active', i === current);
    });
  }

  function initMenu() {
    var menu = document.getElementById('deck-menu');
    var list = document.getElementById('deck-menu-list');
    var btn = document.getElementById('btn-menu');
    if (!menu || !list || !btn) return;
    slides.forEach(function (slide, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = i + 1 + '. ' + (slide.getAttribute('data-menu-title') || 'Slide');
      b.addEventListener('click', function () {
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        setSlide(i);
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    btn.addEventListener('click', function () {
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target === menu) {
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* KPI load */
  function applyKpis(data) {
    var map = {};
    (data.metrics || []).forEach(function (m) {
      map[m.id] = m.value;
    });
    hydrateKpis(map);
    document.querySelectorAll('[data-bar-kpi]').forEach(function (bar) {
      var id = bar.getAttribute('data-bar-kpi');
      var m = (data.metrics || []).find(function (x) {
        return x.id === id;
      });
      if (m) bar.setAttribute('data-bar-value', parseBarValue(m.value));
    });
  }

  function parseBarValue(v) {
    var n = parseFloat(String(v).replace(/[^\d.]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  fetch('data/kpis.json')
    .then(function (r) {
      return r.json();
    })
    .then(applyKpis)
    .catch(function () {
      applyKpis({
        metrics: Object.keys(KPI_FALLBACK).map(function (k) {
          return { id: k, value: KPI_FALLBACK[k] };
        })
      });
    });

  function animateCountersInSlide(slide) {
    if (!slide) return;
    slide.querySelectorAll('[data-kpi][data-final]').forEach(function (el) {
      el.textContent = el.getAttribute('data-final');
    });
  }

  function animateBarsInSlide(slide) {
    if (!slide || reduced) return;
    slide.querySelectorAll('.chart-bar__fill').forEach(function (fill) {
      var h = fill.getAttribute('data-height') || '0';
      fill.style.height = '0';
      requestAnimationFrame(function () {
        fill.style.height = h + '%';
      });
    });
  }

  /* Source drawer */
  var drawer = document.getElementById('source-drawer');
  var drawerTitle = document.getElementById('source-drawer-title');
  var drawerBody = document.getElementById('source-drawer-body');
  function openDrawer(sourceText) {
    if (!drawer) return;
    drawerTitle.textContent = lang === 'es' ? 'Fuente del manual' : 'Handbook source';
    drawerBody.textContent = sourceText;
    drawer.style.left = 'auto';
    drawer.style.right = '0';
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  function bindSourceButtons(root) {
    (root || document).querySelectorAll('[data-source]').forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openDrawer(btn.getAttribute('data-source'));
      });
    });
  }
  bindSourceButtons(document);
  document.getElementById('source-drawer-close').addEventListener('click', function () {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  });

  /* Contour drift */
  var contourT = 0;
  function contourLoop() {
    if (!reduced && !still) {
      contourT += 0.003;
      document.querySelectorAll('.contour-layer').forEach(function (svg, idx) {
        var dy = Math.sin(contourT + idx) * 6;
        var dx = Math.cos(contourT * 0.7 + idx) * 4;
        svg.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
    }
    requestAnimationFrame(contourLoop);
  }
  requestAnimationFrame(contourLoop);

  /* Interactive data */
  var deckData = null;
  var activeNetwork = 'pvblic';
  var activeOp = 'OP1';
  var activeRoad = 0;
  var activeTrack = 0;

  function bootDeckData(d) {
    deckData = d;
    initNetwork(d.network);
    initOps(d.ops);
    initRoadmap(d.roadmap);
    initWrapped(d.wrapped);
    buildCharts();
  }
  var embedded = document.getElementById('fibra-deck-data');
  if (embedded) {
    try {
      bootDeckData(JSON.parse(embedded.textContent));
    } catch (e) {
      console.warn('fibra-deck-data parse failed', e);
    }
  } else {
    fetch('data/deck-interactive.json')
      .then(function (r) {
        return r.json();
      })
      .then(bootDeckData)
      .catch(function () {
        console.warn('deck-interactive.json unavailable');
      });
  }

  function initNetwork(nodes) {
    var svg = document.getElementById('network-svg');
    if (!svg) return;
    var positions = {
      pvblic: { x: 280, y: 120 },
      rein: { x: 520, y: 280 },
      cth: { x: 280, y: 440 },
      cav: { x: 80, y: 280 }
    };
    var lines = [
      ['pvblic', 'rein'],
      ['rein', 'cth'],
      ['cth', 'cav'],
      ['cav', 'pvblic'],
      ['pvblic', 'cth'],
      ['rein', 'cav']
    ];
    lines.forEach(function (pair) {
      var a = positions[pair[0]];
      var b = positions[pair[1]];
      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'network-line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      svg.appendChild(line);
    });
    nodes.forEach(function (n) {
      var p = positions[n.id];
      if (!p) return;
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'network-node');
      g.setAttribute('data-id', n.id);
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('r', '36');
      c.setAttribute('cx', p.x);
      c.setAttribute('cy', p.y);
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', p.x);
      t.setAttribute('y', p.y + 58);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = n.label.split(' ')[0];
      g.appendChild(c);
      g.appendChild(t);
      g.addEventListener('click', function (e) {
        e.stopPropagation();
        activeNetwork = n.id;
        refreshNetworkPanel();
      });
      svg.appendChild(g);
    });
    refreshNetworkPanel();
  }

  function refreshNetworkPanel() {
    if (!deckData) return;
    var node = deckData.network.find(function (n) {
      return n.id === activeNetwork;
    });
    var panel = document.getElementById('network-panel');
    if (!node || !panel) return;
    document.querySelectorAll('.network-node').forEach(function (g) {
      g.classList.toggle('active', g.getAttribute('data-id') === activeNetwork);
    });
    panel.innerHTML =
      '<h3>' +
      node.label +
      '</h3>' +
      '<p><strong>' +
      (lang === 'es' ? 'Mandato' : 'Mandate') +
      ':</strong> ' +
      (lang === 'es' ? node.role_es : node.role_en) +
      '</p>' +
      '<p style="margin-top:8px"><strong>' +
      (lang === 'es' ? 'Valor en FIBRA' : 'FIBRA value-add') +
      ':</strong> ' +
      (lang === 'es' ? node.value_es : node.value_en) +
      '</p>' +
      '<button type="button" class="drawer-source-pill" data-source="' +
      node.source +
      '">ⓘ ' +
      (lang === 'es' ? 'Cita del manual' : 'Handbook citation') +
      '</button>';
    bindSourceButtons(panel);
  }

  function initOps(ops) {
    var tabs = document.getElementById('op-tabs');
    if (!tabs) return;
    tabs.innerHTML = '';
    ops.forEach(function (op) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'op-tab' + (op.id === activeOp ? ' active' : '');
      b.textContent = op.id;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        activeOp = op.id;
        refreshOpDetail();
      });
      tabs.appendChild(b);
    });
    refreshOpDetail();
  }

  function refreshOpDetail() {
    if (!deckData) return;
    var op = deckData.ops.find(function (o) {
      return o.id === activeOp;
    });
    var el = document.getElementById('op-detail');
    if (!op || !el) return;
    document.querySelectorAll('.op-tab').forEach(function (t) {
      t.classList.toggle('active', t.textContent === activeOp);
    });
    var dels = lang === 'es' ? op.deliverables_es : op.deliverables_en;
    var L = lang === 'es';
    el.innerHTML =
      '<div class="op-detail__left">' +
      '<span class="op-badge">' +
      op.id +
      '</span>' +
      '<h3>' +
      (L ? op.title_es : op.title_en) +
      '</h3>' +
      '<div class="pill-row">' +
      '<span class="pill pill--lead">' +
      (L ? 'Liderazgo' : 'Lead') +
      ': ' +
      (L ? op.lead_es : op.lead_en) +
      '</span>' +
      '<span class="pill">' +
      (L ? op.partners_es : op.partners_en) +
      '</span>' +
      '</div>' +
      '<h4 style="font-family:var(--heading);font-size:38px;line-height:1.1;color:var(--rein-green)">' +
      (L ? 'Entregables' : 'Deliverables') +
      '</h4>' +
      '<div class="deliver-grid">' +
      dels
        .map(function (d, idx) {
          return (
            '<article class="deliver-card"><span class="deliver-card__num">' +
            (idx + 1) +
            '</span><p>' +
            d +
            '</p></article>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="op-detail__right">' +
      '<div class="proof-block"><span class="proof-label">' +
      (L ? 'Hito clave' : 'Key milestone') +
      '</span><p>' +
      (L ? op.milestone_es : op.milestone_en) +
      '</p></div>' +
      '<div class="proof-block"><span class="proof-label">' +
      (L ? 'Ventana' : 'Window') +
      '</span><p>' +
      (L ? op.window_es : op.window_en) +
      '</p></div>' +
      '<div class="proof-block"><span class="proof-label">' +
      (L ? 'Salida de éxito' : 'Success output') +
      '</span><p>' +
      (L ? op.success_es : op.success_en) +
      '</p></div>' +
      '<div class="proof-block"><span class="proof-label">' +
      (L ? 'División de responsables' : 'Owner split') +
      '</span><p><strong>' +
      (L ? op.owners_es : op.owners_en) +
      '</strong></p></div>' +
      '<button type="button" class="drawer-source-pill" data-source="' +
      op.source +
      '">ⓘ ' +
      (L ? 'Cita del manual' : 'Handbook citation') +
      '</button></div>';
    bindSourceButtons(el);
  }

  function initRoadmap(phases) {
    var scrub = document.getElementById('phase-scrubber');
    if (!scrub) return;
    scrub.innerHTML = '';
    phases.forEach(function (ph, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'phase-btn' + (i === 0 ? ' active' : '');
      b.textContent = lang === 'es' ? ph.label_es : ph.label_en;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        activeRoad = i;
        refreshRoadmap();
      });
      scrub.appendChild(b);
    });
    refreshRoadmap();
  }

  function refreshRoadmap() {
    if (!deckData) return;
    var ph = deckData.roadmap[activeRoad];
    var mount = document.getElementById('roadmap-detail');
    if (!ph || !mount) return;
    document.querySelectorAll('.phase-btn').forEach(function (b, i) {
      b.classList.toggle('active', i === activeRoad);
    });
    var blocks = [
      { title: lang === 'es' ? 'Hitos' : 'Milestones', items: lang === 'es' ? ph.milestones_es : ph.milestones_en },
      { title: lang === 'es' ? 'Puntos de contacto' : 'Touchpoints', items: lang === 'es' ? ph.touchpoints_es : ph.touchpoints_en },
      { title: lang === 'es' ? 'Salidas de socios' : 'Partner outputs', items: lang === 'es' ? ph.outputs_es : ph.outputs_en }
    ];
    mount.innerHTML = blocks
      .map(function (b) {
        return (
          '<article class="card"><h4>' +
          b.title +
          '</h4><ul>' +
          b.items
            .map(function (x) {
              return '<li>' + x + '</li>';
            })
            .join('') +
          '</ul></article>'
        );
      })
      .join('');
    var cite = mount.parentElement.querySelector('[data-road-source]');
    if (cite) cite.setAttribute('data-source', ph.source);
  }

  function initWrapped(wrapped) {
    var list = document.getElementById('wrapped-list');
    if (!list) return;
    list.innerHTML = (lang === 'es' ? wrapped.es : wrapped.en)
      .map(function (item) {
        return '<li>' + item + '</li>';
      })
      .join('');
    var btn = document.getElementById('wrapped-copy');
    if (btn && btn.dataset.bound !== '1') {
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var text = (lang === 'es' ? wrapped.es : wrapped.en).join('\n• ');
        navigator.clipboard.writeText('FIBRA · 11 Dec 2026\n• ' + text).then(function () {
          btn.classList.add('copied');
          btn.classList.add('copied');
          setTimeout(function () {
            btn.classList.remove('copied');
          }, 2000);
        });
      });
    }
  }

  function refreshTrack() {
    var panels = document.querySelectorAll('.track-panel');
    document.querySelectorAll('.track-tab').forEach(function (t) {
      var idx = parseInt(t.getAttribute('data-track'), 10) || 0;
      t.classList.toggle('active', idx === activeTrack);
    });
    panels.forEach(function (p, i) {
      p.hidden = i !== activeTrack;
    });
  }

  document.querySelectorAll('.track-tab').forEach(function (tab) {
    tab.addEventListener('click', function (e) {
      e.stopPropagation();
      activeTrack = parseInt(tab.getAttribute('data-track'), 10) || 0;
      refreshTrack();
    });
  });
  refreshTrack();

  function buildCharts() {
    var max = 140000;
    var specs = [
      { id: 'deals', label: 'Deals', h: 23 },
      { id: 'ventures-network', label: 'Ventures', h: 13 },
      { id: 'participants', label: 'Participants', h: 1400 },
      { id: 'green-jobs', label: 'Jobs', h: 1000 }
    ];
    var wrap = document.getElementById('impact-chart');
    if (!wrap) return;
    wrap.innerHTML = '';
    specs.forEach(function (s) {
      var pct = Math.max(12, Math.round((s.h / max) * 100));
      var col = document.createElement('div');
      col.className = 'chart-bar';
      col.innerHTML =
        '<div class="chart-bar__fill" data-height="' +
        pct +
        '" data-tip="' +
        s.label +
        '" style="height:0"></div><span class="chart-bar__lbl">' +
        s.label +
        '</span>';
      wrap.appendChild(col);
    });
    animateBarsInSlide(document.querySelector('[data-slide-impact]'));
  }

  /* Nav */
  document.addEventListener('keydown', function (e) {
    if (printMode || reader) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      next();
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prev();
    }
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      drawer.classList.remove('open');
    }
  });

  var touchX = 0;
  if (stage) {
    stage.addEventListener(
      'touchstart',
      function (e) {
        touchX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    stage.addEventListener(
      'touchend',
      function (e) {
        if (printMode || reader) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) {
          if (dx < 0) next();
          else prev();
        }
      },
      { passive: true }
    );
    stage.addEventListener('click', function (e) {
      if (printMode || reader || e.target.closest('button,a,input,.source-chip,.network-node,.op-tab,.phase-btn,.track-tab')) return;
      var r = frame.getBoundingClientRect();
      if (e.clientX - r.left > r.width / 2) next();
      else prev();
    });
  }

  initDots();
  initRail();
  initMenu();
  slides.forEach(function (s, i) {
    var n = s.querySelector('.slide-index');
    if (n) n.textContent = i + 1 + ' / ' + slides.length;
  });

  if (printMode) {
    document.body.classList.add('print-all');
    slides.forEach(function (s) {
      s.classList.add('active');
    });
  } else if (!reader) {
    var h = parseInt(location.hash.replace('#', ''), 10);
    setSlide(isNaN(h) ? 0 : h - 1, { skipVT: true, force: true });
    window.addEventListener('resize', scaleStage);
    animateCountersInSlide(slides[current]);
    animateBarsInSlide(slides[current]);
  } else {
    slides.forEach(function (s) {
      s.classList.add('active');
    });
  }
})();