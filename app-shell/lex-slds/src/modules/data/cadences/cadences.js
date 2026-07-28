// Shared cadence catalog. One source of truth for cadences across the V10
// Review Prospects flow (segment drawer + enroll modal previews) and the
// Outreach Mode Live Priority List (the cadence a lead is enrolled into).
//
// Steps use the supported channels: Email, Call, LinkedIn, SMS. When adding
// a variant, keep the shape identical so previews and priority-list dots
// render without special-casing.

export const CADENCES = [
  {
    key: "competitor-aware",
    name: "Competitor-Aware Sequence",
    summary:
      "5-touch sequence across email, LinkedIn, and calls for buyers evaluating alternatives.",
    creator: "Sydney Webster",
    lastModified: "Jul 21, 2026, 4:12 PM",
    description:
      "Reaches buyers who are actively evaluating competitors. Frames Welo's differentiators across close-cycle time, audit trail, and integration cost.",
    steps: [
      { id: "d1",  day: "Day 1",  title: "Intro email",         channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d3",  day: "Day 3",  title: "Connection request",  channel: "LinkedIn", icon: "utility:socialshare", iconClass: "rp-day-icon rp-day-icon_linkedin" },
      { id: "d5",  day: "Day 5",  title: "Call and voicemail",  channel: "Call",     icon: "utility:call",        iconClass: "rp-day-icon rp-day-icon_call" },
      { id: "d8",  day: "Day 8",  title: "Value bump",          channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d12", day: "Day 12", title: "Break-up email",      channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" }
    ]
  },
  {
    key: "new-funding",
    name: "New Funding Signal",
    summary:
      "4-touch sequence in 9 days built for buyers who just closed a round and have budget to spend.",
    creator: "Priya Nair",
    lastModified: "Jul 18, 2026, 10:04 AM",
    description:
      "Congratulates on the round and pivots into a discovery motion. Best when the round closed in the last 30 days.",
    steps: [
      { id: "d1", day: "Day 1", title: "Congratulations note", channel: "Email", icon: "utility:email", iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d3", day: "Day 3", title: "Point of view email",  channel: "Email", icon: "utility:email", iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d6", day: "Day 6", title: "Discovery call",       channel: "Call",  icon: "utility:call",  iconClass: "rp-day-icon rp-day-icon_call" },
      { id: "d9", day: "Day 9", title: "Executive summary",    channel: "Email", icon: "utility:email", iconClass: "rp-day-icon rp-day-icon_email" }
    ]
  },
  {
    key: "warm-reengagement",
    name: "Warm Reengagement",
    summary:
      "3-touch sequence over 7 days for prospects who previously engaged but went cold.",
    creator: "Marcus Lindqvist",
    lastModified: "Jul 09, 2026, 9:30 AM",
    description:
      "Reopens a lapsed conversation. Anchor the first touch on the prior context so the prospect remembers where you left off.",
    steps: [
      { id: "d1", day: "Day 1", title: "Reintroduction call",  channel: "Call",     icon: "utility:call",        iconClass: "rp-day-icon rp-day-icon_call" },
      { id: "d4", day: "Day 4", title: "Follow-up email",      channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d7", day: "Day 7", title: "LinkedIn message",     channel: "LinkedIn", icon: "utility:socialshare", iconClass: "rp-day-icon rp-day-icon_linkedin" }
    ]
  },
  {
    key: "cold-standard",
    name: "Cold Outreach — Standard",
    summary:
      "6-touch cadence over 14 days for net-new prospects with no prior engagement.",
    creator: "Automated Process",
    lastModified: "Jul 03, 2026, 2:47 PM",
    description:
      "Default cold outreach for net-new prospects. Balanced across email and LinkedIn, with two call touches for phone-friendly territories.",
    steps: [
      { id: "d1",  day: "Day 1",  title: "Intro email",         channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d3",  day: "Day 3",  title: "Connection request",  channel: "LinkedIn", icon: "utility:socialshare", iconClass: "rp-day-icon rp-day-icon_linkedin" },
      { id: "d5",  day: "Day 5",  title: "Follow-up email",     channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d8",  day: "Day 8",  title: "Call and voicemail",  channel: "Call",     icon: "utility:call",        iconClass: "rp-day-icon rp-day-icon_call" },
      { id: "d11", day: "Day 11", title: "Value bump",          channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" },
      { id: "d14", day: "Day 14", title: "Break-up email",      channel: "Email",    icon: "utility:email",       iconClass: "rp-day-icon rp-day-icon_email" }
    ]
  }
];

export function getCadenceByKey(key) {
  return CADENCES.find((c) => c.key === key) || null;
}

export function getCadenceByName(name) {
  return CADENCES.find((c) => c.name === name) || null;
}

// Map a channel string (Email / Call / LinkedIn / SMS) to the utility icon
// and CSS action-icon-name the priority list uses when a lead's cadence is
// currently sitting on that channel step.
export function iconForChannel(channel) {
  switch (channel) {
    case "Email":
      return "utility:email";
    case "Call":
      return "utility:call";
    case "LinkedIn":
      return "utility:socialshare";
    case "SMS":
      return "utility:sms";
    default:
      return "utility:email";
  }
}
