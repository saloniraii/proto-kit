/**
 * Pure Tableau Cloud / Server “view” URL parsing — safe in browser and Node (Vite middleware).
 */

/** Default: Tableau Cloud pods (*.online.tableau.com) when allowlist is empty but embed mode is on. */
const CLOUD_SUFFIX = '.online.tableau.com'

export type ParsedTableauCloudView = {
  kind: 'viz' | 'dashboard'
  canonicalUrl: string
  embedSrc: string
  siteSlug: string
  workbookSlug: string
  viewSlug: string
  hostname: string
}

function slugToDisplayTitle(slug: string): string {
  const decoded = decodeURIComponent(slug).replace(/\+/g, ' ')
  return decoded
    .split(/[-_/]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

export type TableauEmbedEnvOptions = {
  viteTableauAllowedHosts?: string
  viteTableauEmbedEnabled?: string
  viteTableauTrustCloudHosts?: string
}

/** Map process.env / loadEnv keys into TableauEmbedEnvOptions (Vite middleware). */
export function tableauEnvFromProcessEnv(env: Record<string, string | undefined>): TableauEmbedEnvOptions {
  return {
    viteTableauAllowedHosts: env.VITE_TABLEAU_ALLOWED_HOSTS,
    viteTableauEmbedEnabled: env.VITE_TABLEAU_EMBED_ENABLED,
    viteTableauTrustCloudHosts: env.VITE_TABLEAU_TRUST_CLOUD_HOSTS,
  }
}

export function hostsAllowedForTableau(hostname: string, env: TableauEmbedEnvOptions): boolean {
  const h = hostname.toLowerCase()
  const raw = env.viteTableauAllowedHosts ?? ''
  const listed = raw
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean)
  if (listed.length > 0) {
    return listed.some((allowed) => {
      if (allowed.startsWith('*.')) {
        const rest = allowed.slice(2)
        return h === rest || h.endsWith(`.${rest}`)
      }
      return h === allowed
    })
  }
  if (env.viteTableauEmbedEnabled === 'true' && env.viteTableauTrustCloudHosts !== 'false') {
    return h.endsWith(CLOUD_SUFFIX) || h === 'public.tableau.com'
  }
  return false
}

const RE_T_VIEWS = /\/t\/([^/]+)\/views\/([^/]+)\/([^/?#]+)/
const RE_HASH_SITE_VIEWS = /\/site\/([^/]+)\/views\/([^/]+)\/([^/?#]+)/

function extractViewsPath(url: URL): string | null {
  const path = url.pathname
  let m = path.match(RE_T_VIEWS)
  if (m) return `t:${m[1]}:${m[2]}:${m[3]}`
  if (url.hash && RE_HASH_SITE_VIEWS.test(url.hash)) {
    m = url.hash.match(RE_HASH_SITE_VIEWS)
    if (m) return `site:${m[1]}:${m[2]}:${m[3]}`
  }
  return null
}

function viewsPathToSiteAndEmbeds(vp: string): { site: string; wb: string; view: string; pathPrefix: string } | null {
  const parts = vp.split(':')
  if (parts[0] === 't' && parts.length === 4) {
    const [, site, wb, view] = parts
    return {
      site,
      wb,
      view,
      pathPrefix: `/t/${encodeURIComponent(site)}/views/${encodeURIComponent(wb)}/${encodeURIComponent(view)}`,
    }
  }
  if (parts[0] === 'site' && parts.length === 4) {
    const [, site, wb, view] = parts
    return {
      site,
      wb,
      view,
      pathPrefix: `/t/${encodeURIComponent(site)}/views/${encodeURIComponent(wb)}/${encodeURIComponent(view)}`,
    }
  }
  return null
}

function inferKind(workbookSlug: string, viewSlug: string): 'viz' | 'dashboard' {
  if (workbookSlug.toLowerCase() === viewSlug.toLowerCase()) return 'dashboard'
  if (/dashboard/i.test(viewSlug) || /dashboard/i.test(workbookSlug)) return 'dashboard'
  return 'viz'
}

export function appendTableauEmbedTokens(canonicalWithoutEmbed: string): string {
  if (/[?:]embed=y/i.test(canonicalWithoutEmbed)) return canonicalWithoutEmbed
  return `${canonicalWithoutEmbed}?:embed=y&:showVizHome=no&:toolbar=bottom`
}

export function parseTableauCloudViewUrlWithEnv(
  urlString: string,
  env: TableauEmbedEnvOptions,
): ParsedTableauCloudView | null {
  let url: URL
  try {
    url = new URL(urlString.trim())
  } catch {
    return null
  }
  if (!hostsAllowedForTableau(url.hostname, env)) return null
  const vp = extractViewsPath(url)
  if (!vp) return null
  const parsed = viewsPathToSiteAndEmbeds(vp)
  if (!parsed) return null

  const canonicalUrl = `${url.origin}${parsed.pathPrefix}`
  const embedSrc = appendTableauEmbedTokens(canonicalUrl)
  const kind = inferKind(parsed.wb, parsed.view)

  return {
    kind,
    canonicalUrl,
    embedSrc,
    siteSlug: parsed.site,
    workbookSlug: parsed.wb,
    viewSlug: parsed.view,
    hostname: url.hostname,
  }
}

export type TableauUnfurlPreview = {
  title: string
  subtitle: string
  thumbnailUrl?: string | null
  workbook?: string
  view?: string
}

export function previewFromParsedCloud(p: ParsedTableauCloudView): TableauUnfurlPreview {
  const title = slugToDisplayTitle(p.workbookSlug)
  const subtitle = `${p.siteSlug} · ${slugToDisplayTitle(p.viewSlug)}`
  return {
    title,
    subtitle,
    thumbnailUrl: null,
    workbook: p.workbookSlug,
    view: p.viewSlug,
  }
}

const PROTOTYPE_TITLE = /tableau\.next\/(metric|dashboard|viz)\/([^/?#]+)/i

export function previewFromPrototypeUrl(urlString: string): TableauUnfurlPreview | null {
  const m = urlString.match(PROTOTYPE_TITLE)
  if (!m) return null
  const kind = m[1].toLowerCase()
  const slug = m[2]
  const title = slugToDisplayTitle(slug)
  if (kind === 'metric') return { title, subtitle: 'Last 24 Hours, Pacific Northwest', thumbnailUrl: null }
  if (kind === 'dashboard') return { title: `${title} (Dashboard)`, subtitle: `Dashboard · ${title}`, thumbnailUrl: null }
  return { title: `${title} (Viz)`, subtitle: `Visualization · ${title}`, thumbnailUrl: null }
}
