import { Drips } from './paint/Drips';

const words = ['Подбор цвета по коду', 'Покраска в камере', 'Локальный ремонт', 'Смена цвета', 'Полировка', 'Керамика', 'Аэрография'];

/** Розовая полоса с бегущей строкой; нижний край стекает в следующий блок */
export function Marquee() {
  const row = (
    <span className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-6 font-display text-[clamp(1.4rem,3vw,2.4rem)] font-bold tracking-[-0.04em] md:px-8">{w}</span>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden className="shrink-0 opacity-80">
            <path d="M13 1 L15 10 L25 13 L15 16 L13 25 L11 16 L1 13 L11 10 Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="relative z-10" aria-label="Что мы делаем">
      <div className="overflow-hidden bg-pink py-5 text-white md:py-7">
        <div className="marquee flex w-max" aria-hidden>
          {row}
          {row}
        </div>
        <p className="sr-only">{words.join(', ')}</p>
      </div>
      <div className="absolute inset-x-0 top-full -mt-px">
        <Drips color="var(--color-pink)" band={4} maxLen={110} density={7} seed={12} />
      </div>
    </div>
  );
}
