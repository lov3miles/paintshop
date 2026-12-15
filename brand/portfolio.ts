import type { PhotoKey } from './media.ts';

/**
 * Портфолио. ДЕМО: стоковые фото, не работы мастерской.
 * Пары «до/после» в демо — разные автомобили одной модели, только для показа интерфейса.
 * Для реального клиента: подставить фото одной машины «до» и «после».
 */
export type WorkCategory = 'before-after' | 'element' | 'full' | 'custom';

export const workCategories: { id: WorkCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'before-after', label: 'До / После' },
  { id: 'element', label: 'Элементы' },
  { id: 'full', label: 'Кузов целиком' },
  { id: 'custom', label: 'Дизайн' },
];

export type Work =
  | { id: string; kind: 'compare'; category: WorkCategory[]; title: string; car: string; before: PhotoKey; after: PhotoKey; tasks: string }
  | { id: string; kind: 'photo'; category: WorkCategory[]; title: string; car: string; photo: PhotoKey; tasks: string };

export const works: Work[] = [
  {
    id: 'w1', kind: 'compare', category: ['before-after', 'element'],
    title: 'Передняя часть после удара', car: 'BMW 3 серии',
    before: 'crash-bmw', after: 'clean-bmw',
    tasks: 'Капот, крыло, бампер — в цвет, без разницы на стыках',
  },
  { id: 'w2', kind: 'photo', category: ['full'], title: 'Полная покраска в камере', car: 'Классическое купе', photo: 'paint-booth', tasks: 'Кузов целиком, заводской цвет' },
  { id: 'w3', kind: 'photo', category: ['element'], title: 'Бампер в цвет', car: 'Кроссовер', photo: 'spray-bumper', tasks: 'Подготовка, база, лак' },
  { id: 'w4', kind: 'photo', category: ['full'], title: 'Смена цвета', car: 'Хэтчбек', photo: 'livery', tasks: 'Кузов в грунте перед окраской' },
  {
    id: 'w5', kind: 'compare', category: ['before-after', 'element'],
    title: 'Бампер и решётка', car: 'Ford Fiesta',
    before: 'crash-fiesta', after: 'clean-fiesta',
    tasks: 'Ремонт пластика, окраска, полировка',
  },
  { id: 'w6', kind: 'photo', category: ['custom'], title: 'Пастельный голубой', car: 'Спорткар', photo: 'kit-wide', tasks: 'Смена цвета, керамика' },
  { id: 'w7', kind: 'photo', category: ['element'], title: 'Подготовка кузова', car: 'Седан', photo: 'spray-body', tasks: 'Грунт и шлифовка перед покраской' },
  { id: 'w8', kind: 'photo', category: ['custom'], title: 'Глубокий синий', car: 'Nissan Skyline', photo: 'kit-wing', tasks: 'Полировка и защита' },
];
