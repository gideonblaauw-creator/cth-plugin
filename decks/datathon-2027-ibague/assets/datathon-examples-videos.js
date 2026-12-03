(function () {
  var MAP_SRC = "https://decks.cleantechhub.net/air4u-living-lab-map/";

  document.querySelectorAll(".cth-video-tap").forEach(function (video) {
    video.addEventListener("click", function (e) {
      if (e.target === video) {
        if (video.paused) {
          video.play();
        } else {
          video.pause();
        }
      }
    });
  });

  document.querySelectorAll("[data-prevent-swipe]").forEach(function (wrap) {
    wrap.addEventListener(
      "wheel",
      function (e) {
        e.stopPropagation();
      },
      { passive: true }
    );
    wrap.addEventListener("mousedown", function (e) {
      e.stopPropagation();
    });
    wrap.addEventListener("touchstart", function (e) {
      e.stopPropagation();
    });
  });

  function loadAir4uMap(slide) {
    if (!slide) {
      return;
    }
    var iframe = slide.querySelector(".cth-air4u-iframe");
    if (iframe && !iframe.getAttribute("src")) {
      iframe.setAttribute("src", iframe.getAttribute("data-lazy-src") || MAP_SRC);
    }
  }

  function onSlideChanged(event) {
    var slide = event.currentSlide;
    if (slide && slide.getAttribute("data-cth-type") === "datathon-examples") {
      loadAir4uMap(slide);
    }
  }

  if (typeof Reveal !== "undefined") {
    Reveal.on("slidechanged", onSlideChanged);
    Reveal.on("ready", function () {
      loadAir4uMap(Reveal.getCurrentSlide());
    });
  }
})();