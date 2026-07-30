import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * update-knowledge-modal — opened from an action card whose action carries
 * `modal: 'knowledge'` (see `KNOWLEDGE_DOCS` on the Pricing Accuracy signal
 * in workmodeView.js). Extends `lightning/modal` per AGENTS.md.
 *
 *   const result = await UpdateKnowledgeModal.open({
 *       size: 'small',
 *       label: 'Update Agent Knowledge',
 *       documents: action.documents
 *   });
 *   if (result === 'save') { … mark the action completed … }
 *
 * Rows are the documents Agentforce matched from connected sources. The
 * reviewer can drop any of them, or add their own files, before uploading.
 */

// Maps the `kind` on a document to a doctype icon, so callers describe the
// file rather than naming an icon.
const KIND_ICONS = {
    ppt:   { iconName: 'doctype:ppt',   iconAlt: 'PowerPoint' },
    doc:   { iconName: 'doctype:word',  iconAlt: 'Word' },
    sheet: { iconName: 'doctype:excel', iconAlt: 'Excel' },
    pdf:   { iconName: 'doctype:pdf',   iconAlt: 'PDF' },
    other: { iconName: 'doctype:unknown', iconAlt: 'File' }
};

const DEFAULT_DOCUMENTS = [
    {
        name: 'Competitor Pricing Battlecard Q2',
        kind: 'ppt',
        source: 'Google Drive',
        updated: 'Updated 2 days ago',
        size: '1.4 MB'
    },
    {
        name: 'TCO Comparison Framework',
        kind: 'doc',
        source: 'SharePoint',
        updated: 'Updated 1 week ago',
        size: '820 KB'
    },
    {
        name: 'Pricing Objection Handlers',
        kind: 'sheet',
        source: 'Confluence',
        updated: 'Updated 3 days ago',
        size: '340 KB'
    }
];

/** Guesses a doctype bucket from a filename extension. */
function kindFromName(name) {
    const ext = String(name).split('.').pop().toLowerCase();
    if (ext === 'ppt' || ext === 'pptx' || ext === 'key') return 'ppt';
    if (ext === 'doc' || ext === 'docx' || ext === 'rtf') return 'doc';
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'sheet';
    if (ext === 'pdf') return 'pdf';
    return 'other';
}

function formatSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default class UpdateKnowledgeModal extends LightningModal {
    /** Documents Agentforce matched. Falls back to the pricing set. */
    @api documents;

    _rows = [];
    _seq = 0;

    connectedCallback() {
        const source = Array.isArray(this.documents) && this.documents.length
            ? this.documents
            : DEFAULT_DOCUMENTS;
        this._rows = source.map((doc) => this._makeRow(doc, 'matched'));
    }

    _makeRow(doc, status) {
        this._seq += 1;
        return { ...doc, key: `ukm-${this._seq}`, status };
    }

    get documentRows() {
        return this._rows.map((row) => {
            const icon = KIND_ICONS[row.kind] ?? KIND_ICONS.other;
            const isMatched = row.status === 'matched';
            return {
                key: row.key,
                name: row.name,
                iconName: icon.iconName,
                iconAlt: icon.iconAlt,
                metaLabel: [row.source, row.updated, row.size]
                    .filter(Boolean)
                    .join(' \u00b7 '),
                statusLabel: isMatched ? 'Matched' : 'Added',
                badgeClass: isMatched
                    ? 'slds-badge slds-theme_success ukm-doc__badge'
                    : 'slds-badge slds-badge_lightest ukm-doc__badge'
            };
        });
    }

    get hasDocuments()   { return this._rows.length > 0; }
    get hasNoDocuments() { return this._rows.length === 0; }

    get matchCountLabel() {
        const n = this._rows.filter((r) => r.status === 'matched').length;
        return `${n} ${n === 1 ? 'document' : 'documents'}`;
    }

    handleRemoveDocument(event) {
        const key = event.currentTarget.dataset.key;
        this._rows = this._rows.filter((row) => row.key !== key);
    }

    handleFilesSelected(event) {
        const files = Array.from(
            event.detail?.files ?? event.target?.files ?? []
        );
        if (!files.length) return;
        const added = files.map((file) =>
            this._makeRow(
                {
                    name: file.name,
                    kind: kindFromName(file.name),
                    source: 'This device',
                    updated: 'Added just now',
                    size: formatSize(file.size)
                },
                'added'
            )
        );
        this._rows = [...this._rows, ...added];
    }

    handleCancel() { this.close(null); }
    handleUpload() { this.close('save'); }
}
