import { company } from '../src/company.js';
import { renderDetails } from '../src/main.js';
import { renderHome } from '../src/premium.js';
import { escapeHtml } from '../src/news.js';
import { loadNews } from './load-news.mjs';

const posts = await loadNews();
const articles = new Map(posts.map(post => [post.route, post]));
export const publicPages = ['', 'parts', 'truckrepairs', 'cargotransportation', 'contacts', 'news', ...articles.keys()];
export const routes = [...publicPages, 'privacy'];
export const robots = 'noindex, nofollow';

const seo = {
  '': {
    title: 'КОМ-АВТО в Арзамасе — грузовые запчасти, сервис и перевозки',
    description: 'Подбор запчастей для грузовиков, ремонт и обслуживание грузовой техники в Арзамасе. Организация перевозок по России и СНГ.',
    image: 'og-cargo.jpg', alt: 'Грузовой тягач на трассе на закате',
  },
  parts: {
    title: 'Грузовые автозапчасти в Арзамасе | КОМ-АВТО',
    description: 'Грузовые автозапчасти для MAN, Volvo, Scania и других марок. Подбор по VIN или артикулу, заказ в Арзамасе и доставка по Нижегородской области.',
    image: 'og-parts.jpg', alt: 'Турбокомпрессор грузового двигателя крупным планом',
    service: 'Подбор и поставка грузовых запчастей',
  },
  truckrepairs: {
    title: 'Грузовой автосервис и ремонт грузовиков в Арзамасе | КОМ-АВТО',
    description: 'Ремонт грузовиков, диагностика и грузовой шиномонтаж в Арзамасе. Запись по телефону. Выездная помощь по Арзамасу и району по согласованию.',
    image: 'og-service-workshop.jpg', alt: 'Механик работает у открытой передней панели грузовика',
    service: 'Диагностика, обслуживание и ремонт грузовой техники',
  },
  cargotransportation: {
    title: 'Грузовые перевозки из Арзамаса по России и СНГ | КОМ-АВТО',
    description: 'Автомобильные грузоперевозки из Арзамаса и Нижегородской области. Расчёт по маршруту, весу и габаритам, подбор машины и согласование документов.',
    image: 'og-cargo.jpg', alt: 'Грузовой тягач на трассе на закате',
    service: 'Организация междугородних грузоперевозок',
  },
  contacts: {
    title: 'Контакты КОМ-АВТО в Арзамасе — телефон, почта и адрес',
    description: 'Телефоны запчастей, грузового сервиса и отдела перевозок КОМ-АВТО. Адрес офиса в Арзамасе, схема входа, почта и Telegram.',
    image: 'og-contacts.jpg', alt: 'Мокрая трасса уходит вдаль на закате',
  },
  privacy: {
    title: 'Информация о конфиденциальности | КОМ-АВТО',
    description: 'Информация о конфиденциальности в этой версии сайта КОМ-АВТО и ссылка на документ действующего сайта.',
  },
  news: {
    title: 'Новости и полезные материалы | КОМ-АВТО',
    description: 'Единая лента КОМ-АВТО. Практические материалы о грузовой технике, ремонте и перевозках, публикации компании.',
    image: 'og-cargo.jpg', alt: 'Грузовой тягач на трассе на закате',
  },
  '404': {
    title: 'Страница не найдена | КОМ-АВТО',
    description: 'По этому адресу нет страницы. Перейдите на главную КОМ-АВТО.',
  },
};

const meta = (attribute, key, value) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;
export const routePath = (name) => name ? `/${name}/` : '/';
const canonical = (name) => company.origin + routePath(name);

const breadcrumbLabels = { parts: 'Запчасти', truckrepairs: 'Грузовой автосервис', cargotransportation: 'Грузоперевозки', contacts: 'Контакты', news: 'Новости' };

function structuredData(route, info, article) {
  const id = company.origin + '/#organization';
  const graph = [{
    '@type': 'Organization',
    '@id': id,
    name: company.name,
    url: company.origin + '/',
    logo: company.origin + '/images/logo-emblem.png',
    telephone: company.servicePhone.href.slice(4),
    email: company.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${company.street}, ${company.office}`,
      addressLocality: company.city,
      addressRegion: company.region,
      postalCode: company.postalCode,
      addressCountry: 'RU',
    },
    contactPoint: [
      { '@type': 'ContactPoint', contactType: 'Запчасти и грузовой сервис', telephone: company.servicePhone.href.slice(4) },
      { '@type': 'ContactPoint', contactType: 'Грузоперевозки', telephone: company.cargoPhone.href.slice(4) },
    ],
  }];
  if (info.service) {
    graph.push({
      '@type': 'Service',
      name: info.service,
      url: canonical(route),
      provider: { '@id': id },
    });
  }
  if (article || breadcrumbLabels[route]) {
    const items = [['Главная', ''], ...(article ? [['Новости', 'news'], [article.title, route]] : [[breadcrumbLabels[route], route]])];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: canonical(path),
    })) });
  }
  if (article) {
    graph.push({ '@type': 'Article', headline: article.title, description: article.description,
      datePublished: article.date, author: { '@id': id }, publisher: { '@id': id },
      ...(info.image ? { image: [company.origin + '/images/' + info.image] } : {}),
      mainEntityOfPage: canonical(route), inLanguage: 'ru' });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function renderDocument(template, route, base = '/') {
  const article = articles.get(route);
  const info = article ? { title: article.title + ' | КОМ-АВТО', description: article.description, image: article.image, alt: article.imageAlt } : seo[route];
  const home = route === '';
  const body = home ? renderHome(posts) : renderDetails(route, posts).html;
  const prefixed = base === '/' ? body :
    body.replace(/\b(href|src|srcset|poster)="\/(?!\/)/g, (_, key) => `${key}="${base}`);

  const tags = [
    `<title>${escapeHtml(info.title)}</title>`,
    meta('name', 'description', info.description),
    meta('name', 'robots', robots),
  ];
  if (route !== '404') tags.push(`<link rel="canonical" href="${canonical(route)}">`);
  if (article || info.image) {
    tags.push(
      meta('property', 'og:type', article ? 'article' : 'website'),
      meta('property', 'og:locale', 'ru_RU'),
      meta('property', 'og:site_name', company.name),
      meta('property', 'og:title', info.title),
      meta('property', 'og:description', info.description),
      meta('property', 'og:url', canonical(route)),
      ...(info.image ? [meta('property', 'og:image', company.origin + '/images/' + info.image)] : []),
      ...(article ? [meta('property', 'article:published_time', article.date)] : [
        meta('property', 'og:image:type', 'image/jpeg'),
        meta('property', 'og:image:width', 1200),
        meta('property', 'og:image:height', 630),
      ]),
      ...(info.image && info.alt ? [meta('property', 'og:image:alt', info.alt)] : []),
      `<script type="application/ld+json">${structuredData(route, info, article)}</script>`,
    );
  }
  return template
    .replace(/<!-- page-meta -->[\s\S]*?<!-- \/page-meta -->/, () => tags.join('\n    '))
    .replace('</head>', () => `<noscript><link rel="stylesheet" href="${base}static-view.css"></noscript>\n  </head>`)
    .replace('<div id="app"></div>', () => `<div id="app"${home ? '' : ' class="detail-page"'}>${prefixed}</div>`);
}

export function sitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPages.map(route => `  <url><loc>${canonical(route)}</loc></url>`).join('\n')}\n</urlset>\n`;
}
