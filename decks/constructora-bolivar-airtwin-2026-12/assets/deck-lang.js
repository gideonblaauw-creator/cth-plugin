(function () {
  const STORAGE_KEY = "deck-lang-constructora-bolivar-airtwin-2026-12";
  const params = new URLSearchParams(window.location.search);
  const fromQuery = (params.get("lang") || "").toLowerCase();
  const initial =
    fromQuery === "en" || fromQuery === "es"
      ? fromQuery
      : localStorage.getItem(STORAGE_KEY) || "es";
  const lang = initial === "en" ? "en" : "es";

  function applyDeckLang(next) {
    const l = next === "en" ? "en" : "es";
    document.documentElement.setAttribute("data-deck-lang", l);
    document.documentElement.lang = l;
    if (!/decktape=1|print-pdf/.test(window.location.search)) {
      try {
        localStorage.setItem(STORAGE_KEY, l);
      } catch (_) {}
    }
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === l ? "true" : "false");
    });
    const slug = "constructora-bolivar-airtwin-2026-12";
    const dl = document.querySelector(".pdf-dl-fixed");
    if (dl) {
      const file = l === "en" ? `${slug}-en.pdf` : `${slug}.pdf`;
      dl.href = file;
      dl.setAttribute("download", file);
      const aria =
        l === "en"
          ? dl.getAttribute("data-aria-en") || "Download PDF"
          : dl.getAttribute("data-aria-es") || "Descargar PDF";
      dl.setAttribute("aria-label", aria);
    }
  }

  applyDeckLang(lang);
  window.setDeckLang = applyDeckLang;

  const printing = /decktape=1|print-pdf/.test(window.location.search);

  function bindDeckLangToggle() {
    if (printing) return;
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      if (btn.dataset.deckLangBound === "1") return;
      btn.dataset.deckLangBound = "1";
      btn.addEventListener("click", () => applyDeckLang(btn.getAttribute("data-set-lang")));
    });
    applyDeckLang(document.documentElement.getAttribute("data-deck-lang") || lang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindDeckLangToggle);
  } else {
    bindDeckLangToggle();
  }
})();