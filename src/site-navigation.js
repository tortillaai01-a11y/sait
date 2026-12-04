import { base, imageUrl, page } from './site-paths.js';
export { base, imageUrl, page, videoUrl } from './site-paths.js';
const logo = `<img src="${imageUrl('logo-white.png')}" width="180" height="115" alt="КОМ-АВТО">`;

const sections = [
  ['parts', 'Запчасти'],
  ['truckrepairs', 'Сервис'],
  ['cargotransportation', 'Перевозки'],
];
const scenes = ['parts', 'service', 'cargo'];

export function messengerNote() {
  return `<div class="messenger-note">
    <p>Напишите нам в MAX или любой удобный вам мессенджер</p>
    <ul class="messenger-list" aria-label="Мессенджеры">
      <li class="messenger-primary"><img src="${imageUrl('messenger-max.svg')}" width="26" height="26" loading="lazy" alt="">MAX</li>
      <li><img src="${imageUrl('messenger-whatsapp.svg')}" width="21" height="21" loading="lazy" alt="">WhatsApp</li>
    </ul>
  </div>`;
}

export function siteHeader(current = null) {
  const onHome = current === null;
  const contacts = onHome ? '#contacts' : page('contacts');
  const active = (name) => current === name ? ' aria-current="page"' : '';

  return `<header class="site-head">
    <a class="brand" href="${onHome ? '#parts' : base}" aria-label="КОМ-АВТО — начало сайта"><img src="${imageUrl('logo-emblem.png')}" width="85" height="86" alt=""><span>КОМ-АВТО</span></a>
    <button class="menu-button" type="button" aria-label="Меню" aria-expanded="false" aria-controls="navigation"><i aria-hidden="true"></i></button>
    <nav class="nav" id="navigation" aria-label="Основная навигация">
      ${sections.map(([name, label], index) => `<a href="${onHome ? '#' + scenes[index] : page(name)}"${active(name)}><span aria-hidden="true">0${index + 1}</span>${label}</a>`).join('')}
      <a href="${page('news')}"${current === 'news' || current?.startsWith('news/') ? ' aria-current="page"' : ''}>Новости</a>
      <a class="mobile-contact" href="${contacts}"${active('contacts')}>Контакты</a>
    </nav>
    <a class="contact-head" href="${contacts}"${active('contacts')}>Связаться</a>
  </header>`;
}

export function siteFooter(onHome = false) {
  return `<footer class="detail-footer"><div class="detail-wrap foot">
    <a href="${onHome ? '#parts' : base}" class="foot-logo">${logo}</a>
    <span>© ${new Date().getFullYear()} КОМ-АВТО</span>
    ${onHome ? '' : `<a href="${page('news')}">Новости</a><a href="${page('contacts')}">Контакты</a>`}
    <a href="${page('privacy')}">Конфиденциальность</a>
    ${onHome ? '<a href="#parts">Наверх</a>' : ''}
    <div class="foot-digital">
      <p><strong>Цифровые перевозки</strong> <span>ЭДО · ЭПД · ГИС ЭПД · ГосЛог</span></p>
      <p>Включены в реестр перевозчиков и реестр экспедиторов</p>
    </div>
  </div></footer>`;
}

export function bindMenu(signal) {
  const menu = document.querySelector('.menu-button');
  const navigation = document.querySelector('#navigation');
  const opened = () => menu.getAttribute('aria-expanded') === 'true';
  const setOpen = (open) => menu.setAttribute('aria-expanded', String(open));

  menu.addEventListener('click', () => setOpen(!opened()), { signal });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !opened()) return;
    setOpen(false);
    menu.focus();
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (opened() && !navigation.contains(event.target) && !menu.contains(event.target)) setOpen(false);
  }, { passive: true, signal });

  return () => setOpen(false);
}
