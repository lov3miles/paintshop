import { Clock, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { site } from '@brand/site';
import { scrollToId } from '../lib/scroll';
import { Drips } from './paint/Drips';
import { LogoMark } from './ui/Logo';

/** Контакты и подвал в одном блоке: голубая краска с записи стекает на синий фон */
export function Footer() {
  const c = site.contacts;
  const mapHref = `https://yandex.ru/maps/?pt=${c.map.lon},${c.map.lat}&z=16&l=map`;
  return (
    <footer id="contacts" className="relative bg-navy text-white">
      <div className="absolute inset-x-0 -top-px">
        <Drips color="var(--color-sky-soft)" band={2} maxLen={110} density={10} seed={51} />
      </div>
      <div className="wrap pb-10 pt-36 md:pt-44">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="label text-sky-hi">Приезжайте на осмотр</p>
            <a href={c.phoneHref} className="num mt-3 block text-[clamp(2rem,5vw,3.6rem)] font-medium tracking-[-0.03em] transition-colors hover:text-pink-hi">
              {c.phone}
            </a>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={c.phoneHref} className="btn btn-primary"><Phone size={17} /> Позвонить</a>
              <a href={c.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-sky"><Send size={17} /> {c.telegramLabel}</a>
              <a href={c.whatsapp} target="_blank" rel="noopener noreferrer" className="btn bg-white/10 text-white hover:bg-white/20"><MessageCircle size={17} /> WhatsApp</a>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-5 lg:pt-8">
            <div>
              <p className="label flex items-center gap-2 text-white/55"><MapPin size={13} /> Адрес</p>
              <p className="mt-3 text-[17px] font-bold">{site.city}, {c.address}</p>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="link-u mt-1 inline-block text-[14px] text-sky-hi">Открыть на карте →</a>
            </div>
            <div>
              <p className="label flex items-center gap-2 text-white/55"><Clock size={13} /> Часы</p>
              <dl className="mt-3 grid gap-1 text-[14.5px]">
                {c.hours.map((h) => (
                  <div key={h.days} className="flex justify-between gap-4">
                    <dt className="text-white/65">{h.days}</dt>
                    <dd className="num">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <p className="mt-20 font-display text-[clamp(3rem,13vw,11rem)] font-bold leading-[0.9] tracking-[-0.06em]">
          {site.brand.name}
          <span className="text-pink-hi">.</span>
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-8 text-[13.5px] text-white/50">
          <span className="flex items-center gap-3">
            <LogoMark size={32} /> © {new Date().getFullYear()} {site.brand.name}{site.demo ? ' · демо-сайт' : ''}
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
