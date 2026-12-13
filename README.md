# Свежий слой — демо-сайт малярной мастерской

Одностраничный сайт: React 19 + TypeScript + Vite + Tailwind 4 + Motion + Lenis.
Светло-голубая палитра с розовым; «малярная» концепция: подтёки краски, линии из баллончика,
малярный скотч на метках, примерочная цвета с покраской машины, срез слоёв покрытия.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в dist/
```

## Всё, что меняется под мастерскую, — в папке `brand/`

| Что | Файл |
|---|---|
| Название, телефон, мессенджеры, адрес, меню, SEO, пометки «демо» (`demo: false` — убрать) | `brand/site.ts` |
| Цвета и шрифты | `brand/theme.css` |
| Услуги | `brand/services.ts` |
| Прайс-лист | `brand/prices.ts` |
| Детали и палитра для «Подбора цвета» | `brand/parts.ts` |
| Цифры и обещания | `brand/advantages.ts` |
| Портфолио и «до/после» | `brand/portfolio.ts` |
| Расписание записи | `brand/schedule.ts` |
| Тексты Telegram-ботов (на будущее) | `brand/bots.ts` |
| Подписи к фото | `brand/media.ts` |

Сейчас всё — заглушки: название, адрес, телефон, цены и фото (Pexels, помечены как демо).

### Фото мастера

1. Положить файл в `photos-src/<ключ>.jpg` (ключи — в `brand/media.ts`).
2. `npm run photos -- --local` — сделает AVIF/WebP трёх размеров в общем светлом грейде.

## Запись

Как в демо «Кузовной цех»: `src/lib/booking/`. Пока бота и сервера нет — демо-режим (заявка никуда не уходит,
на сайте это написано). Когда подключим бота: тот же сервер (Cloudflare Worker + Neon), сборка с
`VITE_BOOKING_MODE=api` и `VITE_API_URL=…`, имя клиентского бота — в `brand/site.ts` (`clientBot`).

## Деплой

GitHub Pages: `.github/workflows/pages.yml` собирает и выкладывает сайт при пуше в `main`.
Один раз в репозитории: Settings → Pages → Source: **GitHub Actions**.
