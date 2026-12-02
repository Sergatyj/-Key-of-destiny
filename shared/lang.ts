// Языки сервиса. Русский — по умолчанию.
export type Lang = 'ru' | 'uk';
export const LANGS: Lang[] = ['ru', 'uk'];
export const isLang = (v: unknown): v is Lang => v === 'ru' || v === 'uk';
export const toLang = (v: unknown): Lang => (isLang(v) ? v : 'ru');
