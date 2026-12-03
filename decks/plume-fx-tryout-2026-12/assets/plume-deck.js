(function () {
  const PLUME_SLIDE_SELECTOR = '[data-plume-sandbox="1"]';
  const printing =
    /print-pdf/.test(window.location.search) || /decktape=1/.test(window.location.search);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function slideHasPlume(slide) {
    return slide && slide.matches && slide.matches(PLUME_SLIDE_SELECTOR);
  }

  function syncPlume() {
    if (printing || reducedMotion) {
      document.documentElement.classList.add("plume-fluid-off");
      if (window.CthPlumeFluid) window.CthPlumeFluid.stop();
      return;
    }
    document.documentElement.classList.remove("plume-fluid-off");
    const present = document.querySelector(".reveal .slides section.present");
    const onPlume = slideHasPlume(present);
    if (!window.CthPlumeFluid) return;
    if (onPlume) {
      window.CthPlumeFluid.resize();
      window.CthPlumeFluid.start();
    } else {
      window.CthPlumeFluid.stop();
    }
  }

  window.addEventListener("load", () => {
    if (typeof Reveal === "undefined") return;
    Reveal.on("ready", syncPlume);
    Reveal.on("slidechanged", syncPlume);
    Reveal.on("resize", () => {
      if (window.CthPlumeFluid && window.CthPlumeFluid.isRunning()) {
        window.CthPlumeFluid.resize();
      }
    });
    setTimeout(syncPlume, 80);
  });
})();