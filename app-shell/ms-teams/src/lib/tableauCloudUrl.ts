/**
 * Browser helpers for Tableau URL parsing + import.meta env wiring.
 */

export type {
  ParsedTableauCloudView,
  TableauEmbedEnvOptions,
  TableauUnfurlPreview,
} from './tableauCloudCore'

export {
  appendTableauEmbedTokens,
  hostsAllowedForTableau,
  parseTableauCloudViewUrlWithEnv,
  previewFromParsedCloud,
  previewFromPrototypeUrl,
  tableauEnvFromProcessEnv,
} from './tableauCloudCore'

import {
  parseTableauCloudViewUrlWithEnv,
  type TableauEmbedEnvOptions,
} from './tableauCloudCore'

export function envFromImportMeta(): TableauEmbedEnvOptions {
  return {
    viteTableauAllowedHosts: import.meta.env.VITE_TABLEAU_ALLOWED_HOSTS,
    viteTableauEmbedEnabled: import.meta.env.VITE_TABLEAU_EMBED_ENABLED,
    viteTableauTrustCloudHosts: import.meta.env.VITE_TABLEAU_TRUST_CLOUD_HOSTS,
  }
}

export function isTableauEmbedEnabled(): boolean {
  return import.meta.env.VITE_TABLEAU_EMBED_ENABLED === 'true'
}

/** Client bundle: uses Vite env for host allowlist. */
export function parseTableauCloudViewUrl(urlString: string): import('./tableauCloudCore').ParsedTableauCloudView | null {
  return parseTableauCloudViewUrlWithEnv(urlString, envFromImportMeta())
}
