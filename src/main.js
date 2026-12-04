import { base, bindMenu, imageUrl, page, siteFooter, siteHeader } from './site-navigation.js';
import { address, company, directions, map } from './company.js';
import { breadcrumbs, newsArticle, newsIndex } from './news.js';
import { bindDetailFilm } from './detail-film.js';
import { detailVideoUrl } from './site-paths.js';

const { servicePhone, cargoPhone, email, telegram } = company;

const services = {
  parts: {
    label: 'Запчасти', eyebrow: 'Арзамас и Нижегородская область', title: 'Грузовые<br><em>автозапчасти</em>',
    image: 'parts.webp', theme: 'parts', alt: 'Турбокомпрессор грузового двигателя крупным планом',
    description: 'Подберём запчасти для грузовых автомобилей по VIN, артикулу или фото маркировки. Уточним наличие и способ получения в Арзамасе или другом городе области',
    benefit: 'Сверяем деталь по комплектации машины. Если двигатель, коробку или другой узел меняли, пригодится маркировка установленного агрегата',
    phone: servicePhone, action: 'Подобрать запчасть', subject: 'Подбор запчасти',
    fields: ['Марка и модель', 'VIN или артикул (если есть)', 'Какая деталь нужна', 'Город доставки'],
    scope: 'Запчасти по узлам грузовика',
    items: [
      ['Двигатель и топливная система', 'Детали двигателя, охлаждения и выпуска'],
      ['Трансмиссия и ходовая', 'Комплектующие для трансмиссии, подвески и рулевого управления'],
      ['Тормоза и пневматика', 'Детали тормозной и пневматической систем'],
      ['Электрика и климат', 'Электрооборудование, отопление и кондиционирование'],
      ['ТО, кузов и салон', 'Расходники для обслуживания, кузовные детали и дополнительное оборудование'],
    ],
    note: 'Подбираем детали для MAN, Volvo, Scania, DAF, Iveco, Mercedes-Benz и Renault Trucks',
    steps: [
      ['Расскажите о технике', 'Назовите марку и модель. Если есть VIN, артикул или фото маркировки, приложите их'],
      ['Уточним совместимость', 'Сверим, для какого узла нужна деталь, и обсудим подходящие варианты'],
      ['Согласуем заказ', 'Уточним наличие, цену, сроки и способ получения'],
    ],
    questions: [
      ['Можно обратиться без артикула?', 'Да. Начнём с марки, модели и описания детали. VIN или фото маркировки помогут уточнить подбор'],
      ['Можно заказать грузовые запчасти в другой город области?', 'Да. Назовите населённый пункт, чтобы мы уточнили варианты получения, стоимость и сроки доставки'],
    ],
  },
  truckrepairs: {
    label: 'Грузовой автосервис', eyebrow: 'Арзамас и район', title: 'Грузовой<br><em>автосервис</em>',
    image: 'service-workshop.webp', theme: 'service', alt: 'Механик работает у открытой передней панели грузовика',
    description: 'Диагностика и ремонт грузовиков в Арзамасе. Если пропала тяга, появился шум или загорелась ошибка, опишите симптомы при записи. При необходимости обсудим выезд по Арзамасу и району',
    benefit: 'По результатам осмотра объясняем, что вызвало неисправность, какие работы нужны и какие детали могут потребоваться',
    phone: servicePhone, action: 'Записаться в сервис', subject: 'Запись в грузовой сервис',
    fields: ['Марка и модель техники', 'Какая работа нужна или что произошло', 'Местоположение (если нужен выезд)', 'Контактный телефон'],
    scope: 'Диагностика и ремонт грузовиков',
    items: [
      ['Диагностика и техническое обслуживание', 'Проверяем неисправности грузовых автомобилей и проводим ТО грузовиков, автобусов, прицепов и полуприцепов'],
      ['Двигатели и коробки передач', 'Диагностируем неисправности и выполняем ремонт двигателя и КПП'],
      ['Ходовая', 'Ремонтируем ходовую тягачей и полуприцепов'],
      ['Автоэлектрика и сварка', 'Выполняем работы по автоэлектрике и сварку'],
      ['Грузовой шиномонтаж', 'Назовите размер шин и число колёс при записи. Уточним доступное время и место приёма в Арзамасе'],
      ['Выездной ремонт', 'Если техника не может доехать до сервиса, позвоните и сообщите её местоположение'],
    ],
    steps: [
      ['Опишите неисправность', 'Назовите модель техники, симптомы и сообщите, может ли она двигаться'],
      ['Согласуем осмотр', 'Уточним, где принять технику, и обсудим возможность выезда, если он нужен'],
      ['Обсудим работы', 'По итогам осмотра согласуем объём ремонта, запчасти, стоимость и сроки'],
    ],
    questions: [
      ['Куда обращаться при поломке на дороге?', 'Позвоните в сервис и сообщите точное место, модель техники и характер поломки. Возможность выезда уточнит специалист'],
      ['Ремонтируете прицепы и полуприцепы?', 'Да, обслуживаем и ремонтируем ходовую полуприцепов. Конкретную работу можно уточнить по телефону'],
    ],
  },
  cargotransportation: {
    label: 'Грузоперевозки', eyebrow: 'Россия и СНГ', title: 'Грузовые<br><em>перевозки</em>',
    image: 'hero-truck.webp', theme: 'cargo', alt: 'Грузовой тягач с полуприцепом на трассе на закате',
    description: 'Организуем перевозки грузовыми автомобилями из Арзамаса и других городов по России и СНГ. Для расчёта сообщите маршрут, дату, вес, габариты и условия погрузки',
    benefit: 'Учитываем габариты, подъезд к складу, температурный режим и время погрузки ещё до подачи машины',
    phone: cargoPhone, action: 'Рассчитать перевозку', subject: 'Расчёт грузоперевозки',
    fields: ['Откуда и куда', 'Тип груза, вес и габариты', 'Дата отправки', 'Особые условия', 'Контактный телефон'],
    scope: 'Автомобильные грузоперевозки',
    note: 'Для расчёта уточните, что отправляете: запчасти, оборудование, стройматериалы, продукты или другой груз',
    items: [
      ['Междугородние рейсы', 'Подбираем транспорт под маршрут, вес и габариты груза'],
      ['Температурные перевозки', 'Подбираем транспорт для продуктов и других грузов, требующих заданной температуры'],
      ['Сопровождение и документы', 'До подачи машины уточним, какие документы нужны для рейса и кто их оформляет'],
      ['Страхование груза', 'По запросу обсудим оформление страховки и её условия'],
      ['Оплата', 'Возможна оплата с НДС и без НДС. Детали согласуем при расчёте'],
    ],
    steps: [
      ['Сообщите параметры груза', 'Нужны пункты отправки и доставки, вес, габариты, дата и особые требования'],
      ['Подберём транспорт', 'Обсудим маршрут, подходящую машину и условия перевозки'],
      ['Согласуем рейс', 'Уточним стоимость, сроки и документы до отправки'],
    ],
    questions: [
      ['Можно перевозить груз с температурным режимом?', 'Да. Укажите требуемый диапазон температуры при расчёте, чтобы мы могли подобрать транспорт'],
      ['Как узнать цену?', 'Позвоните в отдел перевозок или откройте письмо с шаблоном и укажите маршрут, дату и параметры груза'],
      ['Можно заказать машину из другого города Нижегородской области?', 'Да, можно запросить расчёт для рейса с отправлением или доставкой в другом городе. Укажите оба адреса, дату, вес и габариты груза. Подтвердим возможность подачи машины под ваш маршрут'],
    ],
  },
};

