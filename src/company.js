export const company = {
  name: 'КОМ-АВТО',
  origin: 'https://kom-avto.ru',
  servicePhone: { number: '+7 (920) 014-00-62', href: 'tel:+79200140062' },
  cargoPhone: { number: '+7 (920) 293-33-59', href: 'tel:+79202933359' },
  email: 'Kom-avto52@yandex.ru',
  max: 'https://max.ru/u/f9LHodD0cOLMY46Al8173EzJYrmy5OD75sBhP3tGJuOJzNPC9RODQOlzf_E',
  city: 'Арзамас',
  street: 'ул. Калинина, 58',
  office: 'офис 108',
  region: 'Нижегородская область',
  postalCode: '607220',
};

const buildingAddress = `${company.city}, ${company.street}`;
export const address = `${buildingAddress}, ${company.office}`;
export const map = 'https://yandex.ru/maps/?text=' + encodeURIComponent(buildingAddress);
export const directions = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(buildingAddress + ', Россия');
