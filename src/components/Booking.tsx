import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Loader2, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { partById } from '@brand/parts';
import { schedule } from '@brand/schedule';
import { bookingServices } from '@brand/services';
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

  return (
    <section id="booking" aria-labelledby="booking-title" className="relative bg-sky-soft py-24 md:py-28">
      <div className="wrap">
        <SectionHead
          label="Онлайн-запись"
          id="booking-title"
          title="Запишитесь на осмотр"
          aside="Полчаса: посмотрим машину, подберём цвет и назовём цену. Бесплатно."
        />

        {site.demo && booking.mode === 'demo' && (
          <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] bg-white/60 px-5 py-3 text-[14px] text-ink-2">
            <span className="demo-tag">Тестовый режим</span>
            Заявки пока никуда не отправляются.
          </div>
        )}

        <form id="booking-form" onSubmit={submit} noValidate className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* ─── Шаг 1–3: услуга, дата, время ─── */}
          <div className="card min-w-0 p-5 sm:p-8 lg:col-span-7 lg:p-10">
            <Step n="01" title="Услуга">
              <div className="relative">
                <label htmlFor={`${uid}-service`} className="sr-only">Услуга</label>
                <select id={`${uid}-service`} className="field pr-10 text-[16px] font-semibold" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  {bookingServices.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
                <ChevronDown size={18} strokeWidth={1.5} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
              </div>
              {partId && partById[partId] && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="label">Деталь</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-pink-soft py-1 pl-3 pr-1 text-[14px]">
                    {partById[partId].title}
                    <button type="button" aria-label="Убрать деталь" onClick={() => setPartId(undefined)} className="grid h-8 w-8 place-items-center text-ink-2 hover:text-ink">
                      <X size={14} />
                    </button>
                  </span>
                </div>
              )}
            </Step>

            <Step n="02" title="Дата" className="mt-10">
              <div className="relative">
                <div ref={stripRef} className="scrollbar-none flex snap-x gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label="Дата визита">
                  {days.length === 0 &&
                    Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-[92px] w-[72px] flex-none animate-pulse rounded-[18px] bg-bg" />)}
                  {days.map((d) => {
                    const sel = d.date === date;
                    const disabled = !d.open || d.free === 0;
                    const day = fromISODate(d.date);
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="radio"
                        aria-checked={sel}
                        aria-label={`${humanDate(d.date)}${disabled ? ', нет свободных окон' : `, свободно ${d.free}`}`}
                        disabled={disabled}
                        onClick={() => setDate(d.date)}
                        className={`flex h-[92px] w-[72px] flex-none snap-start flex-col rounded-[18px] items-center justify-center gap-1 border transition-colors ${
                          sel
                            ? 'border-pink bg-pink text-white'
                            : disabled
                              ? 'cursor-not-allowed border-transparent bg-bg/60 text-ink-3/60'
                              : 'border-line bg-surface-2 hover:border-pink'
                        }`}
                      >
                        <span className={`label text-[10.5px] ${sel ? 'text-white' : ''}`}>{weekdayShort(d.date)}</span>
                        <span className="num text-[24px] leading-none">{day.getDate()}</span>
                        <span className={`text-[11px] ${sel ? 'text-white' : 'text-ink-3'}`}>
                          {!d.open ? 'выходной' : d.free === 0 ? 'занято' : monthShort(d.date)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 hidden justify-end gap-2 sm:flex">
                  <button type="button" onClick={() => scrollStrip(-1)} aria-label="Предыдущие даты" className="grid h-11 w-11 place-items-center rounded-full bg-bg hover:bg-pink-soft">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" onClick={() => scrollStrip(1)} aria-label="Следующие даты" className="grid h-11 w-11 place-items-center rounded-full bg-bg hover:bg-pink-soft">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </Step>

            <Step
              n="03"
              title="Время"
              className="mt-8"
              aside={
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  <Key className="border-line-2" label="свободно" />
                  <Key className="border-line bg-[repeating-linear-gradient(135deg,transparent_0_3px,color-mix(in_srgb,var(--color-ink)_12%,transparent)_3px_4px)]" label="занято" />
                  <Key className="border-pink bg-pink" label="выбрано" />
                </span>
              }
            >
              {date && <p className="mb-4 text-[15px] text-ink-2">
                {humanDate(date)} · <span className="text-ink">{freeCount ? `свободно ${freeCount}` : 'свободных окон нет'}</span>
              </p>}
              <div id={`${uid}-slot`} tabIndex={-1} role="radiogroup" aria-label="Время визита" className="grid grid-cols-3 gap-2 outline-none sm:grid-cols-4 md:grid-cols-6">
                {!slots &&
                  Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-full bg-bg" />)}
                {slots?.map((s) => {
                  const sel = s.time === time;
                  const off = s.status !== 'free';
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
                      className={`num h-12 rounded-full border text-[15px] transition-colors ${
                        sel
                          ? 'border-pink bg-pink text-white'
                          : s.status === 'busy'
                            ? 'cursor-not-allowed border-transparent bg-[repeating-linear-gradient(135deg,transparent_0_5px,color-mix(in_srgb,var(--color-ink)_7%,transparent)_5px_6px)] text-ink-3/70 line-through'
                            : s.status === 'past'
                              ? 'cursor-not-allowed border-line/60 text-ink-3/40'
                              : 'border-line bg-surface-2 hover:border-pink hover:text-pink'
                      }`}
                    >
                      {s.time}
                    </button>
                  );
                })}
              </div>
              {errors.slot && <p className="mt-3 text-[14px] text-pink" role="alert">{errors.slot}</p>}
            </Step>
          </div>

          {/* ─── Шаг 4: контакты ─── */}
          <div className="card relative min-w-0 p-5 sm:p-8 lg:col-span-5 lg:p-10">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} role="status">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-pink-soft text-pink">
                    <Check size={24} strokeWidth={1.5} />
                  </span>
                  {done.mode === 'demo' ? (
                    <>
                      <h3 className="h3 mt-8 text-[30px]">Тестовая заявка сформирована</h3>
                      <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
                        Это демо-режим: заявка <strong className="font-medium text-ink">не отправлена</strong> в мастерскую. Окно отмечено занятым только в вашем браузере. В рабочей версии мастер получит заявку в Telegram и перезвонит.
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="h3 mt-8 text-[30px]">Заявка №{done.id} отправлена</h3>
                      <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
                        Это ещё <strong className="font-medium text-ink">не подтверждённая запись</strong>: окно держим за вами, пока мастер не подтвердит время. Мы позвоним на номер <span className="num whitespace-nowrap text-ink">{done.phone}</span>.
                      </p>
                      {done.telegramLink && (
                        <>
                          <a href={done.telegramLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full">
                            <Send size={17} strokeWidth={1.75} /> Получать статус в Telegram
                          </a>
                          <p className="mt-3 text-[13px] text-ink-3">Подтверждение придёт в Telegram, как только мастер его нажмёт.</p>
                        </>
                      )}
                    </>
                  )}
                  <dl className="mt-8 border-t border-line text-[15px]">
                    <Row k="Номер" v={done.mode === 'live' ? `№${done.id}` : done.id} mono />
                    <Row k="Когда" v={`${humanDate(done.date)}, ${done.time}`} />
                    <Row k="Услуга" v={done.service} />
                    {done.part && <Row k="Деталь" v={done.part} />}
                  </dl>
                  <button type="button" onClick={() => setDone(null)} className="btn btn-ghost mt-8 w-full">
                    Новая запись
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Step n="04" title="Контакты">
                    <div className="grid gap-2">
                      <Field id={`${uid}-name`} label="Имя" error={errors.name}>
                        <input id={`${uid}-name`} className="field" autoComplete="given-name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} />
                      </Field>
                      <Field id={`${uid}-phone`} label="Телефон" error={errors.phone}>
                        <input
                          id={`${uid}-phone`}
                          className="field num"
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
                      <Field id={`${uid}-car`} label="Марка и модель" error={errors.car}>
                        <input id={`${uid}-car`} className="field" placeholder="Например, Kia Rio 2019" value={form.car} onChange={(e) => set('car', e.target.value)} aria-invalid={!!errors.car} aria-describedby={errors.car ? `${uid}-car-err` : undefined} />
                      </Field>
                      <Field id={`${uid}-comment`} label="Что красим" hint="необязательно">
                        <input id={`${uid}-comment`} className="field" placeholder="Например: бампер и крыло" value={form.comment} onChange={(e) => set('comment', e.target.value)} />
                      </Field>
                      {/* Ловушка для спам-ботов: люди это поле не видят и не заполняют */}
                      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                        <label>Сайт<input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
                      </div>
                    </div>

                    <label className="mt-6 flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-ink-2">
                      <input
                        id={`${uid}-consent`}
                        type="checkbox"
                        checked={form.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                        aria-invalid={!!errors.consent}
                        className="mt-0.5 h-5 w-5 flex-none cursor-pointer appearance-none rounded-md border border-line-2 bg-transparent bg-center bg-no-repeat checked:border-pink checked:bg-pink checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M3.5%208.5l3%203%206-7%22%20fill=%22none%22%20stroke=%22white%22%20stroke-width=%221.8%22/%3E%3C/svg%3E')]"
                      />
                      <span>
                        Согласен на обработку персональных данных согласно{' '}
                        <a href="privacy.html" target="_blank" className="text-ink underline decoration-line-2 underline-offset-4 hover:decoration-pink">
                          политике конфиденциальности
                        </a>
                      </span>
                    </label>
                    {errors.consent && <p className="mt-2 text-[13px] text-pink">{errors.consent}</p>}

                    {/* Итог */}
                    <div className="mt-8 border-t border-line pt-5">
                      <p className="label">Ваша запись</p>
                      <p className="mt-2 text-[16px]">
                        {date && time ? (
                          <>
                            <span className="text-ink">{humanDate(date)}, {time}</span>
                            <span className="text-ink-2"> · {bookingServices.find((s) => s.id === serviceId)?.title}</span>
                          </>
                        ) : (
                          <span className="text-ink-3">Выберите дату и время</span>
                        )}
                      </p>
                    </div>

                    {serverError && (
                      <p className="mt-5 rounded-[14px] bg-pink-soft px-4 py-3 text-[14px]" role="alert">
                        {serverError}
                      </p>
                    )}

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
                      <a href={tgLink} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-3 w-full">
                        <Send size={17} strokeWidth={1.75} /> Записаться через Telegram
                      </a>
                    )}
                    <p className="mt-4 text-center text-[13px] text-ink-3">
                      Или позвоните: <a href={site.contacts.phoneHref} className="num text-ink-2 hover:text-ink">{site.contacts.phone}</a>
                    </p>
                  </Step>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </section>
  );
}

function Step({ n, title, children, className = '', aside }: { n: string; title: string; children: React.ReactNode; className?: string; aside?: React.ReactNode }) {
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <span className="label label-pink num">{n}</span>
          <span className="h3 text-[20px]">{title}</span>
        </span>
        {aside}
      </legend>
      {children}
    </fieldset>
  );
}

function Key({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded-full border ${className}`} aria-hidden />
      <span className="label text-[10.5px]">{label}</span>
    </span>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label flex justify-between pt-3">
        <span>{label}</span>
        {hint && <span className="normal-case tracking-normal">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-2 text-[13px] text-pink">
          {error}
        </p>
      )}
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-6 border-b border-line py-3">
      <dt className="text-ink-3">{k}</dt>
      <dd className={`text-right ${mono ? 'num' : ''}`}>{v}</dd>
    </div>
  );
}
