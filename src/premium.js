import { bindChapterNavigation } from './chapter-navigation.js';
import { chapters, filmPosition } from './cinematic-timeline.js';
import { bindMasterFilm } from './master-film.js';
import { bindMenu, imageUrl, logo, page, siteHeader, videoUrl } from './site-navigation.js';
import { address, company } from './company.js';
import { newsSection } from './news.js';

const { servicePhone, cargoPhone, telegram, email } = company;

const scenes = [
  {
    id: 'parts', nav: 'Запчасти', label: 'Запчасти для грузовиков',
    title: 'Нужна конкретная<br><em>деталь — не похожая</em>',
    text: 'Ошибка в подборе стоит времени. Пришлите VIN, артикул или фото маркировки — поможем подобрать деталь для вашего грузовика',
    image: 'parts.webp', alt: 'Турбокомпрессор грузового двигателя крупным планом', anchor: 'Подобрать запчасть', href: servicePhone.href,
    details: 'parts',
  },
  {
    id: 'service', nav: 'Сервис', label: 'Грузовой автосервис',
    title: 'Когда машина стоит,<br><em>работа тоже стоит</em>',
    text: 'Выясним причину неисправности и согласуем ремонт. Обслуживаем грузовики в Арзамасе, при необходимости обсудим выезд',
    image: 'service.webp', alt: 'Механик работает с двигателем грузового автомобиля', anchor: 'Записаться в сервис', href: servicePhone.href,
    details: 'truckrepairs',
  },
  {
    id: 'cargo', nav: 'Перевозки', label: 'Грузоперевозки',
    title: 'Сначала задача,<br><em>потом машина</em>',
    text: 'Подберём транспорт для рейса по России или СНГ. Учтём маршрут, вес, сроки и условия перевозки груза',
    image: 'hero-truck.webp', alt: 'Грузовой тягач с полуприцепом на трассе на закате', anchor: 'Рассчитать перевозку', href: cargoPhone.href,
    details: 'cargotransportation',
  },
];
const number = (index) => String(index + 1).padStart(2, '0');
const total = String(scenes.length).padStart(2, '0');

export function renderHome(posts) {
  return `
    <a class="skip-link" href="#story">Перейти к содержанию</a>
    ${siteHeader()}
    <main id="story" tabindex="-1">
      <section class="film" id="x-directions" aria-label="От детали до дороги">
        <div class="film-stage" tabindex="-1">
          <div class="photography">
            ${scenes.map(({ id, image, alt }, index) => `
              <picture class="image-layer photo-${id}">
                <source media="(max-width: 600px)" srcset="${imageUrl(image.replace('.webp', '-detail-mobile.webp'))}">
                <img src="${imageUrl(image)}" ${index === 0 ? 'fetchpriority="high"' : 'fetchpriority="low" decoding="async"'} alt="${alt}">
              </picture>`).join('')}
            <video class="master-film-video" muted playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>
            <div class="scene-light" aria-hidden="true"></div>
            <div class="image-shade"></div>
          </div>
          <div class="presentation">
            ${scenes.map(({ id, label, title, text, anchor, href, details }, index) => {
              const heading = index === 0 ? 'h1' : 'h2';
              return `<section class="text-scene copy-${id}" id="${id}" aria-labelledby="title-${id}">
                <p class="eyebrow">${label}</p>
                <${heading} id="title-${id}">${title}</${heading}>
                <p class="scene-description">${text}</p>
                <div class="scene-actions"><a href="${href}" class="main-cta">${anchor}</a><a class="text-link" data-from-chapter="${id}" href="${page(details)}" aria-label="Подробнее — ${label.toLowerCase()}">Подробнее</a></div>
              </section>`;
            }).join('')}
            <div class="foot-hud">
              <nav class="chapter-dots" aria-label="Навигация по сценам">
                ${scenes.map(({ id, nav }) => `<a href="#${id}" aria-label="${nav}"></a>`).join('')}
              </nav>
              <div class="chapter-number" aria-hidden="true"><strong>01</strong><span> / ${total}</span></div>
            </div>
          </div>
        </div>
      </section>
      <section class="contact-zone" id="contacts" aria-labelledby="contacts-heading" tabindex="-1">
        <p class="eyebrow">Контакты</p>
        <h2 id="contacts-heading">От детали<br>до <em>дороги</em></h2>
        <p class="contact-summary">${company.name} в Арзамасе: подбираем запчасти для грузовой техники, обслуживаем грузовики и организуем перевозки по России и СНГ</p>
        <p class="contact-lead">${address}</p>
        <div class="contact-grid">
          <a href="${servicePhone.href}"><span>Запчасти и сервис</span><strong>${servicePhone.number}</strong></a>
          <a href="${cargoPhone.href}"><span>Грузоперевозки</span><strong>${cargoPhone.number}</strong></a>
          <a href="${telegram}" target="_blank" rel="noopener noreferrer"><span>Написать нам</span><strong>Telegram</strong></a>
        </div>
        <div class="contact-extra"><a href="mailto:${email}">${email}</a><a href="${page('contacts')}" data-from-chapter="contacts">Все контакты</a></div>
      </section>
      ${newsSection(posts.slice(0, 3))}
    </main>
    <footer class="detail-footer"><div class="detail-wrap foot"><a href="#parts" class="foot-logo">${logo}</a><span>© ${new Date().getFullYear()} КОМ-АВТО</span><a href="${page('privacy')}">Конфиденциальность</a><a href="#parts">Наверх</a></div></footer>
  `;
}

