import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { loadNews } from './load-news.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = process.argv[2];
if (!output) throw new Error('Pass the destination HTML file to npm run export:html --');

const read = (name) => readFile(resolve(root, name), 'utf8');
const posts = await loadNews();
const imageNames = new Set([
  'logo-white.png', 'logo-emblem.png', 'favicon-emblem.png', 'parts.webp', 'service.webp',
  'hero-truck.webp', 'parts-detail-mobile.webp', 'service-detail-mobile.webp',
  'hero-truck-detail-mobile.webp', 'service-workshop.webp', 'service-workshop-detail-mobile.webp',
  'detail-video-parts.webp', 'detail-video-service.webp', 'detail-video-cargo.webp',
  'contact-road.webp', 'office-entrance.webp', 'messenger-max.svg', 'messenger-whatsapp.svg',
  ...posts.flatMap(post => post.image ? [post.image] : []),
]);
const images = Object.fromEntries(await Promise.all([...imageNames].map(async (name) => {
  const data = await readFile(resolve(root, 'public/images', name));
  const extension = name.split('.').at(-1).toLowerCase();
  const subtype = { jpg: 'jpeg', svg: 'svg+xml' }[extension] ?? extension;
  return [name, `data:image/${subtype};base64,${data.toString('base64')}`];
})));
const movie = await readFile(resolve(root, 'public/video/master-web.mp4'));
const detailMovies = Object.fromEntries(await Promise.all(['parts', 'service', 'cargo'].map(async (theme) => {
  const data = await readFile(resolve(root, 'public/videos', theme + '.mp4'));
  return [theme, `data:video/mp4;base64,${data.toString('base64')}`];
})));

const entry = 'virtual:kom-avto-offline';
const paths = 'virtual:kom-avto-offline-paths';

// File viewers can grant Android's browser access only to this content URI.
// Change views within the same document, including the anchors inside details.
const app = `
import { mountHome } from '/src/premium.js';
import { mountDetails } from '/src/main.js';
const posts = ${JSON.stringify(posts)};

history.scrollRestoration = 'manual';
let route;
let controller;

function showRoute() {
  const params = new URLSearchParams(location.hash.slice(1));
  const next = params.get('page') || '';
  if (next !== route) {
    controller?.abort();
    controller = new AbortController();
    route = next;
    scrollTo({ top: 0, behavior: 'instant' });
    if (route) {
      mountDetails(route, controller.signal, posts);
      document.getElementById('main').focus({ preventScroll: true });
    } else {
      mountHome(controller.signal, posts);
    }
  }
  if (route) {
    const section = document.getElementById(params.get('section'));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      section.scrollIntoView();
    } else {
      scrollTo({ top: 0, behavior: 'instant' });
    }
  }
}

document.addEventListener('click', (event) => {
  if (!route || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('main a[href^="#"], .skip-link');
  const id = link?.hash.slice(1);
  if (!id || !document.getElementById(id)) return;
  event.preventDefault();
  const next = '#' + new URLSearchParams({ page: route, section: id });
  if (location.hash === next) showRoute();
  else location.hash = next;
});
addEventListener('hashchange', showRoute);
showRoute();
`;

const result = await build({
  root,
  configFile: false,
  publicDir: false,
  plugins: [{
    name: 'kom-avto-offline',
    enforce: 'pre',
    resolveId(id) {
      if (id === entry) return '\0' + entry;
      if (id === './site-paths.js') return '\0' + paths;
    },
    load(id) {
      if (id === '\0' + entry) return app;
      if (id === '\0' + paths) return `
        const images = ${JSON.stringify(images)};
        export const base = '#parts';
        export const page = (name) => '#page=' + name;
        export const imageUrl = (name) => images[name];
        const detailMovies = ${JSON.stringify(detailMovies)};
        export const detailVideoUrl = (theme) => detailMovies[theme];
        export const videoUrl = "data:video/mp4;base64,${movie.toString('base64')}";
      `;
    },
  }],
  build: {
    write: false,
    modulePreload: false,
    rollupOptions: { input: entry, output: { format: 'iife', inlineDynamicImports: true } },
  },
});

const bundle = result.output.find((item) => item.type === 'chunk');
const styles = (await Promise.all(['src/premium.css', 'src/details.css', 'src/news.css'].map(read))).join('\n')
  .replace(/url\(['"]?\/images\/([^)'"]+)['"]?\)/g, (_, name) => {
    if (!images[name]) throw new Error('Missing embedded image: ' + name);
    return `url("${images[name]}")`;
  });
const template = await read('index.html');
const html = template
  .replace('/images/favicon-emblem.png', images['favicon-emblem.png'])
  .replace('<link rel="stylesheet" href="/src/site.css" />', () => `<style>\n${styles}\n</style>`)
  .replace('<script type="module" src="/src/bootstrap.js"></script>', () =>
    `<script>\n${bundle.code.replace(/<\/script/gi, '<\\/script')}\n</script>`);
if (html.includes('src="/src/bootstrap.js"') || html.includes('href="/src/site.css"')) {
  throw new Error('Failed to inline the site resources');
}
await writeFile(resolve(output), html);
console.log(resolve(output));
