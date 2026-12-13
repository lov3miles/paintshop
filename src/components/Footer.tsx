import { MessageCircle, Phone, Send } from 'lucide-react';
import { site } from '@brand/site';
import { scrollToId } from '../lib/scroll';
import { Drips } from './paint/Drips';
import { LogoMark } from './ui/Logo';

/** Штрихкод из цифр телефона: у каждой мастерской свой */
function barcode(digits: string) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of digits.replace(/\D/g, '') + '7319') {
    const n = Number(ch);
    bars.push({ x, w: 1 + (n % 3) });
    x += 2 + (n % 3) + ((n * 7) % 4);
  }
  return { bars, w: x };
}

/** Контакты в виде этикетки банки краски: данные — как состав и способ применения */
export function Footer() {
  const c = site.contacts;
  const mapHref = `https://yandex.ru/maps/?pt=${c.map.lon},${c.map.lat}&z=16&l=map`;
  const code = barcode(c.phone);
  return (
    <footer id="contacts" className="relative overflow-hidden bg-navy text-white">
      <div className="absolute inset-x-0 -top-px">
        <Drips color="var(--color-sky-soft)" band={2} maxLen={110} density={10} seed={51} />
      </div>

      <div className="wrap pb-10 pt-36 md:pt-44">
        {/* Этикетка */}
        <div className="relative mx-auto max-w-[1040px] -rotate-[0.8deg] rounded-[6px] bg-[#fbfdff] text-ink shadow-[0_40px_80px_-40px_rgb(0_0_0/.7)]">
          <div className="flex h-3 overflow-hidden rounded-t-[6px]">
            <span className="w-1/3 bg-sky-hi" />
            <span className="w-1/3 bg-pink" />
            <span className="w-1/3 bg-navy/90" />
          </div>

          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">Эмаль автомобильная · для вашей машины</p>
              <p className="mt-3 font-display text-[clamp(2.6rem,7vw,5.4rem)] font-bold leading-[0.88] tracking-[-0.06em]">
                {site.brand.name}
                <span className="text-pink">.</span>
              </p>
              <p className="mt-4 max-w-[36ch] text-[15px] text-ink-2">
                Способ применения: приезжайте на осмотр, подберём цвет и назовём цену. Бесплатно.
              </p>
              <div className="mt-7 grid gap-2 sm:flex sm:flex-wrap">
                <a href={c.phoneHref} className="btn btn-primary"><Phone size={17} /> Позвонить</a>
                <a href={c.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-sky"><Send size={17} /> {c.telegramLabel}</a>
                <a href={c.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-dark"><MessageCircle size={17} /> WhatsApp</a>
              </div>
            </div>

            <dl className="self-start border-t-2 border-ink font-mono text-[13px]">
              <LabelRow k="Телефон">
                <a href={c.phoneHref} className="num text-[15px] font-semibold hover:text-pink">{c.phone}</a>
              </LabelRow>
              <LabelRow k="Адрес">
                <span>{site.city}, {c.address}</span>
                <a href={mapHref} target="_blank" rel="noopener noreferrer" className="mt-0.5 block text-pink hover:underline">на карте →</a>
              </LabelRow>
              {c.hours.map((h) => (
                <LabelRow key={h.days} k={h.days}>{h.time}</LabelRow>
              ))}
              <LabelRow k="Высыхание">24 часа</LabelRow>
              <div className="flex items-end justify-between gap-4 pt-4">
                <svg viewBox={`0 0 ${code.w} 40`} className="h-10 w-40" preserveAspectRatio="none" aria-hidden>
                  {code.bars.map((b) => (
                    <rect key={b.x} x={b.x} y="0" width={b.w} height="40" fill="currentColor" />
                  ))}
                </svg>
                <span className="text-right text-[10.5px] uppercase leading-tight tracking-[0.12em] text-ink-3">
                  Партия № 001<br />{site.demo ? 'демо-сайт' : 'годен всегда'}
                </span>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 text-[13.5px] text-white/55">
          <span className="flex items-center gap-3">
            <LogoMark size={30} /> © {new Date().getFullYear()} {site.brand.name}
          </span>
          <nav aria-label="Разделы в подвале" className="flex flex-wrap gap-x-5 gap-y-2">
            {site.nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => (e.preventDefault(), scrollToId(n.id))} className="link-u hover:text-white">{n.label}</a>
            ))}
            <a href="privacy.html" className="link-u hover:text-white">Конфиденциальность</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function LabelRow({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[112px_1fr] gap-4 border-b border-ink/15 py-2.5">
      <dt className="pt-0.5 text-[11px] uppercase tracking-[0.08em] text-ink-3 break-words">{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}
