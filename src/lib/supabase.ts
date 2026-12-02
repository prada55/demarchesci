/**
 * Préparation de l'intégration Supabase — AUCUNE connexion n'est établie ici.
 *
 * Ce module se contente de lire la configuration publique. Le client Supabase
 * (`@supabase/supabase-js`) sera ajouté lors d'une phase ultérieure.
 */
export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = import.meta.env.PUBLIC_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
