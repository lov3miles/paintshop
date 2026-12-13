/**
 * Фотографии. ДЕМО: стоковые кадры Pexels (свободная лицензия), не работы мастерской.
 * Чтобы заменить: положить своё фото в photos-src/<key>.jpg и выполнить `npm run photos -- --local`.
 */
type Photo = { w: number; ratio: number; alt: string; /** object-position для кадрирования */ focus?: string };

export const photos = {
  'spray-bumper': { w: 2000, ratio: 0.67, alt: 'Маляр в защитном костюме красит бампер краскопультом', focus: '55% 40%' },
  'spray-body': { w: 2000, ratio: 1.33, alt: 'Маляр готовит кузов к покраске в камере' },
  livery: { w: 2000, ratio: 1.94, alt: 'Кузов в белом грунте в покрасочной камере' },
  'paint-booth': { w: 2000, ratio: 1.5, alt: 'Свежеокрашенный кузов в покрасочной камере' },
  'paint-gun': { w: 2000, ratio: 0.67, alt: 'Нанесение краски краскопультом крупным планом' },
  'body-bumper': { w: 2000, ratio: 1.5, alt: 'Мастер готовит задний бампер к покраске' },
  'body-restore': { w: 2000, ratio: 1.5, alt: 'Подготовка кузова в мастерской' },
  'crash-bmw': { w: 2000, ratio: 0.75, alt: 'Белый седан с повреждённой передней частью', focus: '50% 62%' },
  'clean-bmw': { w: 2000, ratio: 0.67, alt: 'Белый седан после ремонта и покраски', focus: '50% 64%' },
  'crash-fiesta': { w: 2000, ratio: 1.5, alt: 'Хэтчбек с разбитым передним бампером', focus: '55% 60%' },
  'clean-fiesta': { w: 2000, ratio: 0.67, alt: 'Хэтчбек после покраски', focus: '50% 58%' },
  'kit-wing': { w: 2000, ratio: 1.5, alt: 'Синий спорткар с антикрылом' },
  'kit-wide': { w: 2000, ratio: 0.7, alt: 'Автомобиль в светло-голубом цвете, вид сзади' },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export const photoCredit =
  'Демонстрационные фотографии — Pexels (свободная лицензия). Не являются работами мастерской.';
