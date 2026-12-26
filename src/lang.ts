// Определение языка по устройству + ручной переключатель RU / UA / PL.
import { useSyncExternalStore } from 'react';
import { isLang, type Lang } from '../shared/lang';

const KEY = 'kod.lang';

/** Язык устройства: первый из списка языков браузера, который мы поддерживаем; иначе русский. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* ignore */
  }
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'ru']).map((l) => l.toLowerCase());
  for (const l of list) {
    if (l.startsWith('uk')) return 'uk';
    if (l.startsWith('pl')) return 'pl';
    if (l.startsWith('ru')) return 'ru';
  }
  return 'ru';
}

let current: Lang = detectLang();
const subs = new Set<() => void>();

const TITLES: Record<Lang, string> = {
  ru: 'Код судьбы — разбор по дате рождения по методике Сюцай · прогноз на 2027',
  uk: 'Код долі — розбір за датою народження за методикою Сюцай · прогноз на 2027',
  pl: 'Kod przeznaczenia — analiza daty urodzenia metodą Syucai · prognoza na 2027',
};

function apply(l: Lang) {
  document.documentElement.lang = l;
  document.title = TITLES[l];
}
apply(current);

export function setLang(l: Lang) {
  current = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* ignore */
  }
  apply(l);
  subs.forEach((f) => f());
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
  );
}

export const getLang = () => current;

/** Выбор строки по языку: tr(lang, 'русский', 'українська', 'polski'). */
export const tr = (l: Lang, ru: string, uk: string, pl: string) => (l === 'uk' ? uk : l === 'pl' ? pl : ru);
