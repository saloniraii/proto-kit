import { LightningElement, api } from 'lwc';

const VARIANT_BASE = 'base';
const VARIANT_OBJECT_HOME = 'object-home';
const VARIANT_RECORD_HOME = 'record-home';
const VARIANT_RELATED_LIST = 'related-list';

const VALID_VARIANTS = [
    VARIANT_BASE,
    VARIANT_OBJECT_HOME,
    VARIANT_RECORD_HOME,
    VARIANT_RELATED_LIST
];

const AGENT_OPTIONS = [
    { id: 'buyer-engagement-agent', label: 'Buyer Engagement Agent' },
    { id: 'hunter-agent', label: 'Hunter Agent' },
    { id: 'pipeline-management-agent', label: 'Pipeline Management Agent' },
    { id: 'lead-nurturing-agent', label: 'Lead Nurturing Agent' }
];

export default class PageHeader extends LightningElement {
    @api iconName = '';
    @api objectLabel = '';
    @api title = '';
    @api label = '';
    @api metaText = '';
    @api description = '';
    @api hideDetails = false;
    @api buyerMode = false;
    @api showVisualPicker = false;
    @api enableAgentPicker = false;
    @api hideMetaRow = false;

    _variant = VARIANT_BASE;
    _fields = [];
    _breadcrumbs = [];
    _visualPickerOptions = [];
    _visualPickerValue = '';
    // TODO: generalize `showAgentListbox` -> `showListbox` so the trigger can drive
    // a configurable listbox per record/page (agent picker today, e.g. account
    // switcher or other entity pickers tomorrow). Take listbox options and the
    // selected value via @api, drop the hardcoded AGENT_OPTIONS constant, and
    // emit a generic selection event instead of {name:'agent', agentId}.
    showAgentListbox = false;
    selectedAgentId = 'buyer-engagement-agent';
    boundHandleDocumentClick;

    @api
    get variant() {
        return this._variant;
    }
    set variant(value) {
        const normalized = typeof value === 'string' ? value.toLowerCase().trim() : '';
        this._variant = VALID_VARIANTS.includes(normalized) ? normalized : VARIANT_BASE;
    }

    @api
    get fields() {
        return this._fields;
    }
    set fields(value) {
        this._fields = Array.isArray(value) ? value : [];
    }

    @api
    get breadcrumbs() {
        return this._breadcrumbs;
    }
    set breadcrumbs(value) {
        this._breadcrumbs = Array.isArray(value) ? value : [];
    }

    @api
    get visualPickerOptions() {
        return this._visualPickerOptions;
    }
    set visualPickerOptions(value) {
        this._visualPickerOptions = Array.isArray(value) ? value : [];
        if (!this._visualPickerOptions.length) {
            this._visualPickerValue = '';
            return;
        }
        const hasSelected = this._visualPickerOptions.some(
            (option) => option.value === this._visualPickerValue
        );
        if (!hasSelected) {
            this._visualPickerValue = this._visualPickerOptions[0].value;
        }
    }

    @api
    get visualPickerValue() {
        return this._visualPickerValue;
    }
    set visualPickerValue(value) {
        this._visualPickerValue = typeof value === 'string' ? value : '';
    }

    get computedHeaderClass() {
        const classes = ['slds-page-header'];
        if (this._variant === VARIANT_RECORD_HOME) {
            classes.push('slds-page-header_record-home');
        } else if (this._variant === VARIANT_RELATED_LIST) {
            classes.push('slds-page-header_related-list');
        }
        return classes.join(' ');
    }

    get nameContainerClass() {
        const classes = ['slds-page-header__name'];
        if (!this.isRecordHome) {
            classes.push('slds-type-focus');
        }
        if (this.enableAgentPicker && this.isObjectHome) {
            classes.push('page-header__name-trigger');
        }
        return classes.join(' ');
    }

    get hasIcon() {
        return !!this.iconName;
    }

    get hasObjectLabel() {
        return !!this.objectLabel && (!this.showBreadcrumbs || this.isRecordHome);
    }

    get isBase() {
        return this._variant === VARIANT_BASE;
    }

    get isObjectHome() {
        return this._variant === VARIANT_OBJECT_HOME;
    }

    get isRecordHome() {
        return this._variant === VARIANT_RECORD_HOME;
    }

