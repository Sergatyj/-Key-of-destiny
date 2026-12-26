export interface Prices {
  reports: string;
  planner: string;
  compat: string;
}
/** Данные продавца (публичные, видны всем в регламенте). */
export const SELLER = {
  name: 'Jakub Ziemiński',
  address: 'ul. Witkowskiego 8a/5, 87-100 Toruń',
  taxId: 'NIP: 9562224790, REGON: 341510375',
  email: '', // почта для вопросов, жалоб и возвратов: добавить, как только продавец её назовёт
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
/** Продавец и контакт: почта, если указана, и всегда почтовый адрес. */
export const seller = (country: string) => {
  const address = `${SELLER.address}, ${country}`;
  return { name: SELLER.name, address, taxId: SELLER.taxId, contact: SELLER.email ? `${SELLER.email}; ${address}` : address, form: [SELLER.name, address, SELLER.email].filter(Boolean).join(', ') };
};
