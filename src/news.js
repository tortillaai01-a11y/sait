import { base, imageUrl, page } from './site-paths.js';

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' });
const publishDate = ({ date }) => `<time datetime="${date}">${dateFormat.format(new Date(date))}</time>`;

export function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="Хлебные крошки"><ol><li><a href="${base}">Главная</a></li>${items.map(([name, route]) =>
    `<li>${route ? `<a href="${page(route)}">${escapeHtml(name)}</a>` : `<span aria-current="page">${escapeHtml(name)}</span>`}</li>`).join('')}</ol></nav>`;
}

function storyCards(posts, heading = 'h3') {
  return `<div class="news-grid">${posts.map(post => `<article class="news-card">
      ${post.image ? `<img src="${imageUrl(post.image)}" alt="" loading="lazy" decoding="async" width="1280" height="720">` : ''}
      <div class="news-card-copy"><p class="news-meta">${publishDate(post)}</p>
        <${heading} class="news-card-title"><a href="${page(post.route)}">${escapeHtml(post.title)}</a></${heading}>
        <p>${escapeHtml(post.description.replace(/\.$/, ''))}</p>
      </div>
    </article>`).join('')}</div>`;
}

export function newsSection(posts) {
  if (!posts.length) return '';
  return `<section class="detail-wrap news-section" aria-labelledby="news-title">
    <div class="news-heading"><h2 id="news-title">Новости</h2><a class="detail-link" href="${page('news')}">Все новости</a></div>
    ${storyCards(posts)}
  </section>`;
}

export function newsIndex(posts) {
  return `<div class="detail-wrap news-intro">
    ${breadcrumbs([['Новости']])}
    <h1>Новости</h1>
    <p>Практические материалы о грузовой технике, перевозках и работе КОМ-АВТО</p>
  </div><div class="detail-wrap news-list">${storyCards(posts, 'h2')}</div>`;
}

export function newsArticle(post) {
  return `<article class="news-article">
    <header class="news-article-hero${post.image ? ' with-cover' : ''}">
      ${post.image ? `<img src="${imageUrl(post.image)}" alt="${escapeHtml(post.imageAlt)}" fetchpriority="high">` : ''}
      <div class="detail-wrap news-intro">
        ${breadcrumbs([['Новости', 'news'], [post.title]])}
        <p class="news-meta">${publishDate(post)} <span aria-hidden="true">·</span> КОМ-АВТО</p>
        <h1>${escapeHtml(post.title)}</h1>
        ${post.summary ? `<p>${escapeHtml(post.summary)}</p>` : ''}
      </div>
    </header>
    <div class="detail-wrap"><div class="news-body">
      ${post.blocks.map(({ heading, text }) => heading ? `<h2>${escapeHtml(text)}</h2>` : `<p>${escapeHtml(text)}</p>`).join('')}
      <div class="article-actions">
        <a class="main-cta" href="${page('news')}">Все новости</a>
        <button class="detail-link article-share" type="button" hidden>Скопировать ссылку</button>
      </div>
      <input class="article-url" type="url" aria-label="Ссылка на статью" readonly hidden>
      <p class="article-share-status" role="status"></p>
    </div></div>
  </article>`;
}
