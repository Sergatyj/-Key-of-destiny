# Код судьбы · Prediction & Destiny

Сервис персональных документов по дате рождения (методика **Сюцай**), генерация — **Claude**.

| Товар | Цена | Что получает клиент |
|---|---|---|
| Разборы | 5 € | 2 разбора: «для себя» (прогноз на год) или «для ребёнка» (таланты, что развивать) |
| Планер «Маршрут к цели» | 9,90 € | Персональный план на год методом обратного планирования, PDF на 17 страниц для печати |

Страницы: `/` — главная и бесплатный калькулятор, `/plan` — лонгрид и продажа планера, `/success` — куда Stripe возвращает после оплаты.

## Запуск на Vercel

1. vercel.com → **Add New → Project** → импортировать репозиторий (Framework: Vite).
2. **Settings → Environment Variables** — переменные из `.env.example`.
3. Deploy. После изменения переменных — **Redeploy**.

## Stripe

1. **Ограниченный ключ:** Developers → API keys → **Create restricted key**. Права: *Checkout Sessions — Read*, *PaymentIntents — Write*, всё остальное — *None*. Этот ключ → `STRIPE_SECRET_KEY` в Vercel.
2. **Две Payment Links** (5 € и 9,90 €). В каждой: After payment → *Redirect customers to your website*:
   ```
   https://ВАШ-САЙТ/success?session_id={CHECKOUT_SESSION_ID}
   ```
   Одна и та же ссылка для обоих товаров — сервис сам определит, что куплено.
3. ID ссылок (`plink_…`, видно в адресе страницы ссылки в Dashboard) → `STRIPE_PAYMENT_LINK_ID` и `STRIPE_PLANNER_LINK_ID`.

## Защита

- Секретные ключи только на сервере (Vercel Functions), в браузер не попадают; в репозитории ключей нет.
- Оплата проверяется на сервере по Stripe; счётчики использований — в metadata платежа; ограниченный ключ Stripe.
- Документы подписаны HMAC (`REPORT_SIGNING_SECRET`) с истечением срока — нельзя подделать PDF/письмо.
- Ограничение частоты запросов по IP, защита от параллельных запросов на одну оплату, проверка Origin (CSRF).
- Заголовки: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy no-referrer, Permissions-Policy.
- Ввод пользователя очищается и ограничен по длине; в промпте Claude помечен как данные (защита от prompt injection).
- ID оплаты удаляется из адресной строки; демо-режим в продакшене выключен принудительно.
- Рекомендуется: Vercel Firewall (Rate limiting + Bot protection), лимит расходов в Anthropic Console, 2FA в Stripe/Vercel/GitHub/Anthropic.

## Локальная разработка

```bash
npm install
cp .env.example .env.local   # DEMO_MODE=true — проверка без оплаты
npm run dev                  # http://localhost:3000; демо: /success?session_id=demo или demo-planner
npm test
```
