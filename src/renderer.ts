const video = document.getElementById("overlay-video") as HTMLVideoElement;

video.muted = false;
video.volume = 1;
video.loop = false;
video.style.visibility = "hidden";

window.electronAPI.onPlay((fileName) => {
  video.pause();
  video.removeAttribute("src");
  video.load();
  video.style.visibility = "hidden";

  video.src = `/videos/${fileName}`;
  video.currentTime = 0;
  video.onloadeddata = () => {
    video.style.visibility = "visible";
    void video.play();
  };
});

video.addEventListener("ended", () => {
  window.electronAPI.videoEnded();
});

video.addEventListener("error", () => {
  console.error("video error", video.error);
});
