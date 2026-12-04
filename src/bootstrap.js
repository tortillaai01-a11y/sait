import { base, bindMenu, page } from './site-navigation.js';
import { bindArticleShare } from './article-share.js';
import { bindDetailFilm } from './detail-film.js';

const importedRoute = location.hash.match(/^#page=(parts|truckrepairs|cargotransportation|contacts|privacy)$/)?.[1];
const { signal } = new AbortController();
if (importedRoute && location.pathname === base) {
  location.replace(page(importedRoute));
} else if (document.querySelector('.film-stage')) {
  import('./premium.js').then(({ mountHome }) => mountHome(signal));
} else {
  bindMenu(signal);
  bindArticleShare(signal);
  bindDetailFilm(signal);
}
