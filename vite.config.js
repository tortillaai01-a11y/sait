import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig } from 'vite';
import { renderDocument, robots, routePath, routes, sitemap } from './scripts/render-document.mjs';

const aliases = { service: 'truckrepairs', cargo: 'cargotransportation' };

function staticPages() {
  let config;
  const out = () => resolve(config.root, config.build.outDir);
  const fileName = (name) => name === '404' ? '404.html' : name ? name + '/index.html' : 'index.html';

  function serve(loadPage, preview = false) {
    return async (request, response, next) => {
      if (!['GET', 'HEAD'].includes(request.method)) return next();
      const url = new URL(request.url, 'http://127.0.0.1');
      const prefix = config.base;
      if (!url.pathname.startsWith(prefix)) return next();
      const pathname = '/' + url.pathname.slice(prefix.length);
      const legacy = pathname === '/' ? url.searchParams.get('page') : null;
      const normalized = pathname.replace(/\/index\.html$/, '/');
      const normalizedName = normalized.replace(/^\/|\/$/g, '');
      const alias = normalizedName.replace(/\.html$/, '');
      const aliasRoute = Object.hasOwn(aliases, alias) ? aliases[alias] : null;
      const name = routes.includes(legacy) ? legacy : aliasRoute ?? (routes.includes(normalizedName) ? normalizedName : '404');
      const validPath = routes.includes(legacy) || aliasRoute ||
        (name !== '404' && [routePath(name), routePath(name).replace(/\/$/, ''), '/' + fileName(name)].includes(pathname));
      if (!validPath && pathname !== '/404.html' && (pathname.startsWith('/@')
        || /^\/(?:src|node_modules|assets|images|video)\//.test(pathname)
        || /\.[a-z0-9]+$/i.test(pathname) && !pathname.endsWith('.html'))) return next();

      response.setHeader('X-Robots-Tag', robots);
      if (validPath && (pathname !== routePath(name) || legacy === name)) {
        if (legacy === name) url.searchParams.delete('page');
        response.statusCode = 301;
        response.setHeader('Location', prefix.slice(0, -1) + routePath(name) + url.search);
        response.end();
        return;
      }

      try {
        const html = await loadPage(validPath ? name : '404', request.url);
        response.statusCode = validPath ? 200 : 404;
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        response.end(request.method === 'HEAD' ? undefined : html);
      } catch (error) {
        if (preview && error.code === 'ENOENT') return next();
        next(error);
      }
    };
  }

  const headers = `/*\n  X-Robots-Tag: ${robots}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`;
  // Crawlers need to reach the page to see noindex. The production sitemap is not advertised on preview.
  const robotsFile = 'User-agent: *\nDisallow:\n';
  return {
    name: 'kom-avto-static-pages',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
        const file = pathname === config.base + 'robots.txt' ? [robotsFile, 'text/plain']
          : pathname === config.base + 'sitemap.xml' ? [sitemap(), 'application/xml'] : null;
        if (!file || !['GET', 'HEAD'].includes(request.method)) return next();
        response.setHeader('Content-Type', file[1] + '; charset=utf-8');
        response.setHeader('X-Robots-Tag', robots);
        response.end(request.method === 'HEAD' ? undefined : file[0]);
      });
      server.middlewares.use(serve(async (name, url) => {
        const template = await readFile(resolve(config.root, 'index.html'), 'utf8');
        return renderDocument(await server.transformIndexHtml(url, template), name, config.base);
      }));
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, response, next) => {
        response.setHeader('X-Robots-Tag', robots);
        next();
      });
      server.middlewares.use(serve((name) => readFile(resolve(out(), fileName(name))), true));
    },
    async closeBundle() {
      if (config.command !== 'build' || config.isPreview || !config.build.write) return;
      const template = await readFile(resolve(out(), 'index.html'), 'utf8');
      if (!template.includes('<!-- page-meta -->')) throw new Error('Static HTML metadata placeholder is missing');
      await Promise.all([...routes, '404'].map(async (name) => {
        const target = resolve(out(), fileName(name));
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, renderDocument(template, name, config.base));
      }));
      await Promise.all([
        writeFile(resolve(out(), 'robots.txt'), robotsFile),
        writeFile(resolve(out(), 'sitemap.xml'), sitemap()),
        writeFile(resolve(out(), '_headers'), headers),
        writeFile(resolve(out(), '_redirects'), [
          ...Object.entries(aliases).flatMap(([alias, name]) => [`${config.base}${alias} ${config.base}${name}/ 301`, `${config.base}${alias}.html ${config.base}${name}/ 301`]),
          ...routes.filter(name => name && !name.includes('/')).map(name => `${config.base} page=${name} ${config.base}${name}/ 301!`),
        ].join('\n') + '\n'),
      ]);
    },
  };
}

export default defineConfig({ appType: 'mpa', plugins: [staticPages()] });
