/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AGENT_BASE_URL?: string
  /** When `true`, load `<TableauViz>` embeds for allowlisted Tableau Cloud URLs. */
  readonly VITE_TABLEAU_EMBED_ENABLED?: string
  /** Comma-separated hostname allowlist (optional `*.suffix.com`). Empty + embed on → trust `*.online.tableau.com` unless `VITE_TABLEAU_TRUST_CLOUD_HOSTS=false`. */
  readonly VITE_TABLEAU_ALLOWED_HOSTS?: string
  /** Default `true` implicit trust — set to `false` to require `VITE_TABLEAU_ALLOWED_HOSTS`. */
  readonly VITE_TABLEAU_TRUST_CLOUD_HOSTS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
