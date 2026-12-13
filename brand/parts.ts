/**
 * Детали для «Подбора цвета» (интерактивная машина) и палитра.
 * ДЕМО: цены «от» — примерные. Геометрия деталей — src/components/studio/car.ts.
 */
export type Part = { id: string; title: string; price: number };

export const parts: Part[] = [
  { id: 'bumper-front', title: 'Передний бампер', price: 9000 },
  { id: 'hood', title: 'Капот', price: 11000 },
  { id: 'fender-front', title: 'Переднее крыло', price: 8000 },
  { id: 'door-front', title: 'Передняя дверь', price: 9000 },
  { id: 'door-rear', title: 'Задняя дверь', price: 9000 },
  { id: 'roof', title: 'Крыша', price: 12000 },
  { id: 'quarter', title: 'Заднее крыло', price: 10000 },
  { id: 'trunk', title: 'Крышка багажника', price: 10000 },
  { id: 'bumper-rear', title: 'Задний бампер', price: 9000 },
];

export const partById = Object.fromEntries(parts.map((p) => [p.id, p])) as Record<string, Part>;

/** Полная покраска — фиксированная «от»-цена вместо суммы деталей */
export const fullPaintPrice = 120000;

/** Палитра для примерки. Цвета RAL — ориентир; машину красим по заводскому коду или выкрасу. */
export type Paint = { id: string; name: string; code: string; hex: string; light?: boolean };

export const palette: Paint[] = [
  { id: 'violet', name: 'Сигнальный фиолетовый', code: 'RAL 4008', hex: '#844c82' },
  { id: 'sky', name: 'Светло-синий', code: 'RAL 5012', hex: '#3b83bd' },
  { id: 'mint', name: 'Бледно-зелёный', code: 'RAL 6027', hex: '#84c3be', light: true },
  { id: 'yellow', name: 'Цинково-жёлтый', code: 'RAL 1018', hex: '#f3da0b', light: true },
  { id: 'orange', name: 'Чистый оранжевый', code: 'RAL 2004', hex: '#f44611' },
  { id: 'red', name: 'Транспортный красный', code: 'RAL 3020', hex: '#cc0605' },
  { id: 'cobalt', name: 'Кобальтово-синий', code: 'RAL 5013', hex: '#1e2a5c' },
  { id: 'graphite', name: 'Антрацит', code: 'RAL 7016', hex: '#293133' },
  { id: 'white', name: 'Сигнальный белый', code: 'RAL 9003', hex: '#f4f4f4', light: true },
];
