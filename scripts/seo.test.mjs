import assert from 'node:assert/strict';
import { mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { publicPages, renderDocument, routePath, sitemap } from './render-document.mjs';
import { company } from '../src/company.js';
import { loadNews } from './load-news.mjs';

const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const pages = new Map(publicPages.map((name) => [name, renderDocument(template, name)]));

test('all commercial routes expose their unique page metadata and content in the first response', () => {
  const titles = [];
  const descriptions = [];
  for (const [name, html] of pages) {
    titles.push(html.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.push(html.match(/name="description" content="([^"]+)"/)[1]);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, name);
    assert.ok(html.includes('rel="canonical" href="' + company.origin + routePath(name) + '"'));
    assert.match(html, /name="robots" content="noindex, nofollow"/);
    if (!name.startsWith('news/')) assert.match(html, /property="og:image" content="https:\/\/kom-avto\.ru\/images\//);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.ok(schema['@graph'].some((entry) => entry['@type'] === 'Organization' && entry.email === company.email));
  }
  assert.equal(new Set(titles).size, publicPages.length);
  assert.equal(new Set(descriptions).size, publicPages.length);
});

test('contacts show the official MAX icon and the verified company link', () => {
  for (const route of ['', 'contacts']) {
    const html = pages.get(route);
    const note = html.match(/<div class="messenger-note">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(note, route);
    assert.equal(note.match(/<p>(.*?)<\/p>/)[1].replace(/<[^>]+>/g, ''), 'Напишите нам в MAX');
    assert.equal((note.match(/<img\b/g) ?? []).length, 1);
    assert.match(note, /messenger-max\.svg/);
    assert.deepEqual([...note.matchAll(/<a href="([^"]+)"/g)].map(([, href]) => href), [company.max]);
    for (const link of [company.servicePhone.href, company.cargoPhone.href, `mailto:${company.email}`]) {
      assert.ok(html.includes(`href="${link}"`), route);
    }
  }
  for (const route of [...publicPages, 'privacy', '404']) {
    assert.doesNotMatch(pages.get(route) ?? renderDocument(template, route), /telegram|whatsapp|t\.me\/|wa\.me\//i);
  }
});

test('the static home includes crawlable detail links and its no-script reading layout', () => {
  const home = pages.get('');
  for (const name of publicPages.slice(1).filter(name => !name.startsWith('news/'))) {
    assert.ok(home.includes('href="' + routePath(name) + '"'));
  }
  assert.match(home, /<noscript><link rel="stylesheet" href="\/static-view\.css"><\/noscript>/);
  assert.match(home, /<video [^>]*preload="none"/);
  assert.doesNotMatch(home, /<section class="text-scene"[^>]*\binert\b/);
  assert.match(home, /<noscript><span class="static-chapter-anchor" id="service"><\/span><\/noscript>/);
});

test('preview under a path prefix keeps links working without changing canonical URLs', () => {
  const home = renderDocument(template, '', '/sait/');
  assert.ok(home.includes('href="/sait/parts/"'));
  assert.ok(home.includes('srcset="/sait/images/parts-detail-mobile.webp"'));
  assert.ok(home.includes('rel="canonical" href="' + company.origin + '/"'));
});

test('all pages have one digital transport footer and only cargo expands the document process', () => {
  const status = 'Включены в реестр перевозчиков и реестр экспедиторов';
  for (const route of [...publicPages, 'privacy', '404']) {
    const html = pages.get(route) ?? renderDocument(template, route);
    assert.equal((html.match(/class="foot-digital"/g) ?? []).length, 1, route);
    assert.match(html, /<link rel="icon" type="image\/png" href="\/images\/favicon-emblem\.png"/);
    assert.match(html, /<footer[\s\S]*ЭДО · ЭПД · ГИС ЭПД · ГосЛог/);
    assert.ok(html.includes(status), route);
    assert.equal(html.includes('id="documents"'), route === 'cargotransportation');
  }
});

test('service pages each render their own muted looping video with a static poster', () => {
  for (const [route, chapter] of [['parts', 'parts'], ['truckrepairs', 'service'], ['cargotransportation', 'cargo']]) {
    const html = pages.get(route);
    assert.deepEqual([...html.matchAll(/data-detail-clip="([^"]+)"/g)].map(([,name]) => name), [chapter]);
    const video = html.match(/<video[^>]*>/g);
    assert.equal(video.length, 1, route);
    assert.ok(video[0].includes(`src="/videos/${chapter}.mp4"`), route);
    assert.ok(video[0].includes(`poster="/images/detail-video-${chapter}.webp"`), route);
    assert.match(video[0], /autoplay muted loop playsinline preload="metadata"/);
    assert.doesNotMatch(video[0], /\bcontrols\b/);
  }
  assert.match(pages.get('truckrepairs'), /srcset="\/images\/service-workshop-detail-mobile\.webp"/);
  for (const route of ['', 'news', 'contacts']) assert.doesNotMatch(pages.get(route), /data-detail-clip|\/videos\//);
  const prefixed = renderDocument(template, 'parts', '/sait/');
  assert.match(prefixed, /src="\/sait\/videos\/parts\.mp4" poster="\/sait\/images\/detail-video-parts\.webp"/);
});

test('sitemap covers every canonical page and the 404 page is not canonical', () => {
  const urls = Array.from(sitemap().matchAll(/<loc>([^<]+)<\/loc>/g), (entry) => entry[1]);
  assert.deepEqual(urls, publicPages.map((name) => company.origin + routePath(name)));
  const notFound = renderDocument(template, '404');
  assert.match(notFound, /Страница не найдена/);
  assert.doesNotMatch(notFound, /rel="canonical"/);
});

test('one news feed links every static article, with only the latest three on the home page', async () => {
  const posts = await loadNews();
  const home = pages.get('');
  assert.equal((home.match(/class="news-card"/g) ?? []).length, Math.min(3, posts.length));
  for (const route of ['parts', 'truckrepairs', 'cargotransportation']) {
    assert.doesNotMatch(pages.get(route), /class="news-card"|Полезное по теме/);
  }
  let feedPosition = -1;
  for (const [index, post] of posts.entries()) {
    const path = routePath(post.route);
    const html = pages.get(post.route);
    const position = pages.get('news').indexOf(`href="${path}"`);
    assert.ok(position > feedPosition);
    feedPosition = position;
    assert.equal(home.includes(`href="${path}"`), index < 3);
    assert.match(html, /property="og:type" content="article"/);
    assert.ok(html.includes(`datetime="${post.date}"`));
    assert.match(html, /Скопировать ссылку/);
    const { '@graph': graph } = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const article = graph.find(item => item['@type'] === 'Article');
    assert.equal(article.datePublished, post.date);
    if (post.image) {
      assert.ok(html.includes(`src="/images/${post.image}"`));
      assert.deepEqual(article.image, [`${company.origin}/images/${post.image}`]);
      assert.ok(html.includes(`property="og:image" content="${article.image[0]}"`));
    } else {
      assert.doesNotMatch(html, /class="news-article-hero with-cover"|property="og:image"/);
      assert.equal(article.image, undefined);
    }
    assert.equal(graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement[1].item, `${company.origin}/news/`);
  }
});

test('the three approved news covers appear on the home page, feed and article pages', () => {
  const covers = {
    'prepare-cargo-for-delivery': 'cargo-loading.webp',
    'truck-parts-by-vin': 'compare-truck-filters.webp',
    'when-truck-needs-diagnostics': 'truck-diagnostics.webp',
  };
  const homeNews = pages.get('').match(/<section class="detail-wrap news-section"[\s\S]*?<\/section>/)[0];
  for (const [slug, image] of Object.entries(covers)) {
    const src = `src="/images/news/${image}"`;
    assert.ok(pages.get('news').includes(src), slug);
    assert.ok(pages.get(`news/${slug}`).includes(src), slug);
    if (homeNews.includes(`href="/news/${slug}/"`)) assert.ok(homeNews.includes(src), slug);
  }
});

test('a four-field news file gets a description and is sorted by date without a topic', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'kom-avto-news-'));
  const names = ['a.json', 'b.json'];
  t.after(async () => {
    await Promise.all(names.map(name => unlink(join(directory, name))));
    await rmdir(directory);
  });
  for (const [index, name] of names.entries()) {
    await writeFile(join(directory, name), JSON.stringify({ title: `Новость ${name}`, date: `2026-12-0${index + 1}`,
      image: 'parts.webp', text: '## Подзаголовок\n\nТекст для карточки и поискового описания.' }));
  }
  const posts = await loadNews(directory);
  assert.deepEqual(posts.map(post => post.route), ['news/b', 'news/a']);
  assert.equal(posts[0].description, 'Текст для карточки и поискового описания.');
  assert.ok(posts[0].blocks[0].heading);
});
