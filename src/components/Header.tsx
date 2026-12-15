import { Menu, Phone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { site } from '@brand/site';
import { lockScroll, scrollToId } from '../lib/scroll';
import { Logo } from './ui/Logo';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          scrolled || open ? 'bg-bg/80 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl' : ''
        }`}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
          <a href="#top" onClick={go('top')} aria-label={`${site.brand.name} — наверх`}>
            <Logo />
          </a>
          <nav aria-label="Разделы" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {site.nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className="rounded-full px-3.5 py-2 text-[14px] font-semibold tracking-[0.005em] text-ink-2 transition-colors hover:bg-surface hover:text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <a href={site.contacts.phoneHref} className="num hidden text-[14px] font-medium text-ink xl:block">
              {site.contacts.phone}
            </a>
            <a href="#booking" onClick={go('booking')} className="btn btn-primary hidden min-h-[44px] px-5 text-[12.5px] sm:inline-flex">
              Записаться
            </a>
            <a href={site.contacts.phoneHref} aria-label="Позвонить" className="grid h-11 w-11 place-items-center rounded-full bg-surface text-ink sm:hidden">
              <Phone size={18} strokeWidth={1.8} />
            </a>
            <button
              type="button"
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid h-11 w-11 place-items-center rounded-full bg-navy text-white lg:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Меню"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-bg lg:hidden"
          >
            <ul className="wrap pt-6">
              {site.nav.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className="flex items-baseline justify-between border-b border-line py-4 font-display text-[24px] font-extrabold uppercase tracking-[-0.015em]">
                    {n.label}
                    <span className="label num">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="wrap mt-8 grid gap-3 pb-10">
              <a href="#booking" onClick={go('booking')} className="btn btn-primary w-full">Записаться на осмотр</a>
              <a href={site.contacts.phoneHref} className="btn btn-ghost num w-full">{site.contacts.phone}</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
