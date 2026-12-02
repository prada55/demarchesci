/**
 * Alertes non bloquantes (ex. : vérification de plus de six mois).
 * Affichées dans la console et, en CI GitHub, sous forme d'annotation.
 */
const dejaEmises = new Set<string>();

export function alerter(message: string): void {
  if (dejaEmises.has(message)) return;
  dejaEmises.add(message);
  console.warn(`[DémarchesCI] ALERTE : ${message}`);
  if (process.env.GITHUB_ACTIONS === 'true') {
    console.log(`::warning title=DémarchesCI – nouvelle vérification requise::${message}`);
  }
}