    get isRelatedList() {
        return this._variant === VARIANT_RELATED_LIST;
    }

    get showIcon() {
        return this.hasIcon && !this.isRelatedList;
    }

    get showMetaRow() {
        if (this.hideMetaRow) return false;
        return this.isObjectHome || this.isRelatedList;
    }

    get showDetailsRow() {
        return this.isRecordHome && !this.hideDetails && this._fields.length > 0;
    }

    get showBaseMeta() {
        return this.isBase && !!this.metaText;
    }

    get showTitleDescription() {
        return this.isObjectHome && !!this.description;
    }

    get showBreadcrumbs() {
        return this._breadcrumbs.length > 0 && !this.isRecordHome;
    }

    get showActions() {
        return !this.isBase;
    }

    get showSwitcher() {
        return this.isObjectHome;
    }

    get searchLabel() {
        return `Search ${this.objectLabel || 'this list'}`;
    }

    get shouldShowAgentListbox() {
        return this.enableAgentPicker && this.isObjectHome && this.showAgentListbox;
    }

    get showBuyerFilterGroup() {
        return this.isObjectHome && this.buyerMode;
    }

    get showVisualPickerRow() {
        return this.showVisualPicker && this._visualPickerOptions.length > 0;
    }

    get normalizedVisualPickerOptions() {
        return this._visualPickerOptions.map((option, index) => ({
            key: option.value || `visual-picker-${index}`,
            value: option.value || `visual-picker-${index}`,
            inputId: `visual-picker-${option.value || index}`,
            label: option.label || '',
            metric: option.metric || '',
            hasInfo: !!option.hasInfo,
            isSelected: (option.value || `visual-picker-${index}`) === this._visualPickerValue
        }));
    }

    get agentOptions() {
        return AGENT_OPTIONS.map((option) => ({
            ...option,
            isSelected: option.id === this.selectedAgentId
        }));
    }

    connectedCallback() {
        this.boundHandleDocumentClick = this.handleDocumentClick.bind(this);
        document.addEventListener('click', this.boundHandleDocumentClick);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this.boundHandleDocumentClick);
    }

    handleSearchChange(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('search', {
                detail: { value: event.target.value },
                bubbles: false,
                composed: false,
            })
        );
    }

    handleNameClick(event) {
        if (!this.enableAgentPicker || !this.isObjectHome) {
            return;
        }
        event.stopPropagation();
        this.showAgentListbox = !this.showAgentListbox;
    }

    handleNameKeydown(event) {
        if (!this.enableAgentPicker || !this.isObjectHome) {
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.showAgentListbox = !this.showAgentListbox;
        }
    }

    handleAgentOptionClick(event) {
        event.stopPropagation();
        const agentId = event.currentTarget.dataset.agentId;
        const selected = AGENT_OPTIONS.find((option) => option.id === agentId);
        if (!selected) {
            return;
        }
        this.selectedAgentId = selected.id;
        this.showAgentListbox = false;
        this.dispatchEvent(
            new CustomEvent('change', {
                detail: { name: 'agent', agentId: selected.id, label: selected.label },
                bubbles: true,
                composed: true
            })
        );
    }

    handleListboxContainerClick(event) {
        event.stopPropagation();
    }

    handleDocumentClick() {
        if (this.showAgentListbox) {
            this.showAgentListbox = false;
        }
    }

    handleFilterClick(event) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent('filter', {
                detail: { source: 'filter-button' },
                bubbles: true,
                composed: true
            })
        );
    }

    handleVisualPickerSelect(event) {
        const selectedValue = event.target.value;
        if (!selectedValue || selectedValue === this._visualPickerValue) {
            return;
        }
        this._visualPickerValue = selectedValue;
        const selected = this._visualPickerOptions.find((option) => option.value === selectedValue);
        this.dispatchEvent(
            new CustomEvent('change', {
                detail: {
                    name: 'visualPicker',
                    value: selectedValue,
                    option: selected || null
                },
                bubbles: true,
                composed: true
            })
        );
    }

    get normalizedFields() {
        return this._fields.map((f, i) => ({
            key: `field-${i}`,
            label: f.label || '',
            value: f.value != null ? String(f.value) : '',
            type: f.type || 'text'
        }));
    }
}
