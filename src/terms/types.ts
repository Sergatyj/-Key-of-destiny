export interface Prices {
  reports: string;
  planner: string;
  compat: string;
}
/** Данные продавца. Обязательны по закону: без них регламент публиковать нельзя. */
export const SELLER = {
  name: '', // имя и фамилия или название фирмы, как в регистрации
  address: '', // адрес для писем
  taxId: '', // NIP / REGON; если фирмы нет — оставить пустым
  email: '', // почта для вопросов, жалоб и возвратов
};
export const EFFECTIVE = '26.12.2026';

export interface TermsSection {
  title: string;
  items: string[];
}
export interface TermsDoc {
  title: string;
  lead: string;
  sections: TermsSection[];
  form: { title: string; hint: string; lines: string[] };
  print: string;
  back: string;
}
const gap = (s: string) => s || '[…]';
export const seller = () => ({ name: gap(SELLER.name), address: gap(SELLER.address), taxId: SELLER.taxId, email: gap(SELLER.email) });
export const sellerReady = () => Boolean(SELLER.name && SELLER.address && SELLER.email);
