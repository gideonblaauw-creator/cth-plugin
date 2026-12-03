(function () {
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
})();