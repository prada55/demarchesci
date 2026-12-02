/** Formatages en français (Côte d'Ivoire). */
const LOCALE = 'fr-CI';

/** « 2026-11-30 » → « 30 novembre 2026 ». */
export function formaterDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

/** 25000 → « 25 000 F CFA ». */
export function formaterMontantXOF(montant: number): string {
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'XOF' }).format(montant);
}
