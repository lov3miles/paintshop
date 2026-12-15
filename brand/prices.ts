/**
 * Прайс-лист. ДЕМО: примерные цены.
 * Сейчас на сайте не выводится (сайт упрощён) — пригодится боту и для будущей страницы цен.
 * Когда придёт реальный прайс — названия и цены переносятся сюда один в один.
 * price: число — «от N ₽»; exact: true — фиксированная цена без «от».
 */
export type PriceItem = { name: string; price: number; exact?: boolean; unit?: string };
export type PriceGroup = { id: string; code: string; title: string; swatch: string; items: PriceItem[] };

export const priceNote =
  'Цены ориентировочные. Точную стоимость назовём после осмотра — и зафиксируем до начала работ.';

export const priceGroups: PriceGroup[] = [
  {
    id: 'element',
    code: 'PS-01',
    title: 'Покраска элементов',
    swatch: '#a46cf2',
    items: [
      { name: 'Бампер', price: 9000 },
      { name: 'Крыло', price: 8000 },
      { name: 'Дверь', price: 9000 },
      { name: 'Капот', price: 11000 },
      { name: 'Крыша', price: 12000 },
      { name: 'Крышка багажника', price: 10000 },
      { name: 'Порог', price: 6000 },
      { name: 'Зеркало', price: 3000 },
    ],
  },
  {
    id: 'full',
    code: 'PS-02',
    title: 'Кузов целиком',
    swatch: '#2a86d6',
    items: [
      { name: 'Полная покраска в тот же цвет', price: 120000 },
      { name: 'Смена цвета с проёмами', price: 180000 },
      { name: 'Перламутр, хамелеон, кэнди', price: 220000 },
      { name: 'Контрастная крыша', price: 15000 },
    ],
  },
  {
    id: 'spot',
    code: 'PS-03',
    title: 'Локальный ремонт',
    swatch: '#f2d635',
    items: [
      { name: 'Скол или царапина', price: 3500 },
      { name: 'Потёртость бампера', price: 4500 },
      { name: 'Ремонт пластика с покраской', price: 6000 },
      { name: 'Подбор цвета по коду', price: 1500, exact: true },
    ],
  },
  {
    id: 'polish',
    code: 'PS-04',
    title: 'Полировка и защита',
    swatch: '#6cb8f2',
    items: [
      { name: 'Восстановительная полировка кузова', price: 15000 },
      { name: 'Керамическое покрытие', price: 20000 },
      { name: 'Полировка фар (пара)', price: 2500 },
    ],
  },
  {
    id: 'custom',
    code: 'PS-06',
    title: 'Дизайн и детали',
    swatch: '#ff7a2f',
    items: [
      { name: 'Суппорты, комплект', price: 8000 },
      { name: 'Диски, комплект', price: 12000 },
      { name: 'Аэрография', price: 15000 },
    ],
  },
];
