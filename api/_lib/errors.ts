// Польские тексты ошибок API. Язык приходит в заголовке X-Lang; неизвестная строка остаётся как есть.
const PL: Record<string, string> = {
  'Оплата не настроена': 'Płatność nie jest skonfigurowana',
  'Платёж не найден': 'Nie znaleziono płatności',
  'Не удалось проверить оплату, попробуйте через минуту': 'Nie udało się sprawdzić płatności, spróbuj za minutę',
  'Неверный идентификатор оплаты': 'Nieprawidłowy identyfikator płatności',
  'Оплата ещё не подтверждена': 'Płatność nie została jeszcze potwierdzona',
  'Этот платёж не относится к сервису «Код судьбы»': 'Ta płatność nie dotyczy serwisu „Kod przeznaczenia”',
  'Платёж не завершён': 'Płatność nie została zakończona',
  'Доступ по этой оплате закрыт': 'Dostęp w ramach tej płatności został zamknięty',
  'Разбор уже готовится — дождитесь результата': 'Analiza jest już przygotowywana — poczekaj na wynik',
  'Сервис настраивается. Разбор не списан — попробуйте позже.': 'Serwis jest w trakcie konfiguracji. Analiza nie została wykorzystana — spróbuj później.',
  'Документ не найден. Обновите страницу.': 'Nie znaleziono dokumentu. Odśwież stronę.',
  'Укажите имя': 'Podaj imię',
  'Укажите корректную дату рождения': 'Podaj poprawną datę urodzenia',
  'Выберите сферу цели': 'Wybierz obszar celu',
  'Опишите цель подробнее': 'Opisz cel dokładniej',
  'Эта оплата — за планер, а не за разборы': 'Ta płatność dotyczy planera, a nie analiz',
  'Все разборы по этой оплате уже использованы': 'Wszystkie analizy w ramach tej płatności zostały wykorzystane',
  'Эта оплата — за разборы, а не за планер': 'Ta płatność dotyczy analiz, a nie planera',
  'Планер по этой оплате уже создан': 'Planer w ramach tej płatności został już przygotowany',
  'Сервис временно перегружен. Планер не списан — попробуйте через минуту.': 'Serwis jest chwilowo przeciążony. Planer nie został wykorzystany — spróbuj za minutę.',
  'Слишком много запросов. Подождите минуту.': 'Zbyt wiele zapytań. Poczekaj minutę.',
  'Внутренняя ошибка. Попробуйте ещё раз.': 'Błąd wewnętrzny. Spróbuj ponownie.',
  'Запрос отклонён': 'Żądanie odrzucone',
};

export const errorText = (s: string, lang: unknown): string => (lang === 'pl' ? (PL[s] ?? s) : s);
