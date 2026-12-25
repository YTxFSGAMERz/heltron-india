// A hardware decoder can fail *after* the first successful frame. Reveal
// the matched poster immediately and let the browser retry with its fallback
// decoder once. Each take has its own keyed element, including the section.
export function watchVideo(video: HTMLVideoElement, resume?: () => void) {
  function fail() {
    delete video.dataset.show;
    delete video.dataset.frame;
    const error = video.error;
    if (!error || error.code !== error.MEDIA_ERR_DECODE || video.dataset.retried || !video.isConnected) return;
    video.dataset.retried = "true";
    video.load();
    resume?.();
  }
  video.addEventListener("error", fail);
  if (video.error) fail();
  else resume?.();
  return () => {
    video.removeEventListener("error", fail);
    releaseVideo(video);
  };
}

// Effects may restart when the media rate changes. Release only a node
// React actually removed, including the first loop after WebGL takes over.
export function releaseVideo(video: HTMLVideoElement) {
  if (video.isConnected) return;
  video.pause();
  video.removeAttribute("src");
  // A detached <video> can still be reached through the media queries
  // on its <source> children. Unregister them before resetting the decoder.
  for (const source of video.querySelectorAll("source")) {
    source.removeAttribute("media");
    source.removeAttribute("src");
    source.remove();
  }
  video.load();
}
