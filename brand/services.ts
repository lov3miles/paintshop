import type { PhotoKey } from './media.ts';

export type Service = {
  id: string;
  code: string;
  title: string;
  lead: string;
  includes: string[];
  priceFrom: number;
  /** Срок, ориентировочно */
  term: string;
  /** Цвет «выкраса» на карточке */
  swatch: string;
  photo: PhotoKey;
};

/** Услуги. ДЕМО: цены и сроки примерные. */
export const services: Service[] = [
  {
    id: 'element',
    code: 'PS-01',
    title: 'Покраска детали',
    lead: 'Бампер, крыло, дверь, капот — в цвет, без разницы на стыке.',
    includes: ['Подбор цвета по коду', 'Подготовка и грунт', 'База и лак в камере', 'Полировка после сушки'],
    priceFrom: 8000,
    term: 'от 1 дня',
    swatch: '#a46cf2',
    photo: 'spray-bumper',
  },
  {
    id: 'full',
    code: 'PS-02',
    title: 'Весь кузов',
    lead: 'В заводской цвет или в новый — с проёмами и торцами дверей.',
    includes: ['Разбор и мойка', 'Выравнивание и грунт', 'Окраска в камере', 'Сборка и полировка'],
    priceFrom: 120000,
    term: 'от 7 дней',
    swatch: '#72c0f5',
    photo: 'paint-booth',
  },
  {
    id: 'spot',
    code: 'PS-03',
    title: 'Сколы и царапины',
    lead: 'Закрашиваем участок, а не всю деталь. Готово за день.',
    includes: ['Сколы и царапины', 'Потёртости бампера', 'Плавный переход лака'],
    priceFrom: 3500,
    term: 'от 4 часов',
    swatch: '#f3da0b',
    photo: 'body-bumper',
  },
  {
    id: 'polish',
    code: 'PS-04',
    title: 'Полировка и керамика',
    lead: 'Убираем голограммы, возвращаем глубину цвета и защищаем.',
    includes: ['Восстановительная полировка', 'Керамическое покрытие', 'Полировка фар'],
    priceFrom: 12000,
    term: 'от 1 дня',
    swatch: '#5fd3b4',
    photo: 'kit-wide',
  },
];

/** Для формы записи: услуги + общий осмотр */
export const bookingServices = [
  { id: 'inspection', title: 'Осмотр и расчёт стоимости' },
  ...services.map((s) => ({ id: s.id, title: s.title })),
];
