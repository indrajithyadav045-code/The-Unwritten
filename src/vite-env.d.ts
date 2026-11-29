/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_ADMIN_PASSPHRASE?: string;
  readonly VITE_BUY_ME_A_COFFEE_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_PUBLICATION_NAME?: string;
  readonly VITE_PUBLICATION_TAGLINE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
