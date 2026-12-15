import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Тонкие струйки краски, которые стекают строго из ножек букв.
 * Где у буквы ножка, сайт находит сам: рисует букву на невидимом холсте
 * и ищет закрашенные участки у нижнего края. Струйка всегда уже ножки.
 * i — номер буквы, stem — какая ножка ('first' — левая, 'last' — правая), len — длина в em.
 */
export type Pick = { i: number; stem: 'first' | 'last'; len: number; delay?: number };

type Spot = { x: number; y: number; stem: number; len: number; delay: number };

/** Ножки буквы у нижнего края: [начало, конец] в px от левого края буквы */
function stems(ch: string, font: string, fs: number) {
  const pad = Math.ceil(fs * 0.3);
  const W = Math.ceil(fs * 1.6) + pad * 2;
  const H = Math.ceil(fs * 1.6);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  const baseY = Math.round(fs * 1.1);
  ctx.fillText(ch, pad, baseY);
  // Строка чуть выше базовой линии — там видны ножки
  const row = ctx.getImageData(0, baseY - Math.max(2, Math.round(fs * 0.05)), W, 1).data;
  const runs: [number, number][] = [];
  let s = -1;
  for (let x = 0; x < W; x++) {
    const ink = row[x * 4 + 3] > 140;
    if (ink && s < 0) s = x;
    if (!ink && s >= 0) {
      runs.push([s - pad, x - pad]);
      s = -1;
    }
  }
  return runs;
}

export function LetterDrips({ text, color, picks, startDelay = 0 }: { text: string; color: string; picks: Pick[]; startDelay?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const base = useRef<HTMLSpanElement>(null);
  const chars = useRef<(HTMLSpanElement | null)[]>([]);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const upper = cs.textTransform === 'uppercase';
      const baseline = (base.current?.getBoundingClientRect().top ?? r.bottom) - r.top;
      setSize({ w: r.width, h: r.height });
      setSpots(
        picks.flatMap((p) => {
          const c = chars.current[p.i]?.getBoundingClientRect();
          if (!c) return [];
          const runs = stems(upper ? text[p.i].toUpperCase() : text[p.i], font, fs);
          const run = p.stem === 'first' ? runs[0] : runs[runs.length - 1];
          if (!run) return [];
          return [{ x: c.left - r.left + (run[0] + run[1]) / 2, y: baseline, stem: run[1] - run[0], len: fs * p.len, delay: p.delay ?? 0 }];
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [picks, text]);

  return (
    <span ref={box} className="relative inline-block">
      {[...text].map((ch, i) => (
        <span key={i} ref={(n) => void (chars.current[i] = n)}>{ch}</span>
      ))}
      <span ref={base} className="inline-block h-0 w-0" aria-hidden />
      <svg aria-hidden className="pointer-events-none absolute left-0 top-0 overflow-visible" width={size.w} height={size.h}>
        {spots.map((s, k) => (
          <Drip key={k} s={s} color={color} startDelay={startDelay} />
        ))}
      </svg>
    </span>
  );
}

/** Тонкая струйка: начинается внутри ножки, сужается и заканчивается маленькой каплей */
function dripPath(x: number, y: number, stem: number, L: number) {
  const top = y - stem * 0.6;
  const w0 = stem * 0.7; // у основания — почти вся ножка, чтобы не было «ступеньки»
  const w1 = stem * 0.32; // струйка — в пропорции к ножке, на любом экране
  const r = stem * 0.4; // капля на конце
  const end = y + Math.max(L, r * 2);
  const neck = y + Math.min(stem * 0.55, L * 0.4);
  return [
    `M${x - w0 / 2} ${top}`,
    `L${x + w0 / 2} ${top}`,
    `C${x + w0 / 2} ${y} ${x + w1 / 2} ${neck - stem * 0.2} ${x + w1 / 2} ${neck}`,
    `L${x + w1 / 2} ${end - r * 1.6}`,
    `C${x + w1 / 2} ${end - r * 1.1} ${x + r} ${end - r * 0.9} ${x + r} ${end - r * 0.1}`,
    `A${r} ${r} 0 0 1 ${x - r} ${end - r * 0.1}`,
    `C${x - r} ${end - r * 0.9} ${x - w1 / 2} ${end - r * 1.1} ${x - w1 / 2} ${end - r * 1.6}`,
    `L${x - w1 / 2} ${neck}`,
    `C${x - w1 / 2} ${neck - stem * 0.2} ${x - w0 / 2} ${y} ${x - w0 / 2} ${top}`,
    'Z',
  ].join(' ');
}

function Drip({ s, color, startDelay }: { s: Spot; color: string; startDelay: number }) {
  const reduce = useReducedMotion();
  const L = useMotionValue(reduce ? s.len : 0);
  const d = useTransform(L, (v) => dripPath(s.x, s.y, s.stem, v));

  useLayoutEffect(() => {
    if (reduce) return;
    const c = animate(L, s.len, { duration: 1.6 + s.len / 80, delay: startDelay + s.delay, ease: [0.55, 0, 0.25, 1] });
    return () => c.stop();
  }, [L, s.len, s.delay, startDelay, reduce]);

  return (
    <g>
      <motion.path d={d} fill={color} />
    </g>
  );
}