export function mountHome(signal, posts = []) {
  const app = document.querySelector('#app');
  if (!app.querySelector('.film')) {
    app.classList.remove('detail-page');
    app.innerHTML = renderHome(posts);
    document.title = 'КОМ-АВТО — от детали до дороги';
    document.querySelector('meta[name="description"]').content = 'КОМ-АВТО: запчасти, грузовой сервис и перевозки';
  }

  const film = document.querySelector('.film');
  const stage = document.querySelector('.film-stage');
  const layers = [...document.querySelectorAll('.image-layer')];
  const captions = [...document.querySelectorAll('.text-scene')];
  const chapterNumber = document.querySelector('.chapter-number strong');
  const closeMenu = bindMenu(signal);
  const contacts = document.querySelector('#contacts');
  const navLinks = [...document.querySelectorAll('.nav a, .chapter-dots a, .contact-head')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const video = stage.querySelector('video');
  const playChapter = bindMasterFilm(stage, video, videoUrl, reduced, signal);
  const chapterIds = [...scenes.map(({ id }) => id), 'contacts'];
  let start = 0;
  let distance = 1;
  let height = 0;
  let request = 0;
  let active = -1;
  let selected = -1;
  let destination = null;
  const navigateChapter = bindChapterNavigation(() => {
    const contactTop = contacts.getBoundingClientRect().top + window.scrollY;
    const scrollLimit = document.documentElement.scrollHeight - window.innerHeight;
    return [...chapters.map((position) => start + distance * position), Math.min(contactTop, scrollLimit)];
  }, reduced, (index) => {
    destination = index;
    requestRender();
  }, signal);

  function measure() {
    start = film.getBoundingClientRect().top + window.scrollY;
    height = stage.offsetHeight;
    distance = Math.max(1, film.offsetHeight - height);
  }

  function updateChapter(chapter) {
    if (selected === chapter) return;
    selected = chapter;
    const index = Math.min(chapter, scenes.length - 1);
    const inContacts = chapter === scenes.length;
    if (active !== index) {
      if (captions[active]?.contains(document.activeElement)) stage.focus({ preventScroll: true });
      captions.forEach((caption, other) => { caption.inert = index !== other; });
      layers.forEach((layer, other) => { layer.toggleAttribute('data-visible', index === other); });
      const still = layers[index].querySelector('img');
      if (still.currentSrc) video.poster = still.currentSrc;
      stage.dataset.chapter = scenes[index].id;
      chapterNumber.textContent = number(index);
      active = index;
    }
    playChapter(inContacts ? null : scenes[index].id);
    const hash = '#' + chapterIds[chapter];
    navLinks.forEach((link) => {
      if (link.hash === hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  let lastFade;

  function render() {
    request = 0;
    const { index, fade } = filmPosition(window.scrollY - start, distance, height);
    updateChapter(destination ?? index);
    if (fade !== lastFade) {
      lastFade = fade;
      stage.style.setProperty('--contact-fade', fade);
    }
  }

  function requestRender() {
    if (!request) request = requestAnimationFrame(render);
  }

  function goTo(id, animate) {
    const index = chapterIds.indexOf(id);
    if (index >= 0) {
      navigateChapter(index, animate && Math.abs(index - selected) === 1);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.dataset.fromChapter) history.replaceState(null, '', '#' + link.dataset.fromChapter);
    if (!link.getAttribute('href').startsWith('#')) return;
    const id = link.hash.slice(1);
    if (!document.getElementById(id)) return;
    event.preventDefault();
    closeMenu();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    const target = scenes.some((scene) => scene.id === id) ? stage : document.getElementById(id);
    target.focus({ preventScroll: true });
    goTo(id, id !== 'story');
  }, { signal });

  function restoreAnchor() {
    goTo(location.hash.slice(1) || 'parts', false);
    requestRender();
  }

  window.addEventListener('scroll', requestRender, { passive: true, signal });
  window.addEventListener('resize', () => { measure(); requestRender(); }, { signal });
  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#page=')) restoreAnchor();
  }, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(request), { once: true });
  measure();
  if (location.hash) restoreAnchor();
  render();
}
