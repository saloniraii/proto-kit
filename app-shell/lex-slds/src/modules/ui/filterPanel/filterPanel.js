import { LightningElement, api, track } from 'lwc';

/**
 * Modular filter panel.
 *
 * Renders a list of facet cards; clicking a card opens a popover with a
 * checkbox list (with optional search) to select values. Emits `apply` on
 * every change with the full filters map.
 *
 * The header (Filters title + close X) is optional so the component can
 * drop into an existing panel shell without producing a double header.
 *
 * @api facets     Array<FacetConfig>  — see below.
 * @api applied    { [facetId]: string[] } — currently selected values per facet.
 * @api hideHeader boolean — default false. Set true when the parent panel
 *                 already renders its own header. (Inverted because LWC
 *                 requires boolean @api properties to default to false.)
 * @api hideResetAll boolean — default false. Set true to omit the "Reset
 *                 filters" link at the bottom.
 *
 * FacetConfig:
 *   { id: string, label: string, emptyLabel: string,
 *     options: Array<{ value: string, label: string }>,
 *     searchable?: boolean }
 *
 * Events:
 *   `apply`  detail: { filters: { [facetId]: string[] } }
 *   `close`  (header close button clicked)
 */

const SEARCHABLE_THRESHOLD = 6;

// Popover positioning constants.
// Nubbin sits 14px from the popover top (see .fp-popover__nubbin { top: 14px }).
// Add half its height (10px) for the visual centre. This is the offset from
// the popover's top edge to the nubbin's vertical centre — we align this to
// the vertical centre of the active facet card.
const NUBBIN_CENTRE_OFFSET = 24;
// Horizontal gap between the popover's right edge and the facet card's left
// edge. Matches the space the nubbin overhangs into.
const POPOVER_GAP_PX = 10;

export default class FilterPanel extends LightningElement {
    @api facets = [];
    // Both flags are inverted (hide* rather than show*) so they default to
    // false as LWC requires for @api boolean properties.
    @api hideHeader = false;
    @api hideResetAll = false;
    @api title = 'Filters';

    get _showHeader() { return !this.hideHeader; }
    get _showResetAll() { return !this.hideResetAll; }

    @api
    get applied() {
        return this._applied;
    }
    set applied(value) {
        this._applied = normalizeFilters(value, this.facets);
    }

    @track _applied = {};
    @track _activeFacet = null;
    @track _searchTerms = {};

    get facetList() {
        return (this.facets ?? []).map((facet) => this._buildFacetCard(facet));
    }

    _buildFacetCard(facet) {
        const selected = this._applied[facet.id] ?? [];
        const isExpanded = this._activeFacet === facet.id;
        return {
            id: facet.id,
            label: facet.label,
            summary: this._formatSummary(
                selected,
                facet.options,
                facet.emptyLabel ?? `All ${facet.label}`,
            ),
            hasSelection: selected.length > 0,
            isExpanded,
            wrapperClass: `fp-facet${isExpanded ? ' fp-facet_active' : ''}${
                selected.length > 0 ? ' fp-facet_has-selection' : ''
            }`,
        };
    }

    _formatSummary(selected, options, emptyLabel) {
        if (!selected || selected.length === 0) return emptyLabel;
        const labelByValue = Object.fromEntries(
            (options ?? []).map((o) => [o.value, o.label]),
        );
        const labels = selected.map((v) => labelByValue[v] ?? v);
        if (labels.length === 1) return labels[0];
        return `${labels[0]}, +${labels.length - 1} more`;
    }

    get hasPopover() {
        return !!this._activeFacet;
    }

    get popoverData() {
        const id = this._activeFacet;
        if (!id) return null;
        const facet = (this.facets ?? []).find((f) => f.id === id);
        if (!facet) return null;

        const options = facet.options ?? [];
        const selected = this._applied[id] ?? [];
        const selectedSet = new Set(selected);
        const term = (this._searchTerms[id] ?? '').trim().toLowerCase();
        const filteredOptions = term
            ? options.filter((o) => o.label.toLowerCase().includes(term))
            : options;
        const allChecked = options.length > 0 && selected.length === 0;
        const searchable =
            facet.searchable ?? options.length > SEARCHABLE_THRESHOLD;

        return {
            id,
            title: `${facet.label} (${options.length})`,
            isSearchable: searchable,
            searchPlaceholder: `Search ${(facet.label ?? id).toLowerCase()}…`,
            searchTerm: this._searchTerms[id] ?? '',
            options: filteredOptions.map((o) => ({
                key: `pop__${id}__${o.value}`,
                value: o.value,
                label: o.label,
                checked: selectedSet.has(o.value),
            })),
            noResults: filteredOptions.length === 0,
            hasSelection: selected.length > 0,
            allChecked,
        };
    }

    renderedCallback() {
        if (this._activeFacet) {
            this._schedulePosition();
        }
    }

    connectedCallback() {
        // Reposition when the viewport changes so the popover stays anchored.
        this._onWindowChange = () => this._schedulePosition();
        window.addEventListener('resize', this._onWindowChange);
        window.addEventListener('scroll', this._onWindowChange, true);
    }

