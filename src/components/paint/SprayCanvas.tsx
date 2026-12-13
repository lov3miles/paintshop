import { useEffect, useRef, type RefObject } from 'react';

const COLORS = ['#7b2fd0', '#2f93e0', '#a46cf2', '#72c0f5', '#7b2fd0', '#2f93e0'];

/**
 * «Порисуй баллончиком»: зажмите мышь на первом экране — остаётся след краски,
 * который через несколько секунд растворяется. Только мышь/перо: на телефоне палец листает страницу.
 */
export function SprayCanvas({ area, onUse }: { area: RefObject<HTMLElement | null>; onUse?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = area.current;
    if (!canvas || !host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = 1;
    // На телефоне холст в обычном разрешении: брызги выглядят так же, а работы втрое меньше
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let frame = 0;
    const resize = () => {
      dpr = coarse ? 1 : Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let down = false;
    let color = COLORS[0];
    let stroke = 0;
    let x = 0;
    let y = 0;
    let px = 0;
    let py = 0;
    let raf = 0;
    let idleSince = 0;
    let used = false;

    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

    const puff = (cx: number, cy: number, k: number) => {
      const R = 30;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.9);
      g.addColorStop(0, color + '30');
      g.addColorStop(1, color + '00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      for (let i = 0; i < 46 * k; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.abs(gauss()) * R * 1.15;
        const s = Math.random() * 1.5 + 0.35;
        ctx.globalAlpha = 0.35 + Math.random() * 0.6;
        ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (t: number) => {
      // Медленное «высыхание»: краска растворяется
      // (раз в три кадра — глазу не видно, а телефону легче)
      if (++frame % 3 === 0) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.036)';
        ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (down) {
        // Заполняем путь между кадрами, чтобы линия была непрерывной
        const dist = Math.hypot(x - px, y - py);
        const steps = Math.min(coarse ? 12 : 40, Math.max(1, Math.ceil(dist / (coarse ? 14 : 8))));
        for (let i = 1; i <= steps; i++) puff(px + ((x - px) * i) / steps, py + ((y - py) * i) / steps, 1 / Math.sqrt(steps));
        px = x;
        py = y;
        idleSince = t;
      }
      // Первый экран ушёл из вида — краску сразу убираем и не тратим кадры
      const gone = canvas.getBoundingClientRect().bottom < 0;
      if (!gone && (down || t - idleSince < 9000)) raf = requestAnimationFrame(tick);
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        raf = 0;
      }
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      if ((e.target as HTMLElement).closest('a, button, input, select, textarea, [data-no-spray]')) return;
      e.preventDefault();
      down = true;
      color = COLORS[stroke++ % COLORS.length];
      [x, y] = local(e);
      px = x;
      py = y;
      if (!used) {
        used = true;
        onUse?.();
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (down) [x, y] = local(e);
    };
    const onUp = () => (down = false);

    // Палец: красим, пока человек листает страницу (скролл не блокируем)
    const touchAt = (t: Touch) => {
      const r = canvas.getBoundingClientRect();
      return [t.clientX - r.left, t.clientY - r.top] as const;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      down = true;
      color = COLORS[stroke++ % COLORS.length];
      [x, y] = touchAt(e.touches[0]);
      px = x;
      py = y;
      if (!used) {
        used = true;
        onUse?.();
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!down || !e.touches[0]) return;
      // Началась заливка синим — баллончик убираем, чтобы переход шёл плавно
      if (window.scrollY > 0 && canvas.getBoundingClientRect().bottom <= window.innerHeight + 2) {
        down = false;
        return;
      }
      [x, y] = touchAt(e.touches[0]);
    };
    host.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onUp);
    window.addEventListener('touchcancel', onUp);

    host.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('blur', onUp);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('touchcancel', onUp);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onUp);
    };
  }, [area, onUse]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
