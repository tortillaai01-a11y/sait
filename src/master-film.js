const framesPerSecond = 24;
// Half-open frame ranges in the browser edit of the film.
export const ranges = {
  parts: [0, 59],
  service: [59, 121],
  cargo: [121, 198],
};

export function bindMasterFilm(stage, video, source, reducedMotion, signal) {
  let chapter = null;
  let inView = false;
  let waitingForStart = false;
  let completed = false;
  let failed = false;
  let playbackBlocked = false;
  let starting = false;
  let revision = 0;
  let cancelFrame;

  const inMotionArea = () => chapter && inView && !document.hidden && !reducedMotion.matches;
  const canPlay = () => inMotionArea() && !failed;

  function updateLight() {
    stage.toggleAttribute('data-ambient', Boolean(inMotionArea() && (completed || failed || playbackBlocked)));
  }

  function stop() {
    revision += 1;
    starting = false;
    cancelFrame?.();
    cancelFrame = undefined;
    video.pause();
  }

  function watchFrames(attempt) {
    function onFrame(time) {
      cancelFrame = undefined;
      if (attempt !== revision || !canPlay() || video.paused) return;
      const [start, end] = ranges[chapter];
      const frame = Math.floor(time * framesPerSecond + 0.001);
      if (frame >= start && frame < end) stage.classList.add('master-ready');
      if (frame >= end) stage.classList.remove('master-ready');
      if (frame >= end - 1) {
        completed = true;
        video.pause();
        updateLight();
      } else {
        watchFrames(attempt);
      }
    }

    if (video.requestVideoFrameCallback) {
      const id = video.requestVideoFrameCallback((_, metadata) => onFrame(metadata.mediaTime));
      cancelFrame = () => video.cancelVideoFrameCallback(id);
    } else {
      const id = requestAnimationFrame(() => onFrame(video.currentTime));
      cancelFrame = () => cancelAnimationFrame(id);
    }
  }

  function synchronize() {
    updateLight();
    if (!canPlay()) {
      stop();
      if (reducedMotion.matches) stage.classList.remove('master-ready');
      return;
    }
    if (!video.hasAttribute('src')) {
      video.preload = 'auto';
      video.src = source;
    }
    if (video.readyState < HTMLMediaElement.HAVE_METADATA) return;
    if (waitingForStart) {
      waitingForStart = false;
      const start = ranges[chapter][0] / framesPerSecond;
      if (Math.abs(video.currentTime - start) > 0.0001) video.currentTime = start;
    }
    if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
      || playbackBlocked || completed || starting || !video.paused) return;

    starting = true;
    const attempt = revision;
    video.play().then(() => {
      if (attempt !== revision) return;
      starting = false;
      watchFrames(attempt);
    }).catch(() => {
      if (attempt !== revision) return;
      starting = false;
      playbackBlocked = true;
      stage.classList.remove('master-ready');
      updateLight();
    });
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    synchronize();
  }, { threshold: 0.1 });
  observer.observe(stage);

  for (const event of ['loadedmetadata', 'loadeddata', 'seeked']) {
    video.addEventListener(event, synchronize, { signal });
  }
  video.addEventListener('ended', () => {
    if (chapter !== 'cargo' || !video.ended) return;
    // The browser can reach the end before its final frame callback is delivered.
    completed = true;
    stage.classList.add('master-ready');
    updateLight();
  }, { signal });
  video.addEventListener('error', () => {
    failed = true;
    stop();
    stage.classList.remove('master-ready');
    updateLight();
  }, { signal });
  document.addEventListener('visibilitychange', synchronize, { signal });
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches && chapter) {
      completed = false;
      waitingForStart = true;
      playbackBlocked = false;
    }
    synchronize();
  }, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    stop();
    video.removeAttribute('src');
    video.load();
  }, { once: true });

  return (name) => {
    if (name === chapter) return;
    stop();
    // Hold the road frame as the contacts section rises over it.
    if (name || chapter !== 'cargo') stage.classList.remove('master-ready');
    chapter = name;
    playbackBlocked = false;
    waitingForStart = Boolean(name);
    completed = false;
    synchronize();
  };
}
