/**
 * Canonical list of Salesforce clouds available inside Salesforce Go.
 *
 * Mirrors the SFGo Component Library "Cloud" component set (Figma node
 * 3755-9125), including the 29 named clouds shown in the Lightning theme
 * row. Each entry pairs a stable machine id (the slug you pass to
 * `<sfg-feature-card cloud="...">` and the Cloud combobox) with a
 * human-readable label. The visual cloud glyph is rendered by
 * <sfg-cloud-icon>, which resolves its own SVGs by id — no icon
 * information needs to live here.
 *
 * Add new clouds by appending to CLOUDS; both the Salesforce Go toolbar
 * combobox and the feature-card demo grid consume this list, so nothing
 * else needs to change. If you add a new cloud id, also add a matching
 * SVG to app-shell/lex-slds/src/modules/sfg/cloudIcon/assets/{id}.svg and
 * register it in cloudIcon.js.
 */
export const CLOUDS = [
    { id: 'sales', label: 'Sales' },
    { id: 'revenue', label: 'Revenue' },
    { id: 'partner', label: 'Partner' },
    { id: 'service', label: 'Service' },
    { id: 'field-service', label: 'Field Service' },
    { id: 'foundations', label: 'Foundations' },
    { id: 'cross-cloud', label: 'Cross Cloud' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'itsm', label: 'IT Service Management' },
    { id: 'commerce', label: 'Commerce' },
    { id: 'net-zero', label: 'Net Zero' },
    { id: 'data', label: 'Data' },
    { id: 'loyalty', label: 'Loyalty Management' },
    { id: 'industries', label: 'Industries' },
    { id: 'financial-services', label: 'Financial Services' },
    { id: 'public-sector', label: 'Public Sector Solutions' },
    { id: 'education', label: 'Education' },
    { id: 'automotive', label: 'Automotive' },
    { id: 'manufacturing', label: 'Manufacturing' },
    { id: 'nonprofit', label: 'Nonprofit' },
    { id: 'healthcare', label: 'Healthcare' },
    { id: 'communication', label: 'Communication' },
    { id: 'energy', label: 'Energy & Utilities' },
    { id: 'media', label: 'Media' },
    { id: 'consumer-goods', label: 'Consumer Goods' },
    { id: 'insurance', label: 'Insurance' },
    { id: 'hr-service', label: 'HR Service' },
    { id: 'tableau', label: 'Tableau Next' },
    { id: 'life-sciences', label: 'Life Sciences' },
];

/**
 * Returns the full cloud list (defensive copy so callers can't mutate the
 * source-of-truth).
 */
export function getClouds() {
    return CLOUDS.map((c) => ({ ...c }));
}

/**
 * Resolve a cloud by id. Returns undefined if the id is unknown so callers
 * can pick their fallback behavior explicitly.
 */
export function getCloud(id) {
    if (!id) return undefined;
    return CLOUDS.find((c) => c.id === id);
}

/**
 * Format the cloud list for `lightning-combobox` (`{ label, value }`).
 * Kept as a helper so the toolbar combobox can consume the list without
 * repeatedly mapping in every consumer.
 */
export function getCloudOptions() {
    return CLOUDS.map((c) => ({ label: c.label, value: c.id }));
}