const mail = (service) => `mailto:${email}?subject=${encodeURIComponent(service.subject)}&body=${encodeURIComponent(service.fields.map(field => field + ': ').join('\r\n'))}`;

function hero({ label, eyebrow = label, title, description, image, alt = '', theme }, actions = '') {
  const mobile = image && ['parts', 'service', 'cargo'].includes(theme) ? image.replace('.webp', '-detail-mobile.webp') : '';
  const art = image ? `<picture class="detail-media">
    ${mobile ? `<source media="(max-width: 900px)" srcset="${imageUrl(mobile)}">` : ''}
    <img src="${imageUrl(image)}" alt="${alt}" fetchpriority="high">
  </picture>` : '';
  return `<section class="detail-hero ${image ? 'with-image' : ''} ${mobile ? 'service-hero' : ''} theme-${theme}" aria-labelledby="page-title">
    ${art}
    <div class="detail-wrap hero-copy">
      ${label && theme !== 'legal' ? breadcrumbs([[label]]) : `<a class="back-to-story" href="${base}">На главную</a>`}
      <p class="eyebrow">${eyebrow}</p>
      <h1 id="page-title">${title}</h1>
      ${description ? `<p class="detail-lead">${description}</p>` : ''}
      ${actions}
    </div>
  </section>`;
}

