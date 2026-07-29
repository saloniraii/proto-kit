/**
 * Monitor KPI catalog and record segmentation.
 *
 * The Monitor KPI panel is a drill-down: Records Assigned is the whole
 * population, and Active / Completed / Incomplete Outreach are disjoint
 * slices of it. Each sub-KPI pill is in turn a slice of its KPI, so
 * selecting a pill narrows further and clearing it returns the full KPI.
 *
 * `assignMonitorSegments` stamps every record with the `kpiId` and
 * `subKpiId` it belongs to, and `filterByMonitorSegment` applies the
 * current selection.
 *
 * Most agents run the default catalog. Buyer Engagement runs its own,
 * because it works a book that is an order of magnitude larger and it
 * qualifies buyers while the outreach is still live rather than at the
 * end of it. Pick a catalog with `getMonitorKpis(agentId)`, and stamp
 * records with the same one the chrome is showing: the stamps are what
 * the pills filter on, so a table stamped from one catalog and filtered
 * by another comes back empty.
 *
 * KPI fields:
 *   value    big number shown in the KPI tab (illustrative, from the
 *            design spec: not recomputed from row counts)
 *   share    relative weight used to partition records across KPIs
 *   subKpis  pills shown under the KPI. `hasWarning: true` swaps the
 *            count for a warning icon. `isCatchAll: true` marks a pill
 *            that stands for the KPI's unfiltered state, so it reads as
 *            selected whenever no pill is active and clicking it clears
 *            rather than narrows.
 */

export const RECORDS_ASSIGNED_KPI_ID = 'records-assigned';
export const BUYER_AGENT_ID = 'buyer-engagement-agent';

const QUALIFIED_WARNING =
    "We can't show data because you don't have access to the required fields. Ask your Salesforce admin for help.";

export const MONITOR_KPIS = [
    {
        id: RECORDS_ASSIGNED_KPI_ID,
        apiName: 'RecordsAssigned',
        label: 'Records Assigned',
        value: '800',
        // The whole population, so no share of its own and nothing to
        // slice into. Its single catch-all pill narrows nothing; it is
        // here so the chip row keeps its height on this KPI instead of
        // collapsing and jumping the table up.
        share: 0,
        subKpis: [
            { id: 'all', apiName: 'All', label: 'All', count: '800', isCatchAll: true }
        ]
    },
    {
        id: 'active-outreach',
        apiName: 'ActiveOutreach',
        label: 'Active Outreach',
        value: '1,000',
        share: 5,
        subKpis: [
            { id: 'in-progress', apiName: 'InProgress', label: 'In Progress', count: '150' },
            { id: 'pending-outreach', apiName: 'PendingOutreach', label: 'Pending Outreach', count: '200' },
            { id: 'needs-review', apiName: 'NeedsReview', label: 'Needs Review', count: '50' }
        ]
    },
    {
        id: 'completed-outreach',
        apiName: 'CompletedOutreach',
        label: 'Completed Outreach',
        value: '200',
        share: 2,
        subKpis: [
            { id: 'meeting-booked', apiName: 'MeetingBooked', label: 'Meeting Booked', count: '32' },
            {
                id: 'total-qualified',
                apiName: 'RecordsQualified',
                label: 'Total Qualified',
                hasWarning: true,
                warningText: QUALIFIED_WARNING
            },
            { id: 'replied', apiName: 'Replied', label: 'Replied', count: '78' },
            { id: 'no-response', apiName: 'NoResponse', label: 'No Response', count: '54' },
            { id: 'canceled', apiName: 'Canceled', label: 'Canceled', count: '12' },
            { id: 'opted-out', apiName: 'OptedOut', label: 'Opted Out', count: '24' }
        ]
    },
    {
        id: 'incomplete-outreach',
        apiName: 'IncompleteOutreach',
        label: 'Incomplete Outreach',
        value: '200',
        share: 2,
        subKpis: [
            { id: 'errors', apiName: 'Errors', label: 'Errors', count: '120' },
            { id: 'eligible-for-retry', apiName: 'EligibleForRetry', label: 'Eligible for Retry', count: '80' }
        ]
    }
];

/**
 * Buyer Engagement's catalog. Three differences from the default, all of
 * them because a buyer is qualified mid-conversation rather than at the
 * end of one:
 *
 *   - Total Qualified sits under Active Outreach. Qualifying a buyer does
 *     not close the outreach, so counting it as a completed outcome put it
 *     in the wrong bucket.
 *   - Active Outreach also slices out Flagged and Escalated, the two
 *     states a live buyer conversation lands in when it needs a human.
 *     Both already exist as row statuses on the buyer table.
 *   - Completed Outreach trades Replied for Webinar Registration. A reply
 *     is not an outcome on this agent, it is just the conversation
 *     continuing, and a registration is the outcome the agent drives to.
 */
