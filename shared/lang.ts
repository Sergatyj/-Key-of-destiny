// Языки сервиса. Русский — по умолчанию.
export type Lang = 'ru' | 'uk' | 'pl';
export const LANGS: Lang[] = ['ru', 'uk', 'pl'];
export const isLang = (v: unknown): v is Lang => v === 'ru' || v === 'uk' || v === 'pl';
export const toLang = (v: unknown): Lang => (isLang(v) ? v : 'ru');
