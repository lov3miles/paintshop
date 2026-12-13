import { ArrowRight, Hand, SprayCan } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { heroFacts } from '@brand/advantages';
import { palette } from '@brand/parts';
import { site } from '@brand/site';
import { scrollToId } from '../lib/scroll';
import { Drips } from './paint/Drips';
import { LetterDrips, type Pick } from './paint/LetterDrips';
import { SprayCanvas } from './paint/SprayCanvas';
import { SprayPath } from './paint/SprayPath';
import { Picture } from './ui/Picture';

const ease = [0.16, 1, 0.3, 1] as const;

/** Где течёт краска в «Или ярче.»: И — левая ножка, я и ч — правые */
const picks: Pick[] = [
  { i: 0, stem: 'first', len: 0.5, delay: 0.1 },
  { i: 4, stem: 'last', len: 0.28, delay: 0.5 },
  { i: 6, stem: 'last', len: 0.7, delay: 0.25 },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [sprayed, setSprayed] = useState(false);
  const onUse = useCallback(() => setSprayed(true), []);
  const chip = palette[0];

  const up = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease } };

  return (
    <section id="top" ref={ref} aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#d3ebfc_0%,#e2f1fc_55%,#cde8fb_100%)] pb-16 pt-[calc(var(--header-h)+24px)] md:pb-20 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center">
      {/* Пятна краски на фоне */}
      <div aria-hidden className="absolute inset-0 -z-20">
        {/* Мягкие пятна — градиентами, без фильтра размытия: телефону так легче */}
        <div className="absolute inset-0 bg-[radial-gradient(55vw_45vw_at_8%_18%,rgb(114_192_245/0.5),transparent_70%),radial-gradient(45vw_40vw_at_95%_100%,rgb(232_220_253/0.9),transparent_70%)]" />
      </div>
      <div className="absolute inset-0 -z-10">
        <SprayCanvas area={ref} onUse={onUse} />
      </div>

      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <motion.div {...up(0.05)}>
            <span className="tape -rotate-2">{site.brand.tagline} · {site.city}</span>
          </motion.div>

          <h1 id="hero-title" className="display mt-7 text-[clamp(2.7rem,7.2vw,6.4rem)]">
            <motion.span className="block" {...up(0.12)}>Цвет как</motion.span>
            <motion.span className="block" {...up(0.2)}>с завода.</motion.span>
            <motion.span className="block text-pink" {...up(0.3)}>
              <LetterDrips text="Или ярче." color="var(--color-pink)" picks={picks} startDelay={reduce ? 0 : 1} />
            </motion.span>
          </h1>

          <motion.p {...up(0.45)} className="mt-12 max-w-[34ch] text-[18px] leading-relaxed text-ink-2 md:text-[19px]">
            Красим элементы и весь кузов в камере, подбираем цвет по коду. Так, что не найдёте, где был ремонт.
          </motion.p>

          <motion.div {...up(0.55)} className="mt-8 flex flex-wrap gap-3">
            <a href="#booking" onClick={(e) => (e.preventDefault(), scrollToId('booking'))} className="btn btn-primary">
              Записаться на осмотр <ArrowRight size={18} strokeWidth={2} />
            </a>
            <a href="#studio" onClick={(e) => (e.preventDefault(), scrollToId('studio'))} className="btn btn-sky">
              Примерить цвет
            </a>
          </motion.div>

          <motion.dl {...up(0.65)} className="mt-10 hidden max-w-[520px] grid-cols-3 gap-4 sm:grid">
            {heroFacts.map((f) => (
              <div key={f.label}>
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-bold tracking-[-0.05em]">{f.value}</span>
                  <span className="ml-1.5 text-[14px] font-semibold text-ink-2">{f.unit}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{f.label}</span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Фото в «облитой» рамке */}
        <div className="relative lg:col-span-5">
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.2, delay: 0.2, ease }}
            className="relative mx-auto max-w-[300px] sm:max-w-[440px]"
          >
            {/* Голубое пятно из баллончика за фото */}
            <svg viewBox="0 0 400 400" aria-hidden className="absolute -right-[22%] -top-[14%] -z-10 w-[85%]">
              <SprayPath d="M90 200 C 90 110, 300 90, 310 190 C 318 290, 120 300, 110 210 C 104 160, 220 130, 250 190" color="var(--color-sky)" width={46} delay={0.6} duration={1.6} onView={false} />
            </svg>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[40px] bg-sky-soft shadow-[0_40px_80px_-40px_rgb(12_33_61/0.45)]">
              <Picture name="spray-bumper" priority sizes="(min-width:1024px) 34vw, 80vw" className="block h-full" imgClassName="h-full w-full object-cover" />
              <div className="absolute inset-x-0 top-0">
                <Drips color="var(--color-pink)" band={24} maxLen={140} density={11} seed={3} falling={false} />
              </div>
            </div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 30, rotate: -14 }}
              animate={{ opacity: 1, y: 0, rotate: -7 }}
              transition={{ duration: 1, delay: 0.9, ease }}
              className="absolute -left-6 bottom-8 w-[124px] rounded-[18px] bg-surface p-2.5 shadow-[0_24px_50px_-24px_rgb(12_33_61/0.5)] sm:-left-10 sm:w-[150px]"
              data-no-spray
            >
              <div className="h-[72px] rounded-[12px] sm:h-[92px]" style={{ background: `linear-gradient(160deg, ${chip.hex} 0%, color-mix(in srgb, ${chip.hex} 70%, #000) 100%)` }} />
              <p className="mt-2 text-[13px] font-bold leading-tight">{chip.name}</p>
              <p className="label num mt-0.5 text-[10px]">{chip.code}</p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Подсказка про баллончик */}
      <div className="wrap pointer-events-none mt-10">
        <motion.p
          initial={false}
          animate={{ opacity: sprayed ? 0 : 1, y: sprayed ? 8 : 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2.5 rounded-full bg-surface/80 px-4 py-2 text-[13.5px] font-semibold text-ink-2 shadow-sm backdrop-blur"
        >
          <span className="hidden items-center gap-2.5 [@media(pointer:fine)]:inline-flex"><SprayCan size={16} className="text-pink" /> Зажмите мышь на фоне — порисуйте баллончиком</span>
          <span className="inline-flex items-center gap-2.5 [@media(pointer:fine)]:hidden"><Hand size={16} className="text-pink" /> Листайте пальцем — за ним останется краска</span>
        </motion.p>
      </div>
    </section>
  );
}
