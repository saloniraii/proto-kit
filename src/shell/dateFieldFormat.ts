/**
 * Tiny conversion layer between the human-readable date strings the
 * Salesforce record cards persist (e.g. `"Sep 22, 2026"`) and the
 * ISO `yyyy-mm-dd` shape required by native `<input type="date">`.
 *
 * Lives in its own module so any FieldRow / panel that opts into the
 * `kind: 'date'` editor shares one parsing pass and one canonical
 * `Mmm d, yyyy` output format.
 *
 * Timezone-safe: all conversions go through manual local Date
 * component math so a Sep 22 stored value never silently rolls into
 * Sep 21 / 23 on systems whose locale offset would shift the UTC
 * midnight back across the day boundary.
 */

/**
 * Parse a display string like `"Sep 22, 2026"` into an ISO calendar
 * date (`"2026-09-22"`). Returns an empty string when the input is
 * empty, undefined, or can't be parsed — `<input type="date">`
 * treats `""` as "no value" so the field renders as the placeholder
 * "mm/dd/yyyy" prompt.
 */
export function displayDateToIso(display: string | undefined): string {
  if (!display) return ''
  const trimmed = display.trim()
  if (!trimmed) return ''
  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return ''
  const yyyy = parsed.getFullYear()
  const mm = String(parsed.getMonth() + 1).padStart(2, '0')
  const dd = String(parsed.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

/**
 * Convert an ISO calendar date (`"2026-10-05"`) into the canonical
 * `Mmm d, yyyy` display format (`"Oct 5, 2026"`). Returns the input
 * untouched when it doesn't look like an ISO date so paste / typed
 * weirdness in the underlying input doesn't get nuked.
 */
export function isoToDisplayDate(iso: string): string {
  if (!iso) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return iso
  const [, y, m, d] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
