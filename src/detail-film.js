export function bindDetailFilm(signal) {
  const shot = document.querySelector('[data-detail-clip]');
  if (!shot) return;

  const video = shot.querySelector('video');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  video.defaultMuted = true;
  video.muted = true;

  function synchronize() {
    video.autoplay = !reducedMotion.matches && !document.hidden;
    if (!video.autoplay) {
      video.pause();
    } else {
      // The first frame remains visible if autoplay is blocked.
      video.play().catch(() => {});
    }
  }

  const showVideo = () => shot.classList.add('video-playing');
  video.addEventListener('playing', showVideo, { signal });
  video.addEventListener('error', () => shot.classList.remove('video-playing'), { signal });
  document.addEventListener('visibilitychange', synchronize, { signal });
  reducedMotion.addEventListener('change', synchronize, { signal });
  signal.addEventListener('abort', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }, { once: true });

  if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) showVideo();
  synchronize();
}
