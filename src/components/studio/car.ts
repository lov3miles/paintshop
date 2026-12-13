/**
 * Машина для «Подбора цвета»: седан в трёх проекциях — сбоку (нос слева), спереди и сзади.
 * Каждая деталь — отдельная замкнутая фигура: соседние детали делят общие края,
 * поэтому нажатие всегда попадает ровно в ту деталь, на которую указали.
 */
export const VIEW_BOX = '24 50 852 246';

export type Shape = { id: string; d: string };

const sidePanels: Shape[] = [
  { id: 'bumper-front', d: 'M108 148 L124 158 L146 240 L64 240 C46 240 38 230 38 216 L38 194 C38 174 50 160 72 154 Z' },
  { id: 'hood', d: 'M108 148 C170 138 260 132 336 128 L338 146 C262 148 182 152 124 158 Z' },
  { id: 'fender-front', d: 'M124 158 C182 152 262 148 338 146 L330 240 L254 240 A54 54 0 0 0 146 240 Z' },
  { id: 'door-front', d: 'M338 146 L520 140 L520 240 L330 240 Z' },
  { id: 'door-rear', d: 'M520 140 L668 140 C660 180 646 214 636 240 L520 240 Z' },
  { id: 'roof', d: 'M338 146 L336 128 C380 104 420 82 462 74 C540 60 630 60 676 72 C700 88 722 106 736 124 L712 141 L668 140 L520 140 Z' },
  { id: 'quarter', d: 'M668 140 L712 141 C750 143 782 146 806 152 L812 190 L796 240 L744 240 A54 54 0 0 0 636 240 C646 214 660 180 668 140 Z' },
  { id: 'trunk', d: 'M736 124 C778 128 820 136 856 152 L806 152 C782 146 750 143 712 141 Z' },
  { id: 'bumper-rear', d: 'M806 152 L856 152 C864 160 868 180 866 206 C865 226 856 240 836 240 L796 240 L812 190 Z' },
];

const sideGlass = [
  'M352 140 C386 114 420 94 460 86 L512 82 L512 137 Z',
  'M528 82 L612 80 C638 81 660 85 674 92 C688 104 700 118 708 134 L528 136 Z',
];

