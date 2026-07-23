import { LightningElement } from 'lwc';

/** Step 2 — Knowledge & Data. Data Grounding + Data Library lookups.
 * Mirrors gc-channels-revised `_knowledge_data_body.html`. */
export default class GcStepKnowledgeData extends LightningElement {
    dataGraph = 'Buyer Engagement Data Graph';
    dataLibrary = '';

    get dataGraphOptions() {
        return [
            { label: 'Buyer Engagement Data Graph',      value: 'Buyer Engagement Data Graph' },
            { label: 'Marketing Insights Data Graph',    value: 'Marketing Insights Data Graph' },
            { label: 'Service Analytics Data Graph',     value: 'Service Analytics Data Graph' },
        ];
    }
    get dataLibraryOptions() {
        return [
            { label: 'Product Knowledge Library',        value: 'Product Knowledge Library' },
            { label: 'Battle Cards Library',             value: 'Battle Cards Library' },
            { label: 'Pricing & Packaging Library',      value: 'Pricing & Packaging Library' },
        ];
    }

    handleField(event) {
        const key = event.target.dataset.field;
        if (key) this[key] = event.detail.value;
    }
}
