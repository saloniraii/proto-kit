/**
 * Tableau Next link unfurl — Teams + Adaptive Card patterns
 * (https://learn.microsoft.com/en-us/microsoftteams/platform/task-modules-and-cards/cards/design-effective-cards)
 *
 * Prototype host (slug-based):
 *   https://tableau.next/metric/escalation-rate
 *
 * Real Tableau Cloud (allowlisted hosts + /t/{site}/views/{wb}/{view}):
 *   https://10ax.online.tableau.com/t/sales/views/Superstore/Overview
 */

import { parseTableauCloudViewUrl } from '../lib/tableauCloudUrl'

export type TableauUnfurlKind = 'metric' | 'dashboard' | 'viz'

export type TableauUnfurlSource = 'prototype' | 'tableau_cloud'

export type TableauUnfurl = {
  kind: TableauUnfurlKind
  /** Canonical https URL for Open link */
  url: string
  /** Path slug after kind (prototype), or workbook/view for cloud */
  slug: string
  /** Embedding API `src` when cloud + embed enabled */
  embedSrc?: string
  source: TableauUnfurlSource
}

/** Capturing group = full URL (for String.split / linkify). Always build with `new RegExp(..., 'gi')` — never share one global `/g` instance. */
export const TABLEAU_URL_PART_PATTERN =
  '((?:https?:\\/\\/)?(?:www\\.)?tableau\\.next\\/(?:metric|dashboard|viz)\\/[a-zA-Z0-9-]+(?:\\?[^\\s]*)?)'

const TABLEAU_PARSE_PATTERN =
  '(?:https?:\\/\\/)?(?:www\\.)?tableau\\.next\\/(metric|dashboard|viz)\\/([a-zA-Z0-9-]+)(?:\\?[^\\s]*)?'

function stripInvisible(s: string) {
  return s.replace(/[\u200B-\u200D\uFEFF]/g, '')
}

function parsePrototypeUnfurl(t: string): TableauUnfurl | null {
  const m = t.match(new RegExp(TABLEAU_PARSE_PATTERN, 'i'))
  if (!m) return null
  const kind = m[1].toLowerCase() as TableauUnfurlKind
  const slug = m[2]
  const url = `https://tableau.next/${kind}/${slug}`
  return { kind, url, slug, source: 'prototype' }
}

function parseCloudUnfurlInText(t: string): TableauUnfurl | null {
  const re = /\bhttps?:\/\/[^\s<>"']+/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(t)) !== null) {
    const cloud = parseTableauCloudViewUrl(m[0])
    if (cloud) {
      return {
        kind: cloud.kind === 'dashboard' ? 'dashboard' : 'viz',
        url: cloud.canonicalUrl,
        slug: `${cloud.workbookSlug}/${cloud.viewSlug}`,
        embedSrc: cloud.embedSrc,
        source: 'tableau_cloud',
      }
    }
  }
  return null
}

/** First Tableau-style URL in document order (prototype host or allowlisted cloud view URL). */
export function findFirstTableauUrl(text: string): string | null {
  const t = stripInvisible(text)
  const proto = t.match(new RegExp(TABLEAU_PARSE_PATTERN, 'i'))
  if (proto) {
    const kind = proto[1].toLowerCase()
    const slug = proto[2]
    return `https://tableau.next/${kind}/${slug}`
  }
  const re = /\bhttps?:\/\/[^\s<>"']+/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(t)) !== null) {
    if (parseTableauCloudViewUrl(m[0])) return m[0]
  }
  return null
}

/**
 * Split message body for linkify: prototype tableau.next segments + allowlisted Tableau Cloud view URLs.
 */
export function splitBodyForTableauLinks(body: string): string[] {
  const stripped = stripInvisible(body)
  type Iv = { start: number; end: number }
  const intervals: Iv[] = []

  let re = new RegExp(TABLEAU_URL_PART_PATTERN, 'gi')
  let m: RegExpExecArray | null
  while ((m = re.exec(stripped)) !== null) {
    intervals.push({ start: m.index, end: m.index + m[0].length })
  }

  re = /\bhttps?:\/\/[^\s<>"']+/gi
  while ((m = re.exec(stripped)) !== null) {
    if (parseTableauCloudViewUrl(m[0])) {
      intervals.push({ start: m.index, end: m.index + m[0].length })
    }
  }

  intervals.sort((a, b) => a.start - b.start || b.end - a.end)
  const merged: Iv[] = []
  for (const iv of intervals) {
    const prev = merged[merged.length - 1]
    if (!prev || iv.start >= prev.end) merged.push({ ...iv })
    else if (iv.end > prev.end) prev.end = iv.end
  }

  const parts: string[] = []
  let cursor = 0
  for (const iv of merged) {
    if (iv.start > cursor) parts.push(stripped.slice(cursor, iv.start))
    parts.push(stripped.slice(iv.start, iv.end))
    cursor = iv.end
  }
  if (cursor < stripped.length) parts.push(stripped.slice(cursor))
  return parts.length ? parts : [stripped]
}

/** Prefer prototype tableau.next match, then first allowlisted Tableau Cloud view URL in the text. */
export function parseTableauNextUnfurl(text: string): TableauUnfurl | null {
  const t = stripInvisible(text)
  return parsePrototypeUnfurl(t) ?? parseCloudUnfurlInText(t)
}

export function findAllTableauNextUrls(text: string): string[] {
  const t = stripInvisible(text)
  const proto = [...t.matchAll(new RegExp(TABLEAU_URL_PART_PATTERN, 'gi'))].map((x) => x[1] ?? x[0])
  const cloud: string[] = []
  const re = /\bhttps?:\/\/[^\s<>"']+/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(t)) !== null) {
    if (parseTableauCloudViewUrl(m[0])) cloud.push(m[0])
  }
  return [...proto, ...cloud]
}

function slugToTitle(slug: string) {
  return slug
    .split(/[-_/]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

/** Subtitle / context line by kind (prototype copy or cloud path). */
export function tableauUnfurlSubtitle(kind: TableauUnfurlKind, slug: string): string {
  const t = slugToTitle(slug)
  switch (kind) {
    case 'metric':
      return `Last 24 Hours, Pacific Northwest`
    case 'dashboard':
      return `Dashboard · ${t}`
    case 'viz':
      return `Visualization · ${t}`
    default:
      return t
  }
}

/** Card title — Figma metric example uses metric name as primary header. */
export function tableauUnfurlTitle(kind: TableauUnfurlKind, slug: string): string {
  const t = slugToTitle(slug)
  if (kind === 'metric') return t
  if (kind === 'dashboard') return `${t} (Dashboard)`
  return `${t} (Viz)`
}