function relatedLinks(activeRoute) {
  return `<nav class="related-links" aria-label="Другие направления">
    ${Object.entries(services).filter(([name]) => name !== activeRoute).map(([name, service]) => `
      <a href="${page(name)}">
        <img src="${imageUrl(service.image)}" loading="lazy" decoding="async" alt="">
        <span>${service.label}</span>
      </a>`).join('')}
  </nav>`;
}

function serviceContent(service, route) {
  const { theme } = service;
  const poster = imageUrl(`detail-video-${theme}.webp`);
  return `${hero(service, `<div class="detail-actions">
    <a class="main-cta" href="${service.phone.href}">${service.action}</a>
    <a class="detail-link" href="#services">Посмотреть услуги</a>
  </div>`)}
  <section id="services" class="detail-wrap detail-section split-section">
    <div><h2>${service.scope}</h2><p class="supporting-text">${service.benefit}</p>${service.note ? `<p class="supporting-text">${service.note}</p>` : ''}</div>
    <dl class="service-list">${service.items.map(([title, text]) => `<div><dt>${title}</dt><dd>${text}</dd></div>`).join('')}</dl>
  </section>
  <section class="process-zone">
    <div class="detail-wrap detail-section process-layout">
      <h2>Как начать</h2>
      <div class="process-shot shot-${theme}" data-detail-clip="${theme}" aria-hidden="true">
        <img src="${poster}" decoding="async" alt="">
        <video src="${detailVideoUrl(theme)}" poster="${poster}" autoplay muted loop playsinline preload="metadata" disablepictureinpicture></video>
      </div>
      <ol class="process-list">${service.steps.map(([title, text], index) => `<li><span aria-hidden="true">0${index + 1}</span><div><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ol>
    </div>
  </section>
  ${route === 'cargotransportation' ? `<section id="documents" class="detail-wrap detail-section split-section">
    <h2>Электронные перевозочные документы</h2>
    <p class="supporting-text">Если для рейса нужен электронный документооборот (ЭДО), сообщите об этом при расчёте. Заранее обсудим, кто оформляет электронные перевозочные документы (ЭПД), в том числе электронную транспортную накладную (ЭТрН), и как участники рейса будут обмениваться ими через ГИС ЭПД.</p>
  </section>` : ''}
  <section class="detail-wrap detail-section split-section">
    <h2>Частые вопросы</h2>
    <div class="answers">${service.questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </section>
  <section class="service-contact">
    <div class="detail-wrap detail-section">
      <h2>Обсудим вашу задачу</h2>
      <a class="service-phone" href="${service.phone.href}">${service.phone.number}</a>
      ${route === 'truckrepairs' ? `<p class="supporting-text">Офис компании: ${address}. Перед визитом позвоните, чтобы уточнить адрес приёма техники и время записи</p>` : ''}
      <div class="detail-actions"><a class="main-cta" href="${mail(service)}">Написать на почту</a><a class="detail-link" href="${page('contacts')}">Все контакты</a></div>
    </div>
  </section>
  <div class="detail-wrap related-wrap">${relatedLinks(route)}</div>`;
}

function contactsContent() {
  return `${hero({
    label: 'Контакты', title: 'На связи<br><em>в Арзамасе</em>', image: 'contact-road.webp', theme: 'contacts',
    description: address, alt: 'Мокрая трасса на закате',
  }, `<div class="detail-actions"><a class="main-cta" href="${directions.replace('&', '&amp;')}" target="_blank" rel="noopener noreferrer">Построить маршрут</a><a class="detail-link" href="#channels">Телефоны и почта</a></div>`)}
  <section class="detail-wrap detail-section" id="channels" aria-labelledby="channels-title">
    <h2 id="channels-title">Как с нами связаться</h2>
    <div class="channels">
      <div><h3>Запчасти и сервис</h3><a href="${servicePhone.href}">${servicePhone.number}</a><p>Подбор деталей, обслуживание и ремонт</p></div>
      <div><h3>Грузоперевозки</h3><a href="${cargoPhone.href}">${cargoPhone.number}</a><p>Расчёт стоимости и условия рейса</p></div>
      <div><h3>Написать</h3><a href="mailto:${email}">${email}</a><p><a href="${telegram}" target="_blank" rel="noopener noreferrer">Telegram</a></p></div>
    </div>
  </section>
  <section class="office-zone">
    <div class="detail-wrap detail-section split-section">
      <div><h2>Как найти офис</h2><address>${address}<br>${company.region}, ${company.postalCode}</address><p class="supporting-text">Перед визитом в грузовой сервис уточните по телефону, где принимают технику</p><a class="detail-link" href="${map}" target="_blank" rel="noopener noreferrer">Открыть Яндекс Карты</a></div>
      <figure class="office-map"><img src="${imageUrl('office-entrance.webp')}" width="1121" height="246" loading="lazy" alt="Схема прохода от улицы Калинина к зданию 58"><figcaption>Схема входа в офис</figcaption></figure>
    </div>
  </section>`;
}

function privacyContent() {
  return `${hero({ label: 'КОМ-АВТО', title: 'Политика<br><em>конфиденциальности</em>', theme: 'legal' })}
  <article class="detail-wrap detail-section legal-copy">
    <h2>Локальная версия сайта</h2>
    <p>В этой версии сайта отсутствуют формы отправки данных и аналитические счётчики. Ссылки на телефон и почту открывают приложения на вашем устройстве</p>
    <h2>Внешние сервисы</h2>
    <p>При переходе в Telegram или Яндекс Карты действуют правила соответствующего сервиса</p>
    <h2>Политика действующего сайта</h2>
    <p>Документ ООО «КомАвто» для посетителей kom-avto.ru доступен на действующем сайте</p>
    <a class="main-cta" href="${company.origin}/privacy" target="_blank" rel="noopener noreferrer">Открыть действующую политику</a>
  </article>`;
}

export function renderDetails(route, posts = []) {
  const current = Object.hasOwn(services, route) ? services[route] : null;
  const post = posts.find(item => item.route === route);
  let content;
  let title;
  let description;
  if (current) {
    content = serviceContent(current, route);
    title = current.label;
    description = current.description;
  } else if (post) {
    content = newsArticle(post);
    title = post.title;
    description = post.description;
  } else if (route === 'news') {
    content = newsIndex(posts);
    title = 'Новости';
    description = 'Практические материалы о грузовой технике, ремонте и перевозках';
  } else if (route === 'contacts') {
    content = contactsContent();
    title = 'Контакты';
    description = `Телефоны и адрес КОМ-АВТО. ${address}.`;
  } else if (route === 'privacy') {
    content = privacyContent();
    title = 'Политика конфиденциальности';
    description = 'Информация о конфиденциальности на сайте КОМ-АВТО.';
  } else {
    title = 'Страница не найдена';
    description = 'Перейдите на главную страницу КОМ-АВТО.';
    content = hero({ label: 'Ошибка 404', title, description, theme: 'legal' });
  }

  const html = `
    <a class="skip-link" href="#main">Перейти к содержанию</a>
    ${siteHeader(route)}
    <main id="main" tabindex="-1">${content}</main>
    ${siteFooter()}`;
  return { html, title, description };
}

export function mountDetails(route, signal, posts) {
  const { html, title, description } = renderDetails(route, posts);
  const app = document.querySelector('#app');
  app.classList.add('detail-page');
  app.innerHTML = html;
  bindMenu(signal);
  bindDetailFilm(signal);
  document.title = `${title} | КОМ-АВТО`;
  document.querySelector('meta[name="description"]').content = description;
}
