import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { fullPaintPrice, palette, partById, parts, type Paint } from '@brand/parts';
import { site } from '@brand/site';
import { fromRub, plural } from '../../lib/format';
import { requestBooking } from '../../lib/intent';
import { SectionHead } from '../ui/SectionHead';
import { crease, paintEdge, VIEW_BOX, views } from './car';

/** Заводской цвет машины до «примерки» */
const BASE = '#d9e2ec';
const ids = parts.map((p) => p.id);

export function ColorStudio() {
  const reduce = useReducedMotion();
  const [paint, setPaint] = useState<Paint>(palette[0]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(['door-front', 'fender-front', 'bumper-front']));
  /** Какой цвет у детали уже «высох» */
  const [shown, setShown] = useState<Record<string, string>>(() => Object.fromEntries(ids.map((id) => [id, BASE])));
  /** Номер прохода: каждый новый проход перезапускает анимацию */
  const [pass, setPass] = useState(1);
  const [hover, setHover] = useState<string | null>(null);
  const [viewId, setViewId] = useState<(typeof views)[number]['id']>('side');
  const view = views.find((v) => v.id === viewId)!;

  const target = (id: string) => (selected.has(id) ? paint.hex : BASE);
  const repaint = () => setPass((x) => x + 1);

  const toggle = (id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
    repaint();
  };

  const isFull = selected.size === parts.length;
  const total = useMemo(() => {
    const sum = [...selected].reduce((a, id) => a + (partById[id]?.price ?? 0), 0);
    return isFull ? fullPaintPrice : Math.min(sum, fullPaintPrice);
  }, [selected, isFull]);

  const dried = () => setShown(Object.fromEntries(ids.map((id) => [id, target(id)])));
  const pending = ids.filter((id) => shown[id] !== target(id));
  const maskId = `sweep-${pass}`;

  const book = () => {
    const list = isFull ? 'весь кузов' : [...selected].map((id) => partById[id]?.title.toLowerCase()).join(', ');
    requestBooking({ serviceId: isFull ? 'full' : 'element', note: `Примерка: ${list} — ${paint.name} (${paint.code}), ориентир ${fromRub(total)}` });
  };

  return (
    <section id="studio" aria-labelledby="studio-title" className="relative bg-sky-soft pb-24 pt-40 md:pb-28 md:pt-48">
      <div className="wrap">
        <SectionHead label="Подбор цвета" id="studio-title" tilt={1.5} title="Примерьте цвет" aside="Нажмите на детали и выберите цвет — покажем результат и посчитаем цену." />

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {/* Покрасочная камера */}
          <div className="relative flex flex-col overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#ffffff_0%,#eef6fd_60%,#dcecf9_100%)] lg:col-span-8">
            <div aria-hidden className="absolute inset-x-[8%] top-5 flex justify-between">
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="h-2 w-[18%] rounded-full bg-sky-soft shadow-[0_0_20px_4px_rgb(255_255_255/0.95)]" />
              ))}
            </div>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[28%] bg-[repeating-linear-gradient(90deg,rgb(47_147_224/0.12)_0_2px,transparent_2px_22px),repeating-linear-gradient(0deg,rgb(47_147_224/0.1)_0_2px,transparent_2px_22px)] [mask-image:linear-gradient(transparent,black_40%)]" />
            <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 pt-10 md:px-7">
              <p className="label">Камера № 1 · {paint.code}</p>
              <div role="tablist" aria-label="Проекция" className="flex gap-1 rounded-full bg-white/80 p-1 shadow-[inset_0_0_0_1px_rgb(12_33_61/.08)]">
                {views.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={v.id === viewId}
                    onClick={() => setViewId(v.id)}
                    className={`min-h-8 rounded-full px-3.5 text-[13px] font-semibold transition-colors ${v.id === viewId ? 'bg-navy text-white' : 'text-ink-2 hover:text-ink'}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-1 items-center pt-4 lg:pt-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.svg
                  key={view.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  viewBox={VIEW_BOX}
                  className="relative block w-full px-2 md:px-6"
                  role="img"
                  aria-label={`Машина, вид ${view.label.toLowerCase()}: отмеченные детали в цвете ${paint.name}`}
                >
                  <defs>
                    <linearGradient id="car-shade" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="290">
                      <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                      <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
                      <stop offset="0.62" stopColor="#000" stopOpacity="0" />
                      <stop offset="1" stopColor="#000" stopOpacity="0.28" />
                    </linearGradient>
                    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#35557d" />
                      <stop offset="1" stopColor="#0c213d" />
                    </linearGradient>
                    <mask id={maskId} maskUnits="userSpaceOnUse" x="-2000" y="0" width="4000" height="400">
                      <motion.path
                        key={maskId}
                        d={paintEdge}
                        fill="#fff"
                        initial={{ x: reduce ? 960 : 0 }}
                        animate={{ x: 960 }}
                        transition={{ duration: reduce ? 0 : 1.1, ease: [0.45, 0, 0.35, 1] }}
                        onAnimationComplete={dried}
                      />
                    </mask>
                  </defs>

                  <ellipse cx={view.shadow.cx} cy={view.shadow.cy} rx={view.shadow.rx} ry="10" fill="#0c213d" opacity="0.18" />
                  <g transform={view.transform}>
                  {view.tires.map((d) => (
                    <path key={d} d={d} fill="#13223a" />
                  ))}

                  {/* Детали кузова */}
                  {view.panels.map((p, k) => (
                    <g
                      key={k}
                      onClick={() => toggle(p.id)}
                      onPointerEnter={() => setHover(p.id)}
                      onPointerLeave={() => setHover((h) => (h === p.id ? null : h))}
                      className="cursor-pointer"
                      fillRule="evenodd"
                    >
                      <path d={p.d} fill={shown[p.id]} />
                      {pending.includes(p.id) && <path d={p.d} fill={target(p.id)} mask={`url(#${maskId})`} />}
                      <path d={p.d} fill="url(#car-shade)" />
                      <path d={p.d} fill={hover === p.id ? 'rgb(255 255 255 / .22)' : 'transparent'} stroke="#0c213d" strokeOpacity={0.28} strokeWidth={1.6} strokeLinejoin="round" />
                    </g>
                  ))}
                  {view.id === 'side' && <path d={crease} stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" pointerEvents="none" />}
                  {view.panels
                    .filter((p) => p.id === hover)
                    .map((p, k) => (
                      <path key={k} d={p.d} fillRule="evenodd" fill="none" stroke="var(--color-pink)" strokeWidth={3} strokeLinejoin="round" pointerEvents="none" />
                    ))}

                  {/* Стёкла и зеркала: нажатия на них не выбирают ничего лишнего */}
                  {view.glass.map((d) => (
                    <path key={d} d={d} fill="url(#glass)" />
                  ))}
                  {view.blockers.map((d) => (
                    <path key={d} d={d} fill="#0c213d" />
                  ))}
                  {view.deco.map((x) => (
                    <path key={x.d} d={x.d} fill={x.fill} opacity={x.opacity} stroke={x.fill === '#fff' ? '#0c213d' : undefined} strokeOpacity={0.3} pointerEvents="none" />
                  ))}

                  {view.wheels.map((w) => (
                    <g key={w.cx}>
                      <circle cx={w.cx} cy={w.cy} r="44" fill="#13223a" />
                      <circle cx={w.cx} cy={w.cy} r="29" fill="#cdd7e2" />
                      {Array.from({ length: 5 }).map((_, i) => (
                        <rect key={i} x={w.cx - 3.5} y={w.cy - 27} width="7" height="25" rx="3" fill="#8794a5" transform={`rotate(${i * 72} ${w.cx} ${w.cy})`} />
                      ))}
                      <circle cx={w.cx} cy={w.cy} r="7" fill="#13223a" />
                    </g>
                  ))}
                  </g>
                </motion.svg>
              </AnimatePresence>
            </div>
            <p className="relative px-5 pb-5 pt-2 text-[13.5px] text-ink-3 md:px-7">Нажмите на деталь, чтобы отметить или снять её.</p>
          </div>

          {/* Панель выбора */}
          <div className="card flex flex-col p-6 md:p-7 lg:col-span-4">
            <fieldset>
              <legend className="label mb-3">Цвет · <span className="normal-case tracking-normal text-ink">{paint.name}</span></legend>
              <div className="grid grid-cols-9 gap-2 lg:grid-cols-5 lg:gap-2.5" role="radiogroup" aria-label="Цвет">
                {palette.map((p) => {
                  const on = p.id === paint.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${p.name}, ${p.code}`}
                      title={`${p.name} · ${p.code}`}
                      onClick={() => (setPaint(p), repaint())}
                      className={`relative grid aspect-square place-items-center rounded-full transition-transform duration-300 hover:scale-110 ${on ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''}`}
                      style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in srgb, ${p.hex} 55%, #fff), ${p.hex} 60%)`, boxShadow: 'inset 0 0 0 1px rgb(12 33 61 / .12)' }}
                    >
                      {on && <Check size={14} strokeWidth={3} className={p.light ? 'text-ink' : 'text-white'} />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="label mb-3">Детали</legend>
              <div className="flex flex-wrap gap-1.5">
                {parts.map((p) => {
                  const on = selected.has(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(p.id)}
                      onPointerEnter={() => setHover(p.id)}
                      onPointerLeave={() => setHover(null)}
                      className={`min-h-9 rounded-full px-3 text-[13px] font-semibold transition-colors ${on ? 'bg-navy text-white' : 'bg-sky-soft/60 text-ink-2 hover:text-ink'}`}
                    >
                      {p.title}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-4 text-[13.5px] font-semibold">
                <button type="button" onClick={() => (setSelected(new Set(ids)), repaint())} className="link-u text-pink">Весь кузов</button>
                <button type="button" onClick={() => (setSelected(new Set()), repaint())} className="link-u inline-flex items-center gap-1.5 text-ink-3 hover:text-ink">
                  <RotateCcw size={13} /> Сбросить
                </button>
              </div>
            </fieldset>

            <div className="mt-auto pt-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="label">Примерно</p>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p
                      key={selected.size ? total : 0}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display text-[28px] font-bold tracking-[-0.05em]"
                      aria-live="polite"
                    >
                      {selected.size ? fromRub(total) : '—'}
                    </motion.p>
                  </AnimatePresence>
                </div>
                <p className="pb-1.5 text-right text-[13px] text-ink-3">
                  {isFull ? 'весь кузов' : `${selected.size} ${plural(selected.size, ['деталь', 'детали', 'деталей'])}`}
                </p>
              </div>
              <button type="button" disabled={!selected.size} onClick={book} className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50">
                Записаться с расчётом <ArrowRight size={18} />
              </button>
              {site.demo && <p className="mt-3 text-center"><span className="demo-tag">Демо: цены примерные</span></p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