export const BUYER_MONITOR_KPIS = [
    {
        id: RECORDS_ASSIGNED_KPI_ID,
        apiName: 'RecordsAssigned',
        label: 'Records Assigned',
        value: '34,050',
        share: 0,
        subKpis: [
            { id: 'all', apiName: 'All', label: 'All', count: '34,050', isCatchAll: true }
        ]
    },
    {
        id: 'active-outreach',
        apiName: 'ActiveOutreach',
        label: 'Active Outreach',
        value: '18,510',
        share: 7,
        subKpis: [
            { id: 'in-progress', apiName: 'InProgress', label: 'In Progress', count: '6,240' },
            { id: 'pending-outreach', apiName: 'PendingOutreach', label: 'Pending Outreach', count: '8,110' },
            { id: 'needs-review', apiName: 'NeedsReview', label: 'Needs Review', count: '1,980' },
            {
                id: 'total-qualified',
                apiName: 'RecordsQualified',
                label: 'Total Qualified',
                hasWarning: true,
                warningText: QUALIFIED_WARNING
            },
            { id: 'flagged', apiName: 'Flagged', label: 'Flagged', count: '1,460' },
            { id: 'escalated', apiName: 'Escalated', label: 'Escalated', count: '720' }
        ]
    },
    {
        id: 'completed-outreach',
        apiName: 'CompletedOutreach',
        label: 'Completed Outreach',
        value: '10,270',
        share: 4,
        subKpis: [
            { id: 'meeting-booked', apiName: 'MeetingBooked', label: 'Meeting Booked', count: '2,410' },
            {
                id: 'webinar-registration',
                apiName: 'WebinarRegistration',
                label: 'Webinar Registration',
                count: '1,870'
            },
            { id: 'no-response', apiName: 'NoResponse', label: 'No Response', count: '4,220' },
            { id: 'canceled', apiName: 'Canceled', label: 'Canceled', count: '640' },
            { id: 'opted-out', apiName: 'OptedOut', label: 'Opted Out', count: '1,130' }
        ]
    },
    {
        id: 'incomplete-outreach',
        apiName: 'IncompleteOutreach',
        label: 'Incomplete Outreach',
        value: '5,270',
        share: 2,
        subKpis: [
            { id: 'errors', apiName: 'Errors', label: 'Errors', count: '3,180' },
            { id: 'eligible-for-retry', apiName: 'EligibleForRetry', label: 'Eligible for Retry', count: '2,090' }
        ]
    }
];

export function getMonitorKpis(agentId) {
    return agentId === BUYER_AGENT_ID ? BUYER_MONITOR_KPIS : MONITOR_KPIS;
}

// Default selection: Active Outreach with Pending Outreach selected so
// the Next Outreach priority-badge treatment is visible on load. Both ids
// exist in every catalog.
export const DEFAULT_KPI_ID = 'active-outreach';
export const DEFAULT_SUBKPI_ID = 'pending-outreach';

// Weighted round-robin: draw one record for each KPI that still has
// share left, repeatedly. Buckets interleave instead of arriving as one
// long run per KPI, so any slice of the table looks mixed.
function buildBucketPattern(segmentKpis) {
    const remaining = segmentKpis.map((kpi) => ({ id: kpi.id, left: kpi.share }));
    const pattern = [];
    let placed = true;
    while (placed) {
        placed = false;
        for (const entry of remaining) {
            if (entry.left <= 0) continue;
            pattern.push(entry.id);
            entry.left -= 1;
            placed = true;
        }
    }
    return pattern;
}

// Derived per catalog and cached against the catalog itself, so the
// buyer and default plans stay independent without rebuilding on every
// stamp.
const PLANNERS = new Map();

function plannerFor(kpis) {
    let planner = PLANNERS.get(kpis);
    if (!planner) {
        const segmentKpis = kpis.filter((kpi) => kpi.share > 0);
        planner = {
            segmentKpis,
            pattern: buildBucketPattern(segmentKpis),
            subKpiIds: new Map(
                segmentKpis.map((kpi) => [kpi.id, (kpi.subKpis || []).map((sub) => sub.id)])
            )
        };
        PLANNERS.set(kpis, planner);
    }
    return planner;
}

/**
 * Ordered list of segment assignments for a population of `count`
 * records. Starts by seeding one record into every pill, so no pill can
 * land on an empty table even in the smaller mock populations, then
 * hands the remainder out along the weighted pattern.
 *
 * A population smaller than the number of pills gets truncated, which
 * leaves the later KPIs unpopulated. Every population here is larger.
 */
function buildSegmentPlan(count, kpis) {
    const { segmentKpis, pattern, subKpiIds } = plannerFor(kpis);
    const plan = [];
    for (const kpi of segmentKpis) {
        for (const sub of kpi.subKpis) {
            plan.push({ kpiId: kpi.id, subKpiId: sub.id });
        }
    }
    const pillCursor = new Map(segmentKpis.map((kpi) => [kpi.id, 0]));
    let step = 0;
    while (plan.length < count) {
        const kpiId = pattern[step % pattern.length];
        step += 1;
        const subIds = subKpiIds.get(kpiId) || [];
        const nth = pillCursor.get(kpiId) ?? 0;
        pillCursor.set(kpiId, nth + 1);
        plan.push({
            kpiId,
            subKpiId: subIds.length ? subIds[nth % subIds.length] : null
        });
    }
    return plan.slice(0, count);
}

/**
 * Stamp each record with the KPI bucket and sub-KPI slice it belongs to.
 * Index-based and deterministic, so counts stay stable across renders.
 * Pass the catalog whose chrome will filter these rows.
 */
export function assignMonitorSegments(records, kpis = MONITOR_KPIS) {
    const plan = buildSegmentPlan(records.length, kpis);
    return records.map((record, index) => ({ ...record, ...plan[index] }));
}

/**
 * Narrow segmented rows to the current selection. Records Assigned (or
 * no selection) returns everything; a KPI with no pill selected returns
 * that KPI's full bucket.
 */
export function filterByMonitorSegment(rows, kpiId, subKpiId) {
    if (!kpiId || kpiId === RECORDS_ASSIGNED_KPI_ID) return rows;
    const bucket = rows.filter((row) => row.kpiId === kpiId);
    if (!subKpiId) return bucket;
    return bucket.filter((row) => row.subKpiId === subKpiId);
}