    disconnectedCallback() {
        if (this._onWindowChange) {
            window.removeEventListener('resize', this._onWindowChange);
            window.removeEventListener('scroll', this._onWindowChange, true);
        }
        if (this._rafId) {
            cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
    }

    /* Defer positioning to the next frame so the popover DOM is fully laid
     * out (offsetWidth resolves, getBoundingClientRect is stable). Coalesces
     * repeated calls into a single reposition per frame. */
    _schedulePosition() {
        if (this._rafId) return;
        this._rafId = requestAnimationFrame(() => {
            this._rafId = null;
            this._positionPopover();
        });
    }

    _positionPopover() {
        if (!this._activeFacet) return;
        const card = this.template.querySelector(
            `.fp-facet__row[data-facet="${this._activeFacet}"]`,
        );
        const popover = this.template.querySelector('.fp-popover');
        // eslint-disable-next-line no-console
        console.log('[filterPanel] _positionPopover', {
            activeFacet: this._activeFacet,
            cardFound: !!card,
            popoverFound: !!popover,
        });
        if (!card || !popover) return;

        const cardRect = card.getBoundingClientRect();
        // Fall back to the CSS width (300px = 18.75rem) if offsetWidth
        // hasn't resolved yet.
        const popoverWidth = popover.offsetWidth || 300;

        const top = cardRect.top + cardRect.height / 2 - NUBBIN_CENTRE_OFFSET;
        const left = cardRect.left - popoverWidth - POPOVER_GAP_PX;

        popover.style.top = `${top}px`;
        popover.style.left = `${left}px`;
        popover.style.visibility = 'visible';

        // eslint-disable-next-line no-console
        console.log('[filterPanel] positioned popover', {
            cardRect: {
                top: cardRect.top,
                left: cardRect.left,
                width: cardRect.width,
                height: cardRect.height,
            },
            popoverWidth,
            top,
            left,
        });
    }

    get hasAnySelection() {
        return Object.values(this._applied).some(
            (arr) => arr && arr.length > 0,
        );
    }

    /* ── Handlers ─────────────────────────────────────────────────────── */

    handleClose() {
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleHeaderKeydown(event) {
        if (event.key === 'Escape') {
            if (this._activeFacet) {
                event.preventDefault();
                this._activeFacet = null;
            } else {
                event.preventDefault();
                this.handleClose();
            }
        }
    }

    handleFacetToggle(event) {
        const id = event.currentTarget.dataset.facet;
        if (!id) return;
        event.stopPropagation();
        this._activeFacet = this._activeFacet === id ? null : id;
    }

    // Clicks outside a facet row or the popover close the popover.
    handlePanelClick(event) {
        if (
            !event.target.closest('.fp-facet__row') &&
            !event.target.closest('.fp-popover')
        ) {
            this._activeFacet = null;
        }
    }

    handleOptionChange(event) {
        const id = event.currentTarget.dataset.facet;
        const value = event.currentTarget.dataset.value;
        if (!id || value == null) return;
        const checked = !!event.target.checked;
        const current = new Set(this._applied[id] ?? []);
        if (checked) current.add(value);
        else current.delete(value);
        this._applyChange({ ...this._applied, [id]: Array.from(current) });
    }

    handleAllOptionChange() {
        const id = this._activeFacet;
        if (!id) return;
        this._applyChange({ ...this._applied, [id]: [] });
    }

    handleFacetSearch(event) {
        const id = event.currentTarget.dataset.facet;
        if (!id) return;
        this._searchTerms = {
            ...this._searchTerms,
            [id]: event.target.value ?? '',
        };
    }

    handleFacetClear(event) {
        const id = event.currentTarget.dataset.facet;
        if (!id) return;
        this._applyChange({ ...this._applied, [id]: [] });
    }

    handleFacetClearCard(event) {
        event.stopPropagation();
        const id = event.currentTarget.dataset.facet;
        if (!id) return;
        if (this._activeFacet === id) this._activeFacet = null;
        this._applyChange({ ...this._applied, [id]: [] });
    }

    handleResetAll() {
        this._applyChange(emptyFiltersFor(this.facets));
    }

    _applyChange(nextApplied) {
        this._applied = nextApplied;
        this.dispatchEvent(
            new CustomEvent('apply', {
                detail: { filters: cloneFilters(nextApplied) },
            }),
        );
    }
}

function normalizeFilters(value, facets) {
    const out = emptyFiltersFor(facets);
    if (!value || typeof value !== 'object') return out;
    for (const facet of facets ?? []) {
        const arr = value[facet.id];
        out[facet.id] = Array.isArray(arr) ? arr.slice() : [];
    }
    return out;
}

function emptyFiltersFor(facets) {
    const out = {};
    for (const facet of facets ?? []) {
        out[facet.id] = [];
    }
    return out;
}

function cloneFilters(value) {
    const out = {};
    for (const [id, arr] of Object.entries(value ?? {})) {
        out[id] = (arr ?? []).slice();
    }
    return out;
}
