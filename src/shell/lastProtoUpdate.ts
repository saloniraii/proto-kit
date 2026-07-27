/**
 * Human-readable deploy timestamp constant.  Historically
 * surfaced on the `CoverPageModal` landing overlay's "Updated
 * <…>" stamp; kept as the single source of truth for the
 * prototype's deploy date.  Bumped on every git deploy by the
 * `update-proto-timestamp` skill — see
 * `.claude/skills/update-proto-timestamp/SKILL.md` for the
 * procedure the agent runs before each commit + push + deploy.
 *
 * Format: "<Month> <D>, <YYYY> <H>:<MM> <AM/PM> PST"  (Pacific time,
 * e.g. "May 20, 2026 7:04 AM PST"). Keep this string formatting
 * exactly — the skill regenerates it via:
 *
 *   TZ='America/Los_Angeles' date '+%b %-d, %Y %-I:%M %p PST'
 */
export const LAST_PROTO_UPDATE = 'Jul 13, 2026 5:38 PM PST'
