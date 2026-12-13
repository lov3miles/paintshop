import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { services } from '@brand/services';
import { site } from '@brand/site';
import { fromRub } from '../lib/format';
import { requestBooking } from '../lib/intent';
import { Drips } from './paint/Drips';

const ease = [0.16, 1, 0.3, 1] as const;

/** Второй экран: появляется под тёмно-синей заливкой. Коротко: четыре услуги и цена «от». */
export function Services() {
  const reduce = useReducedMotion();
  const show = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 36 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.4 }, transition: { duration: 1, delay, ease } };

  return (
    <section id="services" aria-labelledby="services-title" className="relative z-10 -mt-px flex min-h-[100svh] flex-col justify-center bg-navy py-24 text-white md:py-28">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <motion.h2 {...show(0.1)} id="services-title" className="h2 md:col-span-7">
            Что <span className="text-pink-hi">красим</span>
          </motion.h2>
          <motion.p {...show(0.2)} className="max-w-[40ch] text-[17px] leading-relaxed text-white/65 md:col-span-5">
            Цену называем после осмотра и не меняем в процессе. Ниже — ориентир.
          </motion.p>
        </div>

        <ul className="mt-12 border-t border-white/15">
          {services.map((s, i) => (
            <motion.li key={s.id} {...show(0.3 + i * 0.1)} className="border-b border-white/15">
              <button
                type="button"
                onClick={() => requestBooking({ serviceId: s.id })}
                className="group relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden py-6 text-left md:grid-cols-[auto_1.1fr_1fr_auto_auto] md:gap-8 md:py-8"
              >
                {/* Мазок цвета при наведении */}
                <span aria-hidden className="absolute inset-0 origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" style={{ background: `linear-gradient(90deg, ${s.swatch}33, transparent 80%)` }} />
                <span className="relative h-10 w-10 rounded-full md:h-12 md:w-12" style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in srgb, ${s.swatch} 50%, #fff), ${s.swatch} 62%)` }} aria-hidden />
                <span className="relative">
                  <span className="block font-display text-[clamp(1.25rem,2.6vw,2.1rem)] font-bold tracking-[-0.045em]">{s.title}</span>
                  <span className="mt-1 block text-[14px] text-white/60 md:hidden">{fromRub(s.priceFrom)} · {s.term}</span>
                </span>
                <span className="relative hidden text-[15.5px] leading-relaxed text-white/65 md:block">{s.lead}</span>
                <span className="relative hidden text-right md:block">
                  <span className="block font-display text-[20px] font-bold tracking-[-0.04em]">{fromRub(s.priceFrom)}</span>
                  <span className="text-[13px] text-white/55">{s.term}</span>
                </span>
                <span className="relative grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-pink md:h-12 md:w-12">
                  <ArrowUpRight size={20} aria-hidden />
                  <span className="sr-only">Записаться</span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
        {site.demo && <motion.p {...show(0.7)} className="mt-6"><span className="demo-tag">Демо: цены примерные</span></motion.p>}
      </div>

      {/* Синяя краска стекает на следующий блок */}
      <div className="absolute inset-x-0 top-full -mt-px">
        <Drips color="var(--color-navy)" band={2} maxLen={120} density={8} seed={9} />
      </div>
    </section>
  );
}
