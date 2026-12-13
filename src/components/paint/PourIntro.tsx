import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** Детерминированный генератор: форма заливки одинаковая при каждом открытии */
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

/** k — форма: малое — узкая струя с круглым концом, 1 — широкий плавный наплыв */
type Tongue = { c: number; w: number; L: number; start: number; k: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeIn = (t: number) => t * t * (3 - 2 * t);

/**
 * Переход с первого экрана: первый экран «прилипает», и его сверху заливает
 * тёмно-синяя краска. Край неровный: волна плюс языки разной длины,
 * которые вытягиваются вперёд по мере прокрутки — как настоящая стекающая краска.
 */
export function PourIntro({ children }: { children: ReactNode }) {
  const stick = useRef<HTMLDivElement>(null);
  const runway = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const main = useRef<SVGPathElement>(null);
  const rim = useRef<SVGPathElement>(null);
  const reduce = useReducedMotion();
  const [top, setTop] = useState(0);
  const size = useRef({ w: 1, h: 1 });
  const tongues = useRef<Tongue[]>([]);

  const { scrollYProgress: p } = useScroll({ target: runway, offset: ['start end', 'end end'] });

  const draw = (v: number) => {
    const { w, h } = size.current;
    const el = svg.current;
    if (!el || !main.current || !rim.current) return;
    el.style.visibility = v <= 0.001 ? 'hidden' : 'visible';
    // Основная масса краски: от -25% до 125% высоты, чтобы к концу закрыть экран целиком
    const base = (-0.1 + easeIn(clamp(v / 0.9)) * 1.35) * h;
    const phase = v * 2.2;
    const edge = (x: number) => {
      let y = base;
      y += Math.sin(x / 260 + phase) * 30 + Math.sin(x / 97 - phase * 1.4 + 2) * 12 + Math.sin(x / 31 + 1.3) * 3;
      for (const t of tongues.current) {
        const grow = easeIn(clamp((v - t.start) / 0.55));
        if (!grow) continue;
        const u = Math.abs(x - t.c) / t.w;
        // Язык: узкая струя с круглым концом + плавные «плечи» у основания
        const col = u < 1 ? Math.pow(1 - u * u, t.k) : 0;
        const shoulder = Math.exp(-((x - t.c) ** 2) / (2 * (t.w * 3.2) ** 2));
        y += t.L * grow * (col * 0.85 + shoulder * 0.15);
      }
      return y;
    };
    // На узких экранах точек меньше: форма та же, телефону легче
    const step = w < 700 ? 5 : 3;
    let d = `M-10 -10 L${w + 10} -10`;
    let r = d;
    for (let x = w + 10; x >= -10; x -= step) {
      const y = edge(x);
      d += ` L${x} ${y.toFixed(1)}`;
      r += ` L${x} ${(y + 5).toFixed(1)}`;
    }
    main.current.setAttribute('d', d + ' Z');
    rim.current.setAttribute('d', r + ' Z');
  };

  useLayoutEffect(() => {
    const el = stick.current;
    if (!el) return;
    const on = () => {
      const vh = window.innerHeight;
      setTop(Math.min(0, vh - el.offsetHeight));
      const w = window.innerWidth;
      size.current = { w, h: vh };
      // Языки краски: случайные, но стабильные; на узком экране — реже
      const R = rng(41);
      const list: Tongue[] = [];
      // Широкие наплывы: краска идёт неравномерно
      const lobes = Math.max(2, Math.round(w / 420));
      for (let i = 0; i < lobes; i++) {
        list.push({ c: (w / lobes) * (i + 0.2 + R() * 0.6), w: 70 + R() * 120, L: vh * (0.05 + R() * 0.12), start: R() * 0.2, k: 0.9 });
      }
      // Струи: разная толщина и длина, неравные промежутки
      let x = R() * 60;
      while (x < w) {
        const big = R() < 0.3;
        list.push({ c: x, w: big ? 14 + R() * 14 : 5 + R() * 8, L: vh * (big ? 0.18 + R() * 0.3 : 0.03 + R() * 0.12), start: R() * 0.3, k: 0.3 });
        x += 40 + R() * 190;
      }
      tongues.current = list;
      draw(p.get());
    };
    on();
    const ro = new ResizeObserver(on);
    ro.observe(el);
    window.addEventListener('resize', on);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', on);
    };
  }, []);

  const frame = useRef(0);
  useMotionValueEvent(p, 'change', (v) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => draw(v));
  });

  if (reduce) return <>{children}</>;

  return (
    <div className="relative">
      <div ref={stick} className="sticky overflow-hidden" style={{ top }}>
        {children}
        {/* Видимая часть — нижний экран первого блока */}
        <svg ref={svg} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[100vh] w-full" style={{ visibility: 'hidden', willChange: 'transform', contain: 'strict' }}>
          <path ref={rim} fill="#24466f" />
          <path ref={main} fill="var(--color-navy)" />
        </svg>
      </div>
      <div ref={runway} className="h-[50svh]" aria-hidden />
    </div>
  );
}
