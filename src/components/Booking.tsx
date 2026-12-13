import { ArrowRight, Check, ChevronLeft, ChevronRight, Loader2, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { partById } from '@brand/parts';
import { schedule } from '@brand/schedule';
import { bookingServices, services } from '@brand/services';
import { site, telegramBotLink } from '@brand/site';
import {
  booking, humanDate, monthShort, weekdayShort, fromISODate,
  type DayInfo, type HM, type ISODate, type Slot,
} from '../lib/booking';
import { useBookingIntent } from '../lib/intent';
import { formatPhone, isValidPhone } from '../lib/phone';
import { SectionHead } from './ui/SectionHead';

const ease = [0.16, 1, 0.3, 1] as const;

type Form = { name: string; phone: string; car: string; comment: string; consent: boolean };
type Errors = Partial<Record<keyof Form | 'slot', string>>;
type Done = { id: string; date: ISODate; time: HM; service: string; part?: string; mode: 'demo' | 'live'; phone: string; telegramLink?: string | null };

export function Booking() {
  const intent = useBookingIntent();
  const [serviceId, setServiceId] = useState('inspection');
  const [partId, setPartId] = useState<string | undefined>();

  const [days, setDays] = useState<DayInfo[]>([]);
  const [date, setDate] = useState<ISODate | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [time, setTime] = useState<HM | null>(null);

  const [form, setForm] = useState<Form>({ name: '', phone: '', car: '', comment: '', consent: false });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const tgLink = telegramBotLink('site');

  const stripRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  /* Пришли из схемы / услуг / прайса */
  useEffect(() => {
    if (!intent.nonce) return;
    if (intent.serviceId) setServiceId(intent.serviceId);
    setPartId(intent.partId);
    if (intent.note) setForm((f) => ({ ...f, comment: intent.note ?? '' }));
    setDone(null);
  }, [intent]);

  const loadDays = useCallback(async () => {
    const d = await booking.getDays(new Date(), schedule.daysAhead);
    setDays(d);
    setDate((cur) => cur ?? d.find((x) => x.open && x.free > 0)?.date ?? null);
  }, []);

  useEffect(() => {
    loadDays();
  }, [loadDays]);

  const loadSlots = useCallback(async (d: ISODate) => {
    setSlots(null);
    setSlots(await booking.getSlots(d));
  }, []);

  useEffect(() => {
    if (!date) return;
    setTime(null);
    loadSlots(date);
  }, [date, loadSlots]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!date || !time) e.slot = 'Выберите дату и свободное время';
    if (form.name.trim().length < 2) e.name = 'Укажите имя';
    if (!isValidPhone(form.phone)) e.phone = 'Номер в формате +7 (900) 000-00-00';
    if (form.car.trim().length < 2) e.car = 'Укажите марку и модель';
    if (!form.consent) e.consent = 'Нужно согласие на обработку данных';
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      const first = Object.keys(e).find((k) => e[k as keyof Errors]);
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setSending(true);
    const res = await booking.submit({
      serviceId, partId, date: date!, time: time!,
      name: form.name.trim(), phone: form.phone, car: form.car.trim(), comment: form.comment.trim(),
      website: honeypot.current?.value ?? '',
    });
    setSending(false);
    if (res.ok) {
      setDone({
        id: res.id, date: date!, time: time!, mode: res.mode, phone: form.phone, telegramLink: res.telegramLink,
        service: bookingServices.find((s) => s.id === serviceId)?.title ?? '',
        part: partId ? partById[partId]?.title : undefined,
      });
      setForm({ name: '', phone: '', car: '', comment: '', consent: false });
      setTime(null);
      loadDays();
      loadSlots(date!);
    } else {
      setServerError(res.message);
      if (res.reason === 'slot_taken') {
        setTime(null);
        loadSlots(date!);
      }
    }
  };

  const scrollStrip = (d: number) => stripRef.current?.scrollBy({ left: d * 280, behavior: 'smooth' });

  const freeCount = useMemo(() => slots?.filter((s) => s.status === 'free').length ?? 0, [slots]);

  const svc = bookingServices.find((s) => s.id === serviceId);

  return (
    <section id="booking" aria-labelledby="booking-title" className="relative overflow-hidden bg-sky-soft py-24 md:py-28">
      <div className="wrap">
        <SectionHead
          label="Онлайн-запись"
          id="booking-title"
          title="Запишитесь на осмотр"
          aside="Полчаса: посмотрим машину, подберём цвет и назовём цену. Бесплатно."
        />

        {site.demo && booking.mode === 'demo' && (
          <p className="mt-10 flex flex-wrap items-center gap-3 text-[14px] text-ink-2">
            <span className="demo-tag">Тестовый режим</span>
            Заявки пока никуда не отправляются.
          </p>
        )}

        <form id="booking-form" onSubmit={submit} noValidate className="mt-8 grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            {/* ─── Услуга: выкрасы на веере ─── */}
            <Step n="01" title="Что делаем">
              <div id={`${uid}-service`} role="radiogroup" aria-label="Услуга" className="scrollbar-none -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 pt-1">
                {bookingServices.map((s, i) => {
                  const on = s.id === serviceId;
                  const color = swatchOf(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setServiceId(s.id)}
                      style={{ rotate: `${on ? 0 : (i % 2 ? 1.5 : -1.5)}deg` }}
                      className={`flex w-[128px] flex-none flex-col overflow-hidden rounded-[10px] bg-white text-left shadow-[0_10px_24px_-16px_rgb(12_33_61/.5)] transition-[translate,rotate,box-shadow] duration-300 ${on ? '-translate-y-1.5 shadow-[0_0_0_2.5px_var(--color-ink),0_16px_30px_-16px_rgb(12_33_61/.6)]' : 'hover:-translate-y-1'}`}
                    >
                      <span className="relative block h-16" style={{ background: color }}>
                        {on && <Check size={18} strokeWidth={3} className="absolute right-2 top-2 text-white drop-shadow" />}
                      </span>
                      <span className="block px-3 pb-3 pt-2">
                        <span className="label block text-[9.5px]">№ {String(i + 1).padStart(2, '0')}</span>
                        <span className="mt-0.5 block text-[13px] font-bold leading-tight">{s.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {partId && partById[partId] && (
                <p className="mt-3 flex items-center gap-2 text-[14px]">
                  <span className="label">Деталь</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white py-1 pl-3 pr-1">
                    {partById[partId].title}
                    <button type="button" aria-label="Убрать деталь" onClick={() => setPartId(undefined)} className="grid h-7 w-7 place-items-center text-ink-2 hover:text-ink">
                      <X size={14} />
                    </button>
                  </span>
                </p>
              )}
            </Step>

            {/* ─── Даты: кляксы ─── */}
            <Step n="02" title="Когда" className="mt-12">
              <div ref={stripRef} className="scrollbar-none -mx-1 flex snap-x gap-1 overflow-x-auto px-1 py-2" role="radiogroup" aria-label="Дата визита">
                {days.length === 0 && Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-[84px] w-[78px] flex-none animate-pulse rounded-full bg-white/50" />)}
                {days.map((d) => {
                  const sel = d.date === date;
                  const off = !d.open || d.free === 0;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      aria-label={`${humanDate(d.date)}${off ? ', нет свободных окон' : `, свободно ${d.free}`}`}
                      disabled={off}
                      onClick={() => setDate(d.date)}
                      className={`group relative grid h-[96px] w-[80px] flex-none snap-start place-items-center transition-transform duration-300 ${off ? 'cursor-not-allowed' : 'hover:scale-105'} ${sel ? 'scale-110' : ''}`}
                    >
                      <svg viewBox="0 0 100 120" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                        <path
                          d={blob(d.date)}
                          fill={sel ? 'var(--color-pink)' : off ? 'transparent' : '#fff'}
                          stroke={off ? 'rgb(12 33 61 / .25)' : 'none'}
                          strokeDasharray={off ? '4 5' : undefined}
                          strokeWidth={2}
                          className="transition-[fill] duration-300"
                        />
                        {sel && <path d="M58 88 C58 100 56 106 56 112 a5 5 0 0 0 10 0 C66 106 64 100 64 88 Z" fill="var(--color-pink)" />}
                      </svg>
                      <span className={`relative -mt-3 flex flex-col items-center leading-none ${sel ? 'text-white' : off ? 'text-ink-3/60' : 'text-ink'}`}>
                        <span className="label text-[10px] text-inherit opacity-80">{weekdayShort(d.date)}</span>
                        <span className="num mt-1 text-[24px]">{fromISODate(d.date).getDate()}</span>
                        <span className="mt-1 text-[10.5px] opacity-75">{!d.open ? 'выходной' : d.free === 0 ? 'занято' : monthShort(d.date)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 hidden justify-end gap-2 sm:flex">
                <button type="button" onClick={() => scrollStrip(-1)} aria-label="Предыдущие даты" className="grid h-10 w-10 place-items-center rounded-full bg-white/70 hover:bg-white">
                  <ChevronLeft size={16} />
                </button>
                <button type="button" onClick={() => scrollStrip(1)} aria-label="Следующие даты" className="grid h-10 w-10 place-items-center rounded-full bg-white/70 hover:bg-white">
                  <ChevronRight size={16} />
                </button>
              </div>
            </Step>

            {/* ─── Время: полоски выкраса от утреннего голубого к вечернему пурпуру ─── */}
            <Step n="03" title="Во сколько" className="mt-10">
              {date && (
                <p className="mb-4 text-[15px] text-ink-2">
                  {humanDate(date)} · <span className="text-ink">{freeCount ? `свободно ${freeCount}` : 'свободных окон нет'}</span>
                </p>
              )}
              <div id={`${uid}-slot`} tabIndex={-1} role="radiogroup" aria-label="Время визита" className="grid grid-cols-4 gap-2 outline-none sm:grid-cols-6">
                {!slots && Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-[76px] animate-pulse rounded-[8px] bg-white/50" />)}
                {slots?.map((s, i) => {
                  const sel = s.time === time;
                  const off = s.status !== 'free';
                  const t = slots.length > 1 ? i / (slots.length - 1) : 0;
                  return (
                    <button
                      key={s.time}
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      aria-label={`${s.time}${s.status === 'busy' ? ', занято' : s.status === 'past' ? ', недоступно' : ''}`}
                      disabled={off}
                      onClick={() => {
                        setTime(s.time);
                        setErrors((e) => ({ ...e, slot: undefined }));
                      }}
                      className={`flex h-[76px] flex-col overflow-hidden rounded-[8px] bg-white text-left transition-[translate,box-shadow] duration-300 ${
                        off ? 'cursor-not-allowed opacity-45' : sel ? '-translate-y-1 shadow-[0_0_0_2.5px_var(--color-ink),0_12px_22px_-12px_rgb(12_33_61/.6)]' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      <span
                        className="block flex-1"
                        style={{
                          background: off
                            ? 'repeating-linear-gradient(135deg, #dfe7ef 0 5px, #eef3f8 5px 10px)'
                            : `color-mix(in oklab, var(--color-pink) ${Math.round(t * 100)}%, var(--color-sky-hi))`,
                        }}
                      />
                      <span className={`num block px-2 py-1.5 text-[14px] ${s.status === 'busy' ? 'text-ink-3 line-through' : ''}`}>{s.time}</span>
                    </button>
                  );
                })}
              </div>
              {errors.slot && <p className="mt-3 text-[14px] text-pink" role="alert">{errors.slot}</p>}
            </Step>
          </div>

          {/* ─── Заказ-наряд ─── */}
          <div className="relative min-w-0 lg:col-span-5">
            <span aria-hidden className="tape absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 -rotate-2" />
            <div className="relative rotate-[0.6deg] bg-white p-6 shadow-[0_24px_50px_-30px_rgb(12_33_61/.55)] sm:p-8 [clip-path:polygon(0_0,100%_0,100%_calc(100%-14px),96%_100%,91%_calc(100%-10px),85%_100%,78%_calc(100%-12px),70%_100%,62%_calc(100%-9px),53%_100%,45%_calc(100%-12px),36%_100%,28%_calc(100%-10px),19%_100%,11%_calc(100%-12px),4%_100%,0_calc(100%-10px))]">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} role="status" className="pb-4">
                    <p className="label label-pink">Принято в работу</p>
                    {done.mode === 'demo' ? (
                      <>
                        <h3 className="h3 mt-3 text-[28px]">Тестовая заявка готова</h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                          Это демо: заявка <strong className="font-semibold text-ink">не отправлена</strong> в мастерскую. В рабочей версии мастер получит её в Telegram и перезвонит.
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="h3 mt-3 text-[28px]">Заявка №{done.id} отправлена</h3>
                        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                          Окно держим за вами, пока мастер не подтвердит время. Позвоним на <span className="num whitespace-nowrap text-ink">{done.phone}</span>.
                        </p>
                        {done.telegramLink && (
                          <a href={done.telegramLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full">
                            <Send size={17} strokeWidth={1.75} /> Статус в Telegram
                          </a>
                        )}
                      </>
                    )}
                    <Ticket rows={[
                      ['Номер', done.mode === 'live' ? `№${done.id}` : done.id],
                      ['Когда', `${humanDate(done.date)}, ${done.time}`],
                      ['Работа', done.service],
                      ...(done.part ? [['Деталь', done.part] as [string, string]] : []),
                    ]} />
                    <button type="button" onClick={() => setDone(null)} className="btn btn-ghost mt-6 w-full">Новая запись</button>
                  </motion.div>
                ) : (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pb-4">
                    <div className="flex items-baseline justify-between">
                      <p className="h3 text-[22px]">Заказ-наряд</p>
                      <span className="label label-pink num">04</span>
                    </div>
                    <div className="mt-2 grid gap-1">
                      <Field id={`${uid}-name`} label="Имя" error={errors.name}>
                        <input id={`${uid}-name`} className="line-field" autoComplete="given-name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} />
                      </Field>
                      <Field id={`${uid}-phone`} label="Телефон" error={errors.phone}>
                        <input
                          id={`${uid}-phone`}
                          className="line-field num"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="+7 (900) 000-00-00"
                          value={form.phone}
                          onChange={(e) => set('phone', formatPhone(e.target.value))}
                          aria-invalid={!!errors.phone}
                          aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                        />
                      </Field>
                      <Field id={`${uid}-car`} label="Машина" error={errors.car}>
                        <input id={`${uid}-car`} className="line-field" placeholder="Kia Rio 2019" value={form.car} onChange={(e) => set('car', e.target.value)} aria-invalid={!!errors.car} aria-describedby={errors.car ? `${uid}-car-err` : undefined} />
                      </Field>
                      <Field id={`${uid}-comment`} label="Что красим" hint="необязательно">
                        <input id={`${uid}-comment`} className="line-field" placeholder="бампер и крыло" value={form.comment} onChange={(e) => set('comment', e.target.value)} />
                      </Field>
                      {/* Ловушка для спам-ботов: люди это поле не видят и не заполняют */}
                      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                        <label>Сайт<input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
                      </div>
                    </div>

                    <Ticket rows={[
                      ['Работа', svc?.title ?? '—'],
                      ['Когда', date && time ? `${humanDate(date)}, ${time}` : 'выберите дату и время'],
                    ]} />

                    <label className="mt-5 flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-ink-2">
                      <input
                        id={`${uid}-consent`}
                        type="checkbox"
                        checked={form.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                        aria-invalid={!!errors.consent}
                        className="mt-0.5 h-5 w-5 flex-none cursor-pointer appearance-none rounded-md border border-line-2 bg-transparent bg-center bg-no-repeat checked:border-pink checked:bg-pink checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M3.5%208.5l3%203%206-7%22%20fill=%22none%22%20stroke=%22white%22%20stroke-width=%221.8%22/%3E%3C/svg%3E')]"
                      />
                      <span>
                        Согласен на обработку персональных данных по{' '}
                        <a href="privacy.html" target="_blank" className="text-ink underline decoration-line-2 underline-offset-4 hover:decoration-pink">политике конфиденциальности</a>
                      </span>
                    </label>
                    {errors.consent && <p className="mt-2 text-[13px] text-pink">{errors.consent}</p>}

                    {serverError && <p className="mt-5 rounded-[12px] bg-pink-soft px-4 py-3 text-[14px]" role="alert">{serverError}</p>}

                    <button type="submit" disabled={sending} className="btn btn-primary mt-6 w-full">
                      {sending ? (
                        <>
                          <Loader2 size={18} className="animate-spin" /> Отправляем…
                        </>
                      ) : (
                        <>
                          {booking.mode === 'demo' ? 'Записаться (тест)' : 'Записаться'} <ArrowRight size={18} strokeWidth={1.75} />
                        </>
                      )}
                    </button>
                    {tgLink && (
                      <a href={tgLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-2 w-full">
                        <Send size={17} strokeWidth={1.75} /> Через Telegram
                      </a>
                    )}
                    <p className="mt-4 text-center text-[13px] text-ink-3">
                      Или позвоните: <a href={site.contacts.phoneHref} className="num text-ink-2 hover:text-ink">{site.contacts.phone}</a>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

/** Цвет выкраса для услуги */
const swatchOf = (id: string) => services.find((s) => s.id === id)?.swatch ?? 'var(--color-navy)';

/** Клякса для даты: своя форма у каждого дня, но всегда одинаковая */
function blob(seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const R = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = 40 + R() * 9;
    return [50 + Math.cos(a) * r, 54 + Math.sin(a) * r * 1.05];
  });
  // Гладкая замкнутая кривая через точки
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

function Step({ n, title, children, className = '' }: { n: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="mb-4 flex items-baseline gap-3">
        <span className="label label-pink num">{n}</span>
        <span className="h3 text-[22px]">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label flex justify-between pt-4">
        <span>{label}</span>
        {hint && <span className="normal-case tracking-normal">{hint}</span>}
      </label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-[13px] text-pink">{error}</p>}
    </div>
  );
}

/** Этикетка колеровки: итог записи моноширинным шрифтом, как на банке */
function Ticket({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-6 rounded-[6px] border-2 border-dashed border-ink/20 bg-bg/50 px-4 py-3 font-mono text-[12.5px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 py-1">
          <dt className="uppercase tracking-[0.08em] text-ink-3">{k}</dt>
          <dd className="text-right text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
