import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
    assert.match(html, /property="og:image" content="https:\/\/kom-avto\.ru\/images\/og-/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.ok(schema['@graph'].some((entry) => entry['@type'] === 'Organization' && entry.email === company.email));
  }
  assert.equal(new Set(titles).size, publicPages.length);
  assert.equal(new Set(descriptions).size, publicPages.length);
});

test('the static home includes crawlable detail links and its no-script reading layout', () => {
  const home = pages.get('');
  for (const name of publicPages.slice(1).filter(name => !name.startsWith('news/'))) {
    assert.ok(home.includes('href="' + routePath(name) + '"'));
  }
  assert.match(home, /<noscript><link rel="stylesheet" href="\/static-view\.css"><\/noscript>/);
  assert.match(home, /<video [^>]*preload="none"/);
  assert.doesNotMatch(home, /<section class="text-scene"[^>]*\binert\b/);
});

test('preview under a path prefix keeps links working without changing canonical URLs', () => {
  const home = renderDocument(template, '', '/sait/');
  assert.ok(home.includes('href="/sait/parts/"'));
  assert.ok(home.includes('srcset="/sait/images/parts-detail-mobile.webp"'));
  assert.ok(home.includes('rel="canonical" href="' + company.origin + '/"'));
});

test('sitemap covers every canonical page and the 404 page is not canonical', () => {
  const urls = Array.from(sitemap().matchAll(/<loc>([^<]+)<\/loc>/g), (entry) => entry[1]);
  assert.deepEqual(urls, publicPages.map((name) => company.origin + routePath(name)));
  const notFound = renderDocument(template, '404');
  assert.match(notFound, /Страница не найдена/);
  assert.doesNotMatch(notFound, /rel="canonical"/);
});

test('news articles are static, linked from their topic and included in editorial navigation', async () => {
  const posts = await loadNews();
  assert.ok(posts.length >= 3);
  const home = pages.get('');
  assert.equal((home.match(/class="news-card"/g) ?? []).length, 3);
  for (const post of posts) {
    const path = routePath(post.route);
    const html = pages.get(post.route);
    assert.ok(pages.get('news').includes(`href="${path}"`));
    if (posts.filter(item => item.topic === post.topic).indexOf(post) < 3) {
      assert.ok(pages.get(post.topic).includes(`href="${path}"`));
    }
    assert.match(html, /property="og:type" content="article"/);
    assert.ok(html.includes(`datetime="${post.date}"`));
    assert.ok(html.includes(`href="${routePath(post.topic)}"`));
    const { '@graph': graph } = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(graph.find(item => item['@type'] === 'Article').datePublished, post.date);
    assert.equal(graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement[1].item, `${company.origin}/news/`);
  }
});
