import { LightningElement, api } from 'lwc';

/**
 * ui-coworker-tool-batch — the stacked list container for tool-use rows.
 * Reproduces SentOS sentos_results/toolBatch (grounded against p4/262-patch):
 * a vertical list of <ui-coworker-tool-row> rows, one per tool.
 *
 * Tools are de-duped by `id` with LATEST-WINS semantics (a Map keyed by id, so
 * a later entry overwrites an earlier one keeping first-seen position). This
 * mirrors the shipped batch, where a tool row updates in place as its status
 * streams from running → complete rather than appending a duplicate.
 *
 * @api tools [{ id, description, count, status, category }]
 */
export default class CoworkerToolBatch extends LightningElement {
    _tools = [];

    @api
    get tools() {
        return this._tools;
    }
    set tools(val) {
        this._tools = Array.isArray(val) ? val : [];
    }

    // De-dupe by id (latest wins) and shape each entry for the template.
    get displayTools() {
        const byId = new Map();
        this._tools.forEach((t) => byId.set(t.id, t));
        return Array.from(byId.values()).map((t) => ({
            id: t.id,
            description: t.description,
            count: t.count,
            status: t.status,
            category: t.category,
        }));
    }
}
