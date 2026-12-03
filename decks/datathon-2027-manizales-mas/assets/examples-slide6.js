(function () {
  const MAP_URL = "https://decks.cleantechhub.net/air4u-living-lab-map/";

  document
    .querySelectorAll(".cth-slide--datathon-examples video.cth-video-tile__media")
    .forEach((video) => {
      video.addEventListener("click", () => {
        if (video.paused) video.play();
        else video.pause();
      });
    });

  const examplesSlide = document.querySelector(".cth-slide--datathon-examples");
  const iframe = document.querySelector(".cth-map-embed__frame");
  const wrap = document.querySelector(".cth-map-embed[data-prevent-swipe]");

  if (wrap) {
    wrap.addEventListener(
      "wheel",
      (e) => {
        e.stopPropagation();
      },
      { passive: true }
    );
    wrap.addEventListener("keydown", (e) => e.stopPropagation());
    wrap.addEventListener("mousedown", () => {
      const frame = wrap.querySelector("iframe");
      if (frame) frame.focus();
    });
  }

  function loadMapIfActiveFixed() {
    if (!iframe || iframe.getAttribute("src")) return;
    const reveal = window.Reveal;
    if (!reveal || !examplesSlide) return;
    const current = reveal.getCurrentSlide();
    if (current === examplesSlide) {
      iframe.setAttribute("src", iframe.dataset.src || MAP_URL);
    }
  }

  function bindReveal() {
    if (!window.Reveal) return;
    window.Reveal.on("slidechanged", loadMapIfActiveFixed);
    window.Reveal.on("ready", loadMapIfActiveFixed);
    loadMapIfActiveFixed();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindReveal);
  } else {
    bindReveal();
  }
  window.addEventListener("load", bindReveal);
})();