(() => {
  "use strict";

  const params = new URLSearchParams(location.search);
  const reduceMotion = params.has("rm") || params.has("print") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = reduceMotion || params.has("still");
  const printAll = params.has("print");

  if (still) document.body.classList.add("still");
  if (reduceMotion) document.body.classList.add("rm");
  if (printAll) document.body.classList.add("print-all");

  let DATA = null;
  let lang = localStorage.getItem("rein-terminal-lang") === "es" ? "es" : "en";
  let reader = params.has("reader") || localStorage.getItem("rein-terminal-reader") === "1";
  let current = 0;
  let slides = [];
  let hubFocus = null;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function t(key) {
    const parts = key.split(".");
    let o = DATA?.i18n?.[lang];
    for (const p of parts) o = o?.[p];
    return o ?? key;
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      const val = t(k);
      if (val && val !== k) el.textContent = val;
    });
    $$("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      const val = t(k);
      if (val && val !== k) el.innerHTML = val;
    });
    const tickerText = t("ticker");
    $$("#ticker-text, #ticker-dup").forEach((el) => {
      if (el) el.textContent = tickerText;
    });
    const langBtn = $("#btn-lang");
    if (langBtn) langBtn.textContent = t("langToggle");
    const readerBtn = $("#btn-reader");
    if (readerBtn) readerBtn.textContent = reader ? t("roomMode") : t("readerMode");
    $$(".audit-chip").forEach((chip) => {
      const label = chip.querySelector(".audit-label");
      if (label) label.textContent = t("auditLabel");
    });
    $$(".hub-badge .hub-name").forEach((el) => {
      const id = el.dataset.hubId;
      const hub = DATA.hubs.find((h) => h.id === id);
      if (hub) el.textContent = hubName(hub);
    });
    const sectors = t("scene02.sectorTags");
    const sectorBox = $("#sector-pills");
    if (sectorBox && Array.isArray(sectors)) {
      sectorBox.innerHTML = sectors.map((s) => `<span>${s}</span>`).join("");
    }
    const th = t("tableHead");
    if (th && typeof th === "object") {
      $$(".hub-table thead th").forEach((cell, i) => {
        const keys = ["id", "hub", "inc", "clp", "sts"];
        if (keys[i]) cell.textContent = th[keys[i]];
      });
    }
    $$(".bottom-ticker-text").forEach((el) => {
      el.textContent = t("bottomTicker");
    });
    const chLbl = $("#drawer-chapter-label");
    if (chLbl) chLbl.textContent = t("drawerChapter");
    $$("[data-i18n-ca]").forEach((el) => {
      const k = el.getAttribute("data-i18n-ca");
      const val = t(`scene09.${k}`);
      if (val) el.textContent = val;
    });
  $$(".prog-hub-row span:first-child").forEach((el) => {
    const key = el.dataset.hubKey;
    if (key) el.textContent = hubName(DATA.hubs.find((h) => h.id === key) || { name: el.textContent });
  });
    $$("#hub-sort option").forEach((opt, i) => {
      const keys = ["sortVentures", "sortClp", "sortName"];
      if (keys[i]) opt.textContent = t(keys[i]);
    });
    if (cmdInput) cmdInput.placeholder = t("cmdPlaceholder");
    refreshDrawerIfOpen();
    renderHubMatrix();
  }

  function hubName(hub) {
    if (lang === "es") {
      const map = { Colombia: "Colombia", Peru: "Perú", "Costa Rica": "Costa Rica", Guatemala: "Guatemala", "El Salvador": "El Salvador" };
      return map[hub.name] || hub.name;
    }
    return hub.name;
  }

  function scaleStage() {
    if (reader || printAll) return;
    const frame = $(".deck-frame");
    const stage = $(".deck-stage");
    if (!frame || !stage) return;
    const vw = innerWidth;
    const vh = innerHeight;
    const scale = Math.min(vw / 1920, (vh - 90) / 1080) * 0.98;
    frame.style.width = Math.round(1920 * scale) + "px";
    frame.style.height = Math.round(1080 * scale) + "px";
    stage.style.transform = `scale(${scale})`;
  }

  function setSlide(i) {
    if (!slides.length) return;
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, idx) => s.classList.toggle("active", idx === i));
    current = i;
    $$(".deck-chrome .dots button").forEach((b, idx) => b.classList.toggle("active", idx === i));
    if (!reader && !printAll) {
      const hash = "#" + (i + 1);
      if (location.hash !== hash) history.replaceState(null, "", hash);
    }
  }

  function slideFromHash() {
    const h = location.hash.replace(/^#/, "");
    if (!h) return 0;
    const n = parseInt(h, 10);
    return !isNaN(n) && n >= 1 ? n - 1 : 0;
  }

  function toggleReader() {
    reader = !reader;
    localStorage.setItem("rein-terminal-reader", reader ? "1" : "0");
    document.body.classList.toggle("reader-mode", reader);
    if (reader) slides.forEach((s) => s.classList.add("active"));
    else setSlide(current);
    scaleStage();
    applyI18n();
  }

  function toggleLang() {
    lang = lang === "en" ? "es" : "en";
    localStorage.setItem("rein-terminal-lang", lang);
    applyI18n();
  }

  /* Command palette */
  const palette = $("#cmd-palette");
  const cmdInput = $("#cmd-input");
  const cmdList = $("#cmd-list");

  function buildCmdItems() {
    const items = [];
    DATA.scenes.forEach((sc, i) => {
      items.push({
        id: `scene-${sc.id}`,
        label: lang === "es" ? `Escena ${sc.id}` : `Scene ${sc.id}`,
        meta: t(`scene${sc.id}.tag`),
        run: () => setSlide(i),
      });
    });
    DATA.hubs.forEach((h) => {
      items.push({
        id: `hub-${h.id}`,
        label: hubName(h),
        meta: h.code,
        run: () => {
          const hubScene = slides.findIndex((s) => s.dataset.hub === h.id);
          if (hubScene >= 0) setSlide(hubScene);
          else {
            setSlide(5);
            hubFocus = h.id;
            renderHubMatrix();
          }
        },
      });
    });
    items.push(
      { id: "lang", label: lang === "en" ? "Toggle ES" : "Alternar EN", meta: "lang", run: toggleLang },
      { id: "reader", label: reader ? t("roomMode") : t("readerMode"), meta: "view", run: toggleReader }
    );
    return items;
  }

  let cmdItems = [];
  let cmdFilter = "";

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = "";
    const q = cmdFilter.trim().toLowerCase();
    const filtered = cmdItems.filter(
      (it) => !q || it.label.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q) || it.id.includes(q)
    );
    filtered.forEach((it, idx) => {
      const li = document.createElement("li");
      li.textContent = `${it.label} — ${it.meta}`;
      li.dataset.idx = String(idx);
      if (idx === 0) li.classList.add("active");
      li.addEventListener("click", () => {
        it.run();
        closePalette();
      });
      cmdList.appendChild(li);
    });
  }

  function openPalette() {
    cmdItems = buildCmdItems();
    cmdFilter = "";
    if (cmdInput) cmdInput.value = "";
    renderCmdList();
    palette.classList.add("open");
    palette.removeAttribute("hidden");
    palette.setAttribute("aria-hidden", "false");
    cmdInput?.focus();
  }

  function closePalette() {
    if (!palette) return;
    palette.classList.remove("open");
    palette.setAttribute("hidden", "");
    palette.setAttribute("aria-hidden", "true");
  }

  /* Audit drawer */
  const drawer = $("#source-drawer");
  let openAuditId = null;

  function openAudit(auditId) {
    const a = DATA.audits[auditId];
    if (!a) return;
    openAuditId = auditId;
    const loc = a[lang] || a.en;
    $("#drawer-title").textContent = loc.title;
    $("#drawer-body").textContent = loc.body;
    const link = $("#drawer-chapter");
    link.href = a.chapter;
    link.textContent = a.chapter;
    drawer?.classList.add("open");
  }

  function refreshDrawerIfOpen() {
    if (openAuditId && drawer?.classList.contains("open")) openAudit(openAuditId);
  }

  function closeDrawer() {
    drawer?.classList.remove("open");
    openAuditId = null;
  }

  /* Hub matrix */
  function renderHubMatrix() {
    const tbody = $("#hub-tbody");
    const insp = $("#hub-inspector");
    if (!tbody || !DATA) return;

    const filterEl = $("#hub-filter");
    const sortEl = $("#hub-sort");
    const q = (filterEl?.value || "").toLowerCase();
    let rows = [...DATA.hubs];
    const sort = sortEl?.value || "ventures";
    if (sort === "ventures") rows.sort((a, b) => b.ventures2026 - a.ventures2026);
    else if (sort === "clp") rows.sort((a, b) => b.clpApps2026 - a.clpApps2026);
    else rows.sort((a, b) => hubName(a).localeCompare(hubName(b), lang));

    rows = rows.filter(
      (h) => !q || hubName(h).toLowerCase().includes(q) || h.code.toLowerCase().includes(q)
    );

    tbody.innerHTML = "";
    rows.forEach((h) => {
      const tr = document.createElement("tr");
      tr.dataset.hubId = h.id;
      if (hubFocus === h.id) tr.classList.add("is-focus");
      tr.innerHTML = `<td>${h.code}</td><td>${hubName(h)}</td><td>${h.ventures2026}</td><td>${h.clpApps2026}</td><td>${t("online")}</td>`;
      tr.addEventListener("click", () => {
        hubFocus = h.id;
        renderHubMatrix();
      });
      tbody.appendChild(tr);
    });

    const focus = DATA.hubs.find((h) => h.id === hubFocus) || rows[0] && DATA.hubs.find((h) => h.id === rows[0].dataset?.hubId);
    if (insp && focus) {
      const auditMap = { colombia: "colombia", peru: "peru", guatemala: "central-america", "costa-rica": "central-america", "el-salvador": "central-america" };
      const headline = lang === "es"
        ? { colombia: "mayor cohorte de incubación", peru: "convocatoria CLP más activa", guatemala: "ganador regional Piña & Kakaw", "costa-rica": "tres etapas de programa", "el-salvador": "cohorte completa en la red" }[focus.id]
        : focus.headline;
      insp.innerHTML = `
        <h3>${hubName(focus)}</h3>
        <p>${focus.code} · ${t("online")}</p>
        <p>${focus.ventures2026} / ${focus.clpApps2026}</p>
        <p style="margin-top:12px;opacity:0.85">${headline}</p>
        <button type="button" class="audit-chip" data-audit="${auditMap[focus.id] || "hubs"}" style="margin-top:16px">
          <span class="audit-label">${t("auditLabel")}</span> ⓘ
        </button>`;
    }
  }

  function bindAudits() {
    document.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-audit]");
      if (chip) {
        e.stopPropagation();
        openAudit(chip.getAttribute("data-audit"));
      }
    });
    $("#close-drawer")?.addEventListener("click", closeDrawer);
  }

  function initKpiBars() {
    $$(".status-bar i").forEach((bar) => {
      const w = bar.style.getPropertyValue("--w") || bar.dataset.w || "100%";
      bar.style.width = w;
    });
  }

  function initDots() {
    const dots = $(".deck-chrome .dots");
    if (!dots) return;
    dots.innerHTML = "";
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Slide ${i + 1}`);
      b.addEventListener("click", () => setSlide(i));
      dots.appendChild(b);
    });
  }

  function bindKeys() {
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        palette?.classList.contains("open") ? closePalette() : openPalette();
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        openPalette();
        return;
      }
      if (palette?.classList.contains("open")) {
        if (e.key === "Escape") closePalette();
        return;
      }
      if (drawer?.classList.contains("open") && e.key === "Escape") {
        closeDrawer();
        return;
      }
      if (reader) return;
      if (e.target.closest("input, select, .hub-table, .cmd-palette")) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setSlide(current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSlide(current - 1);
      }
    });

    cmdInput?.addEventListener("input", () => {
      cmdFilter = cmdInput.value;
      renderCmdList();
    });
    cmdInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = cmdList?.querySelector("li");
        first?.click();
      }
    });
    palette?.addEventListener("click", (e) => {
      if (e.target === palette) closePalette();
    });
  }

  async function boot() {
    const res = await fetch("data/kpis.json");
    if (!res.ok) throw new Error("kpis.json failed");
    DATA = await res.json();

    slides = $$(".deck-stage .slide");
    initDots();
    initKpiBars();

    if (reader) document.body.classList.add("reader-mode");
    applyI18n();
    renderHubMatrix();

    $("#btn-cmd")?.addEventListener("click", openPalette);
    $("#btn-lang")?.addEventListener("click", toggleLang);
    $("#btn-reader")?.addEventListener("click", toggleReader);
    $("#hub-filter")?.addEventListener("input", renderHubMatrix);
    $("#hub-sort")?.addEventListener("change", renderHubMatrix);

    bindAudits();
    bindKeys();

    const start = printAll ? 0 : slideFromHash();
    if (reader || printAll) slides.forEach((s) => s.classList.add("active"));
    else setSlide(start);

    scaleStage();
    addEventListener("resize", scaleStage);
    addEventListener("hashchange", () => {
      if (!reader) setSlide(slideFromHash());
    });

    document.documentElement.dataset.deckReady = "1";
  }

  boot().catch((err) => {
    console.error(err);
    document.body.insertAdjacentHTML("beforeend", `<p style="color:#f66;padding:2rem">Deck load error: ${err.message}</p>`);
  });
})();