import { motion, useInView, useReducedMotion } from 'motion/react';
import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

type Props = {
  color: string;
  /** Высота сплошной полосы краски сверху, px */
  band?: number;
  /** Максимальная длина подтёка, px */
  maxLen?: number;
  /** Сколько подтёков на 1000 px ширины */
  density?: number;
  seed?: number;
  className?: string;
  /** Срывающиеся капли */
  falling?: boolean;
  /** Блик на подтёках */
  gloss?: boolean;
  /** Управлять запуском снаружи (иначе — при появлении на экране) */
  play?: boolean;
};

/** Детерминированный генератор: подтёки одинаковые при каждом открытии */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Drip = { x: number; w: number; len: number; delay: number; dur: number; drop: boolean };

/**
 * Подтёки краски: полоса сверху и стекающие вниз капли.
 * Ширина считается в реальных пикселях — капли не растягиваются на широких экранах.
 */
export function Drips({ color, band = 18, maxLen = 120, density = 9, seed = 7, className = '', falling = false, gloss = true, play }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(0);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const clip = `drip-${useId().replace(/:/g, '')}`;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const drips = useMemo<Drip[]>(() => {
    if (!w) return [];
    const r = rng(seed);
    const n = Math.max(3, Math.round((w / 1000) * density));
    const step = w / n;
    const out: Drip[] = [];
    for (let i = 0; i < n; i++) {
      const big = r() < 0.32;
      const dw = big ? 14 + r() * 14 : 7 + r() * 9;
      const len = (big ? 0.55 + r() * 0.45 : 0.18 + r() * 0.4) * maxLen;
      out.push({
        x: step * i + step * (0.2 + r() * 0.6),
        w: dw,
        len,
        delay: r() * 0.9,
        dur: 1.6 + (len / maxLen) * 2.4 + r() * 0.6,
        drop: falling && big && r() < 0.6,
      });
    }
    return out;
  }, [w, seed, density, maxLen, falling]);

  const h = band + maxLen + 40;
  const on = (play ?? inView) || !!reduce;

  return (
    <svg
      ref={ref}
      className={`pointer-events-none block w-full ${className}`}
      height={h}
      viewBox={`0 0 ${w || 1} ${h}`}
      aria-hidden
      style={{ overflow: 'visible' }}
    >
      <defs>
        <clipPath id={clip}>
          <rect x={-60} y={0} width={(w || 1) + 120} height={h + 400} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
      <g filter="url(#goo)" fill={color}>
        {band > 0 && <rect x={-20} y={-2} width={(w || 1) + 40} height={band + 2} />}
        {drips.map((d, i) => (
          <g key={i}>
            <circle cx={d.x} cy={band} r={d.w * 0.95} />
            <motion.rect
              x={d.x - d.w / 2}
              y={band - 4}
              width={d.w}
              rx={d.w / 2}
              initial={false}
              animate={{ height: on ? d.len : 4 }}
              transition={{ duration: reduce ? 0 : d.dur, delay: reduce ? 0 : d.delay, ease: [0.45, 0, 0.15, 1] }}
            />
            <motion.circle
              cx={d.x}
              r={d.w * 0.68}
              initial={false}
              animate={{ cy: on ? band + d.len - d.w * 0.3 : band }}
              transition={{ duration: reduce ? 0 : d.dur, delay: reduce ? 0 : d.delay, ease: [0.45, 0, 0.15, 1] }}
            />
            {d.drop && on && !reduce && (
              <circle
                cx={d.x}
                cy={band + d.len - d.w * 0.3}
                r={d.w * 0.5}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: `drop-fall ${5 + (i % 3)}s ${d.delay + d.dur + 1.5}s cubic-bezier(.55,0,.8,.4) infinite`,
                }}
              />
            )}
          </g>
        ))}
      </g>
      </g>
      {gloss && (
        <g fill="#fff" opacity={0.32}>
          {drips
            .filter((d) => d.w > 12)
            .map((d, i) => (
              <motion.rect
                key={i}
                x={d.x - d.w * 0.22}
                y={band + 4}
                width={Math.max(2, d.w * 0.14)}
                rx={2}
                initial={false}
                animate={{ height: on ? Math.max(0, d.len - d.w * 1.1) : 0 }}
                transition={{ duration: reduce ? 0 : d.dur, delay: reduce ? 0 : d.delay, ease: [0.45, 0, 0.15, 1] }}
              />
            ))}
        </g>
      )}
    </svg>
  );
}
