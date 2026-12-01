# Код судьбы · Prediction & Destiny

Сервис персональных разборов по дате рождения по методике **Сюцай**: прогноз на год, разбор для взрослых и для детей.
Оплата: **5 € = 2 разбора** через Stripe. Разбор можно посмотреть на экране, скачать PDF, распечатать, скопировать или отправить на почту.

- Фронтенд: React + Vite, мобильная вёрстка, анимированный фон («матрица» из рун и цифр), вращающаяся печать.
- Сервер: Vercel Functions в папке `api/` — проверка оплаты Stripe, генерация разбора (Gemini), PDF (pdfmake), письма (Resend).
- База данных не нужна: счётчик использованных разборов хранится в metadata платежа в Stripe.

## Как это работает

1. Человек нажимает «Получить разбор» → Stripe Payment Link (5 €).
2. После оплаты Stripe возвращает его на `https://ВАШ-САЙТ/success?session_id={CHECKOUT_SESSION_ID}`.
3. Сервер проверяет оплату и даёт 2 разбора («для себя» или «для ребёнка»).
4. Если ИИ недоступен, выдаётся базовый разбор по таблицам трактовок (разбор не теряется).

## Запуск на Vercel

1. vercel.com → **Add New → Project** → импортировать этот репозиторий (Framework: Vite, остальное по умолчанию).
2. **Settings → Environment Variables** — добавить переменные из `.env.example` (минимум `STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `VITE_STRIPE_PAYMENT_LINK`; для почты — `RESEND_API_KEY` и `EMAIL_FROM`).
3. Deploy. После изменения переменных — **Redeploy**.

## Настройка Stripe Payment Link

Products → Payment Links → ваша ссылка → **After payment** → *Don't show confirmation page* → *Redirect customers to your website*:

```
https://ВАШ-САЙТ/success?session_id={CHECKOUT_SESSION_ID}
```

`{CHECKOUT_SESSION_ID}` вписывается буквально — Stripe сам подставит номер платежа.

## Локальная разработка

```bash
npm install
cp .env.example .env.local   # для проверки без оплаты: DEMO_MODE=true
npm run dev                  # http://localhost:3000, демо: /success?session_id=demo
npm test                     # проверка расчётов
```

После замены шрифтов в `assets/` выполните `npm run fonts`.
