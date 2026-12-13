(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var printMode = params.has('print');
  var stillMode = params.has('still') || params.has('rm');
  var reducedMotion = params.has('rm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = {
    lang: localStorage.getItem('biosphere-lang') || 'en',
    chapter: 0,
    reader: params.get('mode') === 'reader',
    data: null,
    engine: null,
    drawerKey: null
  };

  var FORMATIONS = window.BiosphereFormations;
  var canvas = document.getElementById('biosphere-canvas');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.deck .chapter'));
  var frame = document.querySelector('.deck-frame');
  var stage = document.querySelector('.deck-stage');

  function $(sel) {
    return document.querySelector(sel);
  }

  function t(path) {
    var parts = path.split('.');
    var o = state.data && state.data.i18n[state.lang];
    for (var i = 0; i < parts.length; i++) {
      if (!o) return '';
      o = o[parts[i]];
    }
    return o || '';
  }

  function scaleStage() {
    if (!frame || !stage || printMode || state.reader) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var scale = Math.min(vw / 1920, vh / 1080) * 0.98;
    frame.style.width = Math.round(1920 * scale) + 'px';
    frame.style.height = Math.round(1080 * scale) + 'px';
    stage.style.transform = 'scale(' + scale + ')';
  }

  function applyI18n() {
    if (!state.data) return;
    var ch = state.data.i18n[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = key.split('.').reduce(function (acc, k) {
        return acc && acc[k];
      }, ch);
      if (val != null) el.textContent = val;
    });
    slides.forEach(function (slide, i) {
      var c = ch.chapters[i];
      if (!c) return;
      var kicker = slide.querySelector('[data-ch="kicker"]');
      var title = slide.querySelector('[data-ch="title"]');
      var subtitle = slide.querySelector('[data-ch="subtitle"]');
      var body = slide.querySelector('[data-ch="body"]');
      var kpi = slide.querySelector('[data-ch="kpi"]');
      var kpiNote = slide.querySelector('[data-ch="kpi-note"]');
      if (kicker) kicker.textContent = c.kicker;
      if (title) title.textContent = c.title;
      if (subtitle) subtitle.textContent = c.subtitle;
      if (body) body.textContent = c.body;
      if (kpi && c.kpi_primary) kpi.textContent = c.kpi_primary;
      if (kpiNote && c.kpi_primary_note) kpiNote.textContent = c.kpi_primary_note;
    });

    document.querySelectorAll('[data-hub-label]').forEach(function (btn) {
      var id = btn.getAttribute('data-hub-label');
      if (ch.hub_names && ch.hub_names[id]) btn.textContent = ch.hub_names[id];
    });

    var kpiGrid = document.getElementById('kpi-grid');
    if (kpiGrid && state.data.kpis_verified) {
      kpiGrid.innerHTML = '';
      state.data.kpis_verified.forEach(function (k) {
        var card = document.createElement('div');
        card.className = 'kpi-card plaque';
        card.innerHTML =
          '<span class="kpi-val">' +
          (state.lang === 'es' ? k.value_es : k.value_en) +
          '</span><span class="kpi-lbl">' +
          (state.lang === 'es' ? k.label_es : k.label_en) +
          '</span>';
        kpiGrid.appendChild(card);
      });
    }

    refreshCapitalPlaque();
    refreshCohortPlaque();
    refreshDrawerIfOpen();
    document.getElementById('btn-lang').textContent = ch.lang_toggle;
    var modeBtn = document.getElementById('btn-mode');
    if (modeBtn) modeBtn.textContent = state.reader ? ch.mode_room : ch.mode_reader;
    var sourceLink = document.querySelector('[data-drawer="source"]');
    if (sourceLink && state.data && state.data.source_url) {
      sourceLink.href = state.data.source_url;
      if (!sourceLink.textContent) sourceLink.textContent = state.data.source_url;
    }
  }

  function refreshCapitalPlaque() {
    var el = document.getElementById('capital-breakdown');
    if (!el || !state.data) return;
    var lines = state.data.capital_lines.map(function (line) {
      var label = state.lang === 'es' ? line.label_es : line.label_en;
      return '<li><span class="cap-label">' + label + '</span><span class="cap-amt">' + line.amount_display + '</span></li>';
    });
    var totalLabel =
      state.lang === 'es'
        ? 'Total verificado'
        : 'Verified total';
    el.innerHTML =
      '<p class="cap-total">' +
      totalLabel +
      ': <strong>' +
      state.data.capital_total_exact_display +
      '</strong></p><ul class="cap-list">' +
      lines.join('') +
      '</ul>';
  }

  function refreshCohortPlaque() {
    var el = document.getElementById('cohort-rings');
    if (!el || !state.data) return;
    el.innerHTML = state.data.hubs
      .map(function (h) {
        var name = state.data.i18n[state.lang].hub_names[h.id] || h.id;
        return '<div class="ring-stat"><b>' + h.ventures_2026 + '</b><span>' + name + '</span></div>';
      })
      .join('');
  }

  function refreshDrawerIfOpen() {
    if (!state.drawerKey || !state.data) return;
    var ev = state.data.evidence[state.drawerKey];
    if (!ev) return;
    var drawer = document.getElementById('source-drawer');
    drawer.querySelector('[data-drawer="title"]').textContent =
      state.lang === 'es' ? ev.title_es : ev.title_en;
    drawer.querySelector('[data-drawer="body"]').textContent =
      state.lang === 'es' ? ev.body_es : ev.body_en;
    var sourceEl = drawer.querySelector('[data-drawer="source"]');
    sourceEl.href = state.data.source_url;
    sourceEl.textContent = state.data.source_url;
  }

  function openDrawer(key) {
    state.drawerKey = key;
    var drawer = document.getElementById('source-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    refreshDrawerIfOpen();
  }

  function closeDrawer() {
    state.drawerKey = null;
    var drawer = document.getElementById('source-drawer');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function setChapter(index) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach(function (s, i) {
      s.classList.toggle('active', i === index);
    });
    state.chapter = index;
    var num = index + 1;
    var chapterLabel = document.getElementById('hud-chapter');
    if (chapterLabel) chapterLabel.textContent = String(num).padStart(2, '0') + ' / 10';

    document.querySelectorAll('.hud-dots button').forEach(function (btn, i) {
      btn.classList.toggle('active', i === index);
      btn.setAttribute('aria-current', i === index ? 'true' : 'false');
    });

    if (state.engine && FORMATIONS[num]) {
      state.engine.clearFocus();
      state.engine.setFormation(FORMATIONS[num]);
    }

    updateHubCard(null);
    if (!printMode && !state.reader) {
      history.replaceState(null, '', '#' + num);
    }
  }

  function updateHubCard(hubId) {
    var card = document.getElementById('hub-dossier');
    document.querySelectorAll('[data-hub-btn]').forEach(function (btn) {
      var on = !!hubId && btn.getAttribute('data-hub-btn') === hubId;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (!card || !state.data) return;
    if (!hubId) {
      card.hidden = true;
      return;
    }
    var hub = state.data.hubs.find(function (h) {
      return h.id === hubId;
    });
    if (!hub) return;
    var ch = state.data.i18n[state.lang];
    card.hidden = false;
    card.querySelector('[data-hub="name"]').textContent = ch.hub_names[hub.id];
    card.querySelector('[data-hub="ventures"]').textContent = hub.ventures_2026;
    card.querySelector('[data-hub="clp"]').textContent = hub.clp_2026;
    card.querySelector('[data-hub="ventures-lbl"]').textContent = ch.hub_card_ventures;
    card.querySelector('[data-hub="clp-lbl"]').textContent = ch.hub_card_clp;
    if (state.engine) state.engine.focusHubById(hubId);
  }

  function pointerOnStage(ev) {
    if (!state.engine || !stage) return;
    var rect = stage.getBoundingClientRect();
    var scale = 1920 / rect.width;
    var x = (ev.clientX - rect.left) * scale;
    var y = (ev.clientY - rect.top) * scale;
    var repel = ev.shiftKey;
    state.engine.setPointer(x, y, true, repel);
  }

  function initHud() {
    document.getElementById('btn-lang').addEventListener('click', function () {
      state.lang = state.lang === 'en' ? 'es' : 'en';
      localStorage.setItem('biosphere-lang', state.lang);
      applyI18n();
    });

    document.getElementById('btn-mode').addEventListener('click', function () {
      state.reader = !state.reader;
      document.body.classList.toggle('reader-mode', state.reader);
      scaleStage();
      applyI18n();
    });

    document.getElementById('btn-prev').addEventListener('click', function () {
      setChapter(state.chapter - 1);
    });
    document.getElementById('btn-next').addEventListener('click', function () {
      setChapter(state.chapter + 1);
    });

    document.querySelectorAll('.hud-dots button').forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        setChapter(i);
      });
    });

    document.getElementById('btn-pulse').addEventListener('click', function () {
      if (state.engine) state.engine.pulse();
    });

    document.getElementById('btn-scatter').addEventListener('click', function () {
      if (state.engine) state.engine.scatter();
    });
    document.getElementById('btn-regroup').addEventListener('click', function () {
      if (state.engine) state.engine.regroup();
    });

    document.querySelectorAll('[data-hub-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateHubCard(btn.getAttribute('data-hub-btn'));
      });
    });

    document.querySelectorAll('[data-evidence]').forEach(function (chip) {
      chip.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openDrawer(chip.getAttribute('data-evidence'));
      });
    });

    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('source-drawer').addEventListener('click', function (ev) {
      if (ev.target === document.getElementById('source-drawer')) closeDrawer();
    });

    stage.addEventListener('pointermove', pointerOnStage);
    stage.addEventListener('pointerleave', function () {
      if (state.engine) state.engine.setPointer(0, 0, false, false);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeDrawer();
      if (printMode) return;
      if (ev.target.closest('#source-drawer')) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown' || ev.key === ' ') {
        ev.preventDefault();
        setChapter(state.chapter + 1);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault();
        setChapter(state.chapter - 1);
      }
    });
  }

  function chapterFromHash() {
    var h = parseInt(window.location.hash.replace('#', ''), 10);
    if (!isNaN(h) && h >= 1 && h <= 10) return h - 1;
    return 0;
  }

  function exposeTestApi() {
    window.__BIOSPHERE_DECK__ = {
      setChapter: setChapter,
      setLang: function (lang) {
        state.lang = lang;
        applyI18n();
      },
      openDrawer: openDrawer,
      getLang: function () {
        return state.lang;
      },
      getEngine: function () {
        return state.engine;
      },
      getPlaqueRects: function () {
        return Array.prototype.slice
          .call(document.querySelectorAll('.chapter.active .plaque'))
          .map(function (el) {
            var r = el.getBoundingClientRect();
            return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height };
          });
      },
      getHudRect: function () {
        var h = document.querySelector('.hud-bar');
        return h ? h.getBoundingClientRect() : null;
      }
    };
  }

  fetch('data/kpis.json')
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      state.data = data;
      if (stillMode || reducedMotion) document.body.classList.add('still-mode');
      if (printMode) document.body.classList.add('print-mode');
      if (state.reader) document.body.classList.add('reader-mode');

      state.engine = new window.BiosphereEngine(canvas, {
        staticMode: stillMode || reducedMotion
      });

      initHud();
      applyI18n();
      setChapter(chapterFromHash());
      scaleStage();
      window.addEventListener('resize', scaleStage);
      exposeTestApi();
    })
    .catch(function (err) {
      console.error('Failed to load KPI data', err);
    });
})();