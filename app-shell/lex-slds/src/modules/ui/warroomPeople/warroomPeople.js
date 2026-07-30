import { LightningElement, api } from 'lwc';
import { INTENT_LANES, SOURCE_LANES, LANE_MORE_COUNTS } from 'data/warroom';

/**
 * ui-warroom-people. The People view of the Warroom card: everyone
 * currently on the site, dealt into lanes.
 *
 * Two groupings are supported. Intent splits people by what their
 * behaviour suggests they want. Source splits them by how they were
 * found, which is the marketing versus prospecting question. Lanes are
 * computed once per input change rather than in a getter, following the
 * memoization pattern the agent tables already use.
 */
export default class WarroomPeople extends LightningElement {
    lanes = [];

    _visitors = [];
    _groupBy = 'intent';

    @api
    get visitors() {
        return this._visitors;
    }
    set visitors(value) {
        this._visitors = Array.isArray(value) ? value : [];
        this._buildLanes();
    }

    @api
    get groupBy() {
        return this._groupBy;
    }
    set groupBy(value) {
        this._groupBy = value === 'source' ? 'source' : 'intent';
        this._buildLanes();
    }

    get laneClass() {
        // Source grouping has only two lanes, so they get more room each.
        return this._groupBy === 'source'
            ? 'warroom-people__board warroom-people__board_source'
            : 'warroom-people__board';
    }

    _buildLanes() {
        const definitions = this._groupBy === 'source' ? SOURCE_LANES : INTENT_LANES;
        const key = this._groupBy;

        this.lanes = definitions.map((lane) => {
            const cards = this._visitors
                .filter((visitor) => visitor[key] === lane.id)
                .map((visitor) => ({
                    ...visitor,
                    initial: visitor.name.charAt(0).toUpperCase(),
                    avatarClass: `warroom-people__avatar warroom-people__accent_${lane.id}`,
                    statusDotClass:
                        visitor.status === 'active'
                            ? 'warroom-people__status-dot warroom-people__status-dot_active'
                            : 'warroom-people__status-dot',
                    statusLabel:
                        visitor.status === 'active' ? 'Active on page' : 'Website in view, no activity',
                    previewClass: `warroom-people__preview warroom-people__preview_${visitor.preview}`
                }));

            const more = LANE_MORE_COUNTS[lane.id];

            return {
                id: lane.id,
                label: lane.label,
                headerClass: `warroom-people__lane-header warroom-people__accent_${lane.id}`,
                cards,
                moreLabel: more ? `${more} more` : null
            };
        });
    }
}