/** Отражение по центру кадра: правая половина машины спереди и сзади */
const mx = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${900 - Number(x)} ${y}`);

// Спереди и сзади: кабина с проёмом под стекло (рисуется с fill-rule evenodd)
const cabin = 'M330 90 C360 78 540 78 570 90 L632 170 L268 170 Z M326 104 L574 104 L612 164 L288 164 Z';
const wingL = 'M268 170 L224 196 L224 226 L172 226 L176 202 C184 184 214 172 268 170 Z';
const bumper = 'M172 226 L728 226 L732 262 C732 272 724 278 712 278 L188 278 C176 278 168 272 168 262 Z';
const mirrorL = 'M276 152 L246 146 C236 146 234 158 244 162 L278 164 Z';

export type Deco = { d: string; fill: string; opacity?: number };
export type View = {
  id: 'side' | 'front' | 'rear';
  label: string;
  panels: Shape[];
  glass: string[];
  /** Мелочи поверх кузова, на которые нельзя нажать (зеркала гасят нажатие) */
  blockers: string[];
  deco: Deco[];
  /** Шины под кузовом (спереди и сзади) */
  tires: string[];
  /** Колёса с дисками (сбоку) */
  wheels: { cx: number; cy: number }[];
  shadow: { cx: number; cy: number; rx: number };
  /** Подгонка пропорций (спереди и сзади машина уже и выше) */
  transform?: string;
};

const navy = '#0c213d';

export const views: View[] = [
  {
    id: 'side',
    label: 'Сбоку',
    panels: sidePanels,
    glass: sideGlass,
    blockers: ['M350 134 C352 122 368 118 380 122 L384 138 L356 142 Z'],
    deco: [
      { d: 'M470 90 L420 136 L440 136 L494 88 Z', fill: '#fff', opacity: 0.14 },
      { d: 'M446 160 h30 v6 h-30 Z M600 158 h30 v6 h-30 Z', fill: navy, opacity: 0.45 },
      { d: 'M74 158 L124 152 L130 166 L82 172 C75 170 72 164 74 158 Z', fill: '#fff' },
      { d: 'M832 156 L857 157 C861 164 863 172 862 179 L837 177 Z', fill: 'var(--color-pink)' },
    ],
    tires: [],
    wheels: [
      { cx: 200, cy: 238 },
      { cx: 690, cy: 238 },
    ],
    shadow: { cx: 452, cy: 284, rx: 410 },
  },
  {
    id: 'front',
    label: 'Спереди',
    panels: [
      { id: 'roof', d: cabin },
      { id: 'hood', d: 'M268 170 L632 170 L676 196 L224 196 Z' },
      { id: 'fender-front', d: wingL },
      { id: 'fender-front', d: mx(wingL) },
      { id: 'hood', d: 'M224 196 L676 196 L676 226 L224 226 Z' },
      { id: 'bumper-front', d: bumper },
    ],
    glass: ['M326 104 L574 104 L612 164 L288 164 Z'],
    blockers: [mirrorL, mx(mirrorL)],
    deco: [
      { d: 'M344 110 L380 110 L330 160 L306 160 Z', fill: '#fff', opacity: 0.14 },
      { d: 'M186 204 L262 200 L262 218 L182 220 Z', fill: '#fff' },
      { d: mx('M186 204 L262 200 L262 218 L182 220 Z'), fill: '#fff' },
      { d: 'M330 236 L570 236 L558 260 L342 260 Z', fill: navy, opacity: 0.85 },
      { d: 'M410 264 h80 v11 h-80 Z', fill: '#fff' },
    ],
    tires: ['M196 250 h60 v40 h-60 Z', 'M644 250 h60 v40 h-60 Z'],
    wheels: [],
    shadow: { cx: 450, cy: 290, rx: 250 },
    transform: 'matrix(0.8 0 0 1.1 90 -29)',
  },
  {
    id: 'rear',
    label: 'Сзади',
    panels: [
      { id: 'roof', d: cabin },
      { id: 'trunk', d: 'M268 170 L632 170 L676 206 L224 206 Z' },
      { id: 'quarter', d: wingL },
      { id: 'quarter', d: mx(wingL) },
      { id: 'trunk', d: 'M224 206 L676 206 L676 226 L224 226 Z' },
      { id: 'bumper-rear', d: bumper },
    ],
    glass: ['M326 104 L574 104 L612 164 L288 164 Z'],
    blockers: [mirrorL, mx(mirrorL)],
    deco: [
      { d: 'M540 110 L566 110 L594 160 L570 160 Z', fill: '#fff', opacity: 0.12 },
      { d: 'M180 204 L300 208 L296 222 L176 222 Z', fill: 'var(--color-pink)' },
      { d: mx('M180 204 L300 208 L296 222 L176 222 Z'), fill: 'var(--color-pink)' },
      { d: 'M410 240 h80 v16 h-80 Z', fill: '#fff' },
      { d: 'M220 268 h56 v6 h-56 Z', fill: navy, opacity: 0.5 },
    ],
    tires: ['M196 250 h60 v40 h-60 Z', 'M644 250 h60 v40 h-60 Z'],
    wheels: [],
    shadow: { cx: 450, cy: 290, rx: 250 },
    transform: 'matrix(0.8 0 0 1.1 90 -29)',
  },
];

/** Линия пояса — только сбоку */
export const crease = 'M44 186 C250 174 560 170 864 182';

/**
 * Край свежей краски для проявки цвета: левее края всё закрашено,
 * край рваный, впереди летят брызги. Без тяжёлых фильтров — телефону легко.
 */
export const paintEdge = (() => {
  let s = 17;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let d = 'M-1800 0 L0 0';
  for (let y = 0; y <= 340; y += 17) d += ` L${Math.round(R() * 30 - 22)} ${y}`;
  d += ' L-1800 340 Z';
  for (let i = 0; i < 26; i++) {
    const r = 1.5 + R() * 5;
    const cx = 8 + R() * 46;
    const cy = R() * 340;
    d += ` M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;
  }
  return d;
})();
