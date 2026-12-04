import { bindMasterFilm } from './master-film.js';
import { videoUrl } from './site-paths.js';

export function bindDetailFilm(signal) {
  const shot = document.querySelector('[data-detail-clip]');
  if (!shot) return;

  const selectChapter = bindMasterFilm(
    shot, shot.querySelector('video'), videoUrl,
    matchMedia('(prefers-reduced-motion: reduce)'), signal,
  );
  selectChapter(shot.dataset.detailClip);
}
