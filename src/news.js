import { base, imageUrl, page } from './site-paths.js';

export const newsTopics = {
  parts: { label: 'Запчасти', image: 'parts.webp', ogImage: 'og-parts.jpg', alt: 'Турбокомпрессор грузового двигателя крупным планом', action: 'Подобрать запчасть' },
  truckrepairs: { label: 'Сервис', image: 'service.webp', ogImage: 'og-service.jpg', alt: 'Механик работает с двигателем грузовика', action: 'Обратиться в грузовой сервис' },
  cargotransportation: { label: 'Перевозки', image: 'hero-truck.webp', ogImage: 'og-cargo.jpg', alt: 'Грузовой тягач на трассе на закате', action: 'Рассчитать перевозку' },
};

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
  return `<div class="news-grid">${posts.map(post => {
    const topic = newsTopics[post.topic];
    return `<article class="news-card">
      <img src="${imageUrl(topic.image)}" alt="" loading="lazy" decoding="async" width="1280" height="720">
      <div class="news-card-copy"><p class="news-meta">${topic.label} <span aria-hidden="true">·</span> ${publishDate(post)}</p>
        <${heading} class="news-card-title"><a href="${page(post.route)}">${escapeHtml(post.title)}</a></${heading}>
        <p>${escapeHtml(post.description.replace(/\.$/, ''))}</p>
      </div>
    </article>`;
  }).join('')}</div>`;
}

export function newsSection(posts, { title = 'Новости' } = {}) {
  if (!posts.length) return '';
  return `<section class="detail-wrap news-section" aria-labelledby="news-title">
    <div class="news-heading"><h2 id="news-title">${title}</h2><a class="detail-link" href="${page('news')}">Все новости</a></div>
    ${storyCards(posts)}
  </section>`;
}

export function newsIndex(posts) {
  return `<div class="detail-wrap news-intro">
    ${breadcrumbs([['Новости']])}
    <h1>Новости</h1>
    <p>Практические материалы о грузовой технике, ремонте и перевозках</p>
  </div><div class="detail-wrap news-list">${storyCards(posts, 'h2')}</div>`;
}

export function newsArticle(post, posts) {
  const topic = newsTopics[post.topic];
  return `<article class="news-article">
    <header class="news-article-hero">
      <img src="${imageUrl(topic.image)}" alt="${topic.alt}" fetchpriority="high">
      <div class="detail-wrap news-intro">
        ${breadcrumbs([['Новости', 'news'], [post.title]])}
        <p class="news-meta">${publishDate(post)} <span aria-hidden="true">·</span> КОМ-АВТО</p>
        <h1>${escapeHtml(post.title)}</h1>
        <p>${escapeHtml(post.description)}</p>
      </div>
    </header>
    <div class="detail-wrap"><div class="news-body">
      ${post.sections.map(section => `<section><h2>${escapeHtml(section.heading)}</h2>${section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('')}
      <a class="main-cta" href="${page(post.topic)}">${topic.action}</a>
    </div></div>
  </article>${newsSection(posts.filter(other => other !== post).slice(0, 3), { title: 'Читайте также' })}`;
}
