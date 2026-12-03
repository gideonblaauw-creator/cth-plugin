(function () {
  document
    .querySelectorAll(".cth-slide--datathon-examples video.cth-video-tile__media")
    .forEach((video) => {
      video.addEventListener("click", () => {
        if (video.paused) video.play();
        else video.pause();
      });
    });
})();