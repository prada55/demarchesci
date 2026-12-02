/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** URL du projet Supabase (intégration future, optionnelle). */
  readonly PUBLIC_SUPABASE_URL?: string;
  /** Clé publique « anon » Supabase (intégration future, optionnelle). */
  readonly PUBLIC_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
