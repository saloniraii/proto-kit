import { LightningElement, api } from "lwc";
import {
  publish,
  subscribe,
  unsubscribe,
  MessageContext
} from "lightning/messageService";
import { PRIORITY_SELECTION_CHANNEL, QUEUE_STATS_CHANNEL, PRIORITY_FILTER_CHANNEL } from "lightning/messageService";
import { iconForChannel } from "data/cadences";

/*
 * Signal-based Smart Queue.
 *
 * Each lead carries a propensity score (0-100) with banded urgency:
 *   >= 90  => "hot"     (red rail)
 *   75-89  => "warm"    (orange rail)
 *   < 75   => "neutral" (muted rail)
 *
 * Scoring rubric — sum of a lead's signals[].points equals its score.
 *   +40  inbound form submit / demo request     (decays 50% after 1 hr)
 *   +35  reply on any channel                   (decays 30% after 6 hr)
 *   +25  pricing / docs / proof page visit      (decays 50% after 24 hr)
 *   +15  job change / promotion into buying role (7-day window)
 *   +12  funding / exec change / acquisition    (30-day window)
 *   +10  email opened in last hour              (decays 80% after 24 hr)
 *   +8   ICP fit match                          (persistent)
 *   +5   champion already in account            (persistent)
 *   +5   peer/competitor account signal         (persistent)
 *   -10  recently contacted (auto-suppress)
 *   -5   opted out of a channel
 */

// Signal "kinds" feed icon + color band in the popover and right-rail card.
// Kinds: 'intent' | 'engagement' | 'fit' | 'negative'
// Version 5 PList - Icons: Ava=Email, Peter=LinkedIn, Orion=Call, Sofia=Email, Jacob=SMS, Marcus=WhatsApp
const LEADS = [
  // ===== HIGH PRIORITY - Due Soon =====
  {
    id: "o1",
    source: "outbound",
    type: "lead",
    name: "Ava Bennett",
    title: "Financial Director",
    company: "Cirrus",
    score: 95,
    whyNow: {
      text: "Competitor mentioned on Q3 earnings call + opened 3 prior emails",
      signalType: "fit"
    },
    actionIcon: "utility:email",
    actionChannel: "Email",
    cadence: {
      name: "Competitor-Aware Sequence",
      step: 2,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 2
    },
    agentDrafted: true,
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "3 weeks ago",
        from: "Sydney Webster",
        subject: "Thought on your Q3 earnings call",
        body: "Hi Ava, caught the competitor mention during the Q3 earnings call. If you're evaluating options, I'd be happy to share a two-page comparison covering close-cycle time, audit trail, and ERP integration cost. Worth a quick look?"
      },
      {
        id: "c2",
        channel: "linkedin",
        direction: "inbound",
        timestamp: "2 weeks ago",
        from: "Ava Bennett",
        body: "Thanks for the note — timely. I'll take a look."
      },
      {
        id: "c3",
        channel: "call",
        direction: "outbound",
        timestamp: "5 days ago",
        from: "Sydney Webster",
        duration: "18 min",
        outcome: "Connected",
        summary: [
          "Ava open to evaluating alternatives; budget set for Q4",
          "Wants a financial-close time comparison vs. current vendor",
          "CFO Robert Lin needs to be looped in before short-list",
          "Next step: send comparison doc + a 30-min CFO brief"
        ]
      }
    ],
    meta: {
      location: "Seattle, WA",
      timezone: "PT",
      localTime: "10:42 am",
      industry: "Cloud Infra",
      companySize: "1–5k",
      email: "ava.bennett@cirrus.com",
      phone: "+1 (206) 555-0189",
      linkedin: "linkedin.com/in/ava-bennett"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 35,
        label: "Reply on LinkedIn",
        detail: "Replied to outreach",
        ageLabel: "2 weeks ago"
      },
      {
        id: "s2",
        kind: "intent",
        points: 25,
        label: "Competitor signal",
        detail: "Mentioned competitor on Q3 call",
        ageLabel: "3 weeks ago"
      },
      {
        id: "s3",
        kind: "engagement",
        points: 20,
        label: "Call connected",
        detail: "18 min call, budget confirmed",
        ageLabel: "5 days ago"
      },
      {
        id: "s4",
        kind: "fit",
        points: 15,
        label: "Budget confirmed",
        detail: "Q4 budget allocated",
        ageLabel: "5 days ago"
      }
    ]
  },
  {
    id: "o2",
    source: "outbound",
    type: "lead",
    name: "Peter Parker",
    title: "Financial Director",
    company: "AeroGrid",
    score: 94,
    whyNow: {
      text: "Asked on LinkedIn for treasury tech recommendations 1wk ago",
      signalType: "intent"
    },
    actionIcon: "utility:socialshare",
    actionChannel: "LinkedIn",
    cadence: {
      name: "Public Intent Followup",
      step: 6,
      totalSteps: 10,
      isLastStep: false,
      dueInHours: -2
    },
    agentDrafted: true,
    conversation: [],
    meta: {
      location: "Denver, CO",
      timezone: "MT",
      localTime: "11:42 am",
      industry: "Aerospace",
      companySize: "1–5k",
      email: "peter.parker@aerogrid.com",
      phone: "+1 (303) 555-0103",
      linkedin: "linkedin.com/in/peter-parker"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 25,
        label: "Public buying intent",
        detail: "Asked LinkedIn for treasury tech recs",
        ageLabel: "1 week ago"
      },
      {
        id: "s2",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "Promoted to Financial Director",
        ageLabel: "3 weeks ago"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "Team growth",
        detail: "AeroGrid hiring 3 finance leads",
        ageLabel: "This month"
      },
      {
        id: "s4",
        kind: "fit",
        points: 12,
        label: "Funding event",
        detail: "AeroGrid Series D ($40M)",
        ageLabel: "June"
      },
      {
        id: "s5",
        kind: "fit",
        points: 12,
        label: "Exec change",
        detail: "New CFO 4 weeks ago",
        ageLabel: "4 weeks ago"
      },
      {
        id: "s6",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Finance buyer, 1k–5k employees",
        ageLabel: "Persistent"
      }
    ]
  },

  // ===== INBOUND — highest scores, SLA-sensitive =====
  // Lena Park (live escalation) - hidden for now, not handling live transfers yet

  // ===== OUTBOUND — intent-heavy, 80-90 =====
  {
    id: "o3",
    source: "outbound",
    type: "lead",
    name: "Orion Chiu",
    title: "Finance Director",
    company: "Kenton Energy",
    score: 84,
    whyNow: {
      text: "Kenton announced capex reprioritization yesterday",
      signalType: "fit"
    },
    actionIcon: "utility:call",
    actionChannel: "Call",
    cadence: {
      name: "Capex Shift Triggered Play",
      step: 3,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 5
    },
    agentDrafted: true,
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "6 weeks ago",
        from: "Sydney Webster",
        subject: "Quick note on the finance stack",
        body: "Hi Orion — a few peer energy teams we work with recently leaned on real-time scenario modeling during big operational shifts. If helpful, I can share a short read."
      },
      {
        id: "c2",
        channel: "email",
        direction: "inbound",
        timestamp: "5 weeks ago",
        from: "Orion Chiu",
        subject: "Re: Quick note on the finance stack",
        body: "Thanks — interesting. Send it over."
      },
      {
        id: "c3",
        channel: "email",
        direction: "outbound",
        timestamp: "5 weeks ago",
        from: "Sydney Webster",
        subject: "Re: Quick note on the finance stack",
        body: "Attached — would love 15 minutes to walk through the last slide if you're up for it."
      }
    ],
    meta: {
      location: "Houston, TX",
      timezone: "CT",
      localTime: "12:42 pm",
      industry: "Energy",
      companySize: "5–10k",
      email: "orion.chiu@kenton.com",
      phone: "+1 (713) 555-0119",
      linkedin: "linkedin.com/in/orion-chiu",
      opp: { label: "Active opp", value: "$420k" }
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 25,
        label: "Pricing page visit",
        detail: "Visited pricing twice",
        ageLabel: "This week"
      },
      {
        id: "s2",
        kind: "fit",
        points: 15,
        label: "Public intent",
        detail: "LinkedIn post on modernizing finance",
        ageLabel: "Last week"
      },
      {
        id: "s3",
        kind: "fit",
        points: 12,
        label: "Budget reprioritization",
        detail: "Kenton announced capex shift",
        ageLabel: "Yesterday"
      },
      {
        id: "s4",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened 3 of last 5 emails",
        ageLabel: "Recent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 12,
        label: "Exec change",
        detail: "New Finance Director",
        ageLabel: "5 weeks ago"
      },
      {
        id: "s6",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened Q4 proposal preview",
        ageLabel: "<1 hr ago"
      }
    ]
  },
  {
    id: "o4",
    source: "outbound",
    type: "lead",
    name: "Susan Chang",
    title: "VP of Finance",
    company: "Connected Innovations",
    score: 82,
    whyNow: {
      text: "Role change 2wk ago — now owns finance ops budget",
      signalType: "fit"
    },
    sla: { dueInMin: 4, label: "Respond in 4 M" },
    actionIcon: "utility:flow",
    actionChannel: "Flow",
    cadence: {
      name: "New VP Hire Play",
      step: 1,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 24
    },
    agentDrafted: true,
    conversation: [],
    meta: {
      location: "Boston, MA",
      timezone: "ET",
      localTime: "1:42 pm",
      industry: "IoT / Hardware",
      companySize: "500–1k",
      email: "susan.chang@ci.com",
      phone: "+1 (617) 555-0182",
      linkedin: "linkedin.com/in/susan-chang"
    },
    signals: [
      {
        id: "s1",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "Now owns finance ops budget",
        ageLabel: "2 weeks ago"
      },
      {
        id: "s2",
        kind: "intent",
        points: 15,
        label: "Reposted our content",
        detail: "Reposted HBR article in our category",
        ageLabel: "1 week ago"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "Team growth",
        detail: "Connected Innovations hiring 40+ eng",
        ageLabel: "This quarter"
      },
      {
        id: "s4",
        kind: "fit",
        points: 12,
        label: "Funding event",
        detail: "Series B extension announced",
        ageLabel: "Last month"
      },
      {
        id: "s5",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened 2 recent emails",
        ageLabel: "Recent"
      },
      {
        id: "s6",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Finance ops buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s7",
        kind: "fit",
        points: 7,
        label: "Champion referral",
        detail: "Referred us to her CFO",
        ageLabel: "3 weeks ago"
      }
    ]
  },
  {
    id: "o5",
    source: "outbound",
    type: "lead",
    name: "Jacob Webster",
    title: "Finance Lead",
    company: "Forest Trail",
    score: 80,
    whyNow: {
      text: "Forest Trail expanded into Texas — new regional team",
      signalType: "fit"
    },
    actionIcon: "utility:sms",
    actionChannel: "SMS",
    cadence: {
      name: "Regional Expansion Play",
      step: 4,
      totalSteps: 10,
      isLastStep: false,
      dueInHours: -8
    },
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "3 weeks ago",
        from: "Sydney Webster",
        subject: "Quick question on Texas expansion",
        body: "Hi Jacob — congrats on the TX move. Happy to share how two retail-chain finance leads we work with staged their regional tooling in the first 90 days."
      },
      {
        id: "c2",
        channel: "email",
        direction: "outbound",
        timestamp: "2 weeks ago",
        from: "Sydney Webster",
        subject: "Follow-up — Regional finance playbook",
        body: "Circling back. Still worth a 15-minute call? I'll send a one-pager after."
      },
      {
        id: "c3",
        channel: "call",
        direction: "outbound",
        timestamp: "1 week ago",
        from: "Sydney Webster",
        duration: "0 min",
        outcome: "Voicemail",
        summary: [
          "Left voicemail referencing regional-expansion playbook",
          "Asked for quick 15-minute callback"
        ]
      }
    ],
    meta: {
      location: "Portland, OR",
      timezone: "PT",
      localTime: "10:42 am",
      industry: "Outdoor retail",
      companySize: "200–500",
      email: "jacob.webster@foresttrail.com",
      phone: "+1 (503) 555-0164",
      linkedin: "linkedin.com/in/jacob-webster"
    },
    signals: [
      {
        id: "s1",
        kind: "fit",
        points: 15,
        label: "Market expansion",
        detail: "Expanded into Texas market",
        ageLabel: "2 weeks ago"
      },
      {
        id: "s2",
        kind: "fit",
        points: 15,
        label: "Team growth",
        detail: "Hiring 3 regional finance leads",
        ageLabel: "This month"
      },
      {
        id: "s3",
        kind: "intent",
        points: 15,
        label: "Requested stakeholder map",
        detail: "Asked for stakeholder map on last call",
        ageLabel: "Last call"
      },
      {
        id: "s4",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "New Finance Lead",
        ageLabel: "6 weeks ago"
      },
      {
        id: "s5",
        kind: "fit",
        points: 12,
        label: "Funding event",
        detail: "Forest Trail raised growth round",
        ageLabel: "Last quarter"
      },
      {
        id: "s6",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Regional finance buyer",
        ageLabel: "Persistent"
      }
    ]
  },

  {
    id: "o5b",
    source: "outbound",
    type: "lead",
    name: "Marcus Reid",
    title: "VP of Finance",
    company: "Apex Holdings",
    score: 78,
    whyNow: {
      text: "Visited pricing page twice this week",
      signalType: "intent"
    },
    actionIcon: "utility:flow",
    actionChannel: "Flow",
    cadence: {
      name: "Mid-Market Outbound",
      step: 2,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 1
    },
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "1 week ago",
        from: "Alex Johnson",
        subject: "Intro: treasury automation for Apex",
        body: "Hi Marcus — reaching out because Apex fits the profile of teams we've helped cut manual reconciliation time by 40%."
      }
    ],
    meta: {
      location: "Austin, TX",
      timezone: "CT",
      localTime: "11:30 am",
      industry: "Financial Services",
      companySize: "1–5k",
      email: "m.reid@apexholdings.com",
      phone: "+1 (512) 555-0142",
      linkedin: "linkedin.com/in/marcus-reid"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 30,
        label: "Pricing page visit",
        detail: "Visited pricing page twice this week",
        ageLabel: "This week"
      },
      {
        id: "s2",
        kind: "fit",
        points: 25,
        label: "ICP fit match",
        detail: "Mid-market financial services buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s3",
        kind: "engagement",
        points: 15,
        label: "Email opened",
        detail: "Opened intro email",
        ageLabel: "1 week ago"
      },
      {
        id: "s4",
        kind: "fit",
        points: 8,
        label: "Company growth",
        detail: "Headcount up 18% YoY",
        ageLabel: "Recent"
      }
    ]
  },
  {
    id: "o6",
    source: "outbound",
    type: "lead",
    name: "Nina Alvarez",
    title: "Controller",
    company: "Meridian Bank",
    score: 74,
    whyNow: {
      text: "Opened pricing page 3x in last 14 days",
      signalType: "intent"
    },
    actionIcon: "utility:email",
    actionChannel: "Email",
    cadence: {
      name: "Pricing-Page Revisit Nurture",
      step: 5,
      totalSteps: 5,
      isLastStep: true,
      dueInHours: -1
    },
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "4 weeks ago",
        from: "Sydney Webster",
        subject: "Pricing + packaging",
        body: "Hi Nina — per your recent pricing-page activity, sending over the 2-page pricing breakdown for mid-market banks."
      },
      {
        id: "c2",
        channel: "email",
        direction: "outbound",
        timestamp: "2 weeks ago",
        from: "Sydney Webster",
        subject: "Re: Pricing + packaging",
        body: "Quick follow-up — happy to scope a 15-minute walk-through if useful."
      }
    ],
    meta: {
      location: "Chicago, IL",
      timezone: "CT",
      localTime: "12:42 pm",
      industry: "Banking",
      companySize: "5–10k",
      email: "nina.alvarez@meridian.com",
      phone: "+1 (312) 555-0177",
      linkedin: "linkedin.com/in/nina-alvarez"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 25,
        label: "Pricing page visit",
        detail: "Opened pricing 3x in last 14 days",
        ageLabel: "2 weeks"
      },
      {
        id: "s2",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "Promoted to Controller",
        ageLabel: "5 weeks ago"
      },
      {
        id: "s3",
        kind: "fit",
        points: 12,
        label: "Funding event",
        detail: "Meridian Bank Series B",
        ageLabel: "Last quarter"
      },
      {
        id: "s4",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened 2 recent emails",
        ageLabel: "Recent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Financial services buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s6",
        kind: "fit",
        points: 4,
        label: "Champion in account",
        detail: "CFO previously engaged",
        ageLabel: "Persistent"
      }
    ]
  },
  // ===== CONTACTS / PERSON ACCOUNTS =====
  // Existing relationships that need outreach for a next action. They have
  // no propensity score — the badge slot shows "Contact" instead of
  // High/Med/Low. Sort them between the last Med lead and the first Low lead.
  {
    id: "c1",
    source: "outbound",
    type: "contact",
    name: "Isabel Moreno",
    title: "VP of Operations",
    company: "Coastline Logistics",
    score: 76,
    whyNow: {
      text: "Renewal conversation opens in 45 days",
      signalType: "engagement"
    },
    actionIcon: "utility:email",
    actionChannel: "Email",
    cadence: {
      name: "Renewal Check-in",
      step: 1,
      totalSteps: 3,
      isLastStep: false,
      dueInHours: 20
    },
    conversation: [],
    meta: {
      location: "Long Beach, CA",
      timezone: "PT",
      localTime: "9:42 am",
      industry: "Logistics",
      companySize: "1–5k",
      email: "isabel.moreno@coastlinelogistics.com",
      phone: "+1 (562) 555-0148",
      linkedin: "linkedin.com/in/isabel-moreno"
    },
    signals: []
  },
  {
    id: "c2",
    source: "outbound",
    type: "contact",
    name: "Devin Park",
    title: "Head of Customer Success",
    company: "Northlake Software",
    score: 76,
    whyNow: {
      text: "Quarterly business review scheduled next week",
      signalType: "engagement"
    },
    actionIcon: "utility:call",
    actionChannel: "Call",
    cadence: {
      name: "QBR Prep",
      step: 2,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 44
    },
    conversation: [],
    meta: {
      location: "Minneapolis, MN",
      timezone: "CT",
      localTime: "11:42 am",
      industry: "Software",
      companySize: "500–1k",
      email: "devin.park@northlakesw.com",
      phone: "+1 (612) 555-0177",
      linkedin: "linkedin.com/in/devin-park"
    },
    signals: []
  },
  {
    id: "c3",
    source: "outbound",
    type: "contact",
    name: "Harper Cole",
    title: "CFO",
    company: "Bright Mesa Health",
    score: 76,
    whyNow: {
      text: "Check-in due — no touchpoint in 60 days",
      signalType: "engagement"
    },
    actionIcon: "utility:socialshare",
    actionChannel: "LinkedIn",
    cadence: {
      name: "Relationship Nurture",
      step: 1,
      totalSteps: 2,
      isLastStep: false,
      dueInHours: 6
    },
    conversation: [],
    meta: {
      location: "Santa Fe, NM",
      timezone: "MT",
      localTime: "10:42 am",
      industry: "Healthcare",
      companySize: "1–5k",
      email: "harper.cole@brightmesa.com",
      phone: "+1 (505) 555-0189",
      linkedin: "linkedin.com/in/harper-cole"
    },
    signals: []
  },
  {
    id: "o5c",
    source: "outbound",
    type: "lead",
    name: "Elena Torres",
    title: "Finance Director",
    company: "Cascade Group",
    score: 72,
    whyNow: {
      text: "LinkedIn post about evaluating new vendors",
      signalType: "intent"
    },
    actionIcon: "utility:socialshare",
    actionChannel: "LinkedIn",
    cadence: {
      name: "Mid-Market Outbound",
      step: 1,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 12
    },
    conversation: [],
    meta: {
      location: "Denver, CO",
      timezone: "MT",
      localTime: "10:15 am",
      industry: "Professional Services",
      companySize: "500–1k",
      email: "e.torres@cascadegroup.com",
      phone: "+1 (720) 555-0198",
      linkedin: "linkedin.com/in/elena-torres"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 30,
        label: "Vendor evaluation signal",
        detail: "Posted about evaluating new vendors",
        ageLabel: "2 days ago"
      },
      {
        id: "s2",
        kind: "fit",
        points: 22,
        label: "ICP fit match",
        detail: "Finance buyer, professional services",
        ageLabel: "Persistent"
      },
      {
        id: "s3",
        kind: "fit",
        points: 12,
        label: "Company growth",
        detail: "Headcount up 25% YoY",
        ageLabel: "Recent"
      },
      {
        id: "s4",
        kind: "fit",
        points: 8,
        label: "Tech stack fit",
        detail: "Uses compatible ERP platform",
        ageLabel: "Persistent"
      }
    ]
  },
  {
    id: "o5d",
    source: "outbound",
    type: "lead",
    name: "David Chen",
    title: "Head of Finance",
    company: "Summit Capital",
    score: 68,
    whyNow: {
      text: "Role change — promoted 6 weeks ago",
      signalType: "fit"
    },
    actionIcon: "utility:email",
    actionChannel: "Email",
    cadence: {
      name: "New Executive Outbound",
      step: 3,
      totalSteps: 9,
      isLastStep: false,
      dueInHours: 20
    },
    conversation: [
      {
        id: "c1",
        channel: "email",
        direction: "outbound",
        timestamp: "3 weeks ago",
        from: "Alex Johnson",
        subject: "Congrats on the new role",
        body: "Hi David — congrats on the promotion. Teams at Summit's stage often find our platform helpful for scaling finance ops."
      },
      {
        id: "c2",
        channel: "email",
        direction: "outbound",
        timestamp: "1 week ago",
        from: "Alex Johnson",
        subject: "Re: Congrats on the new role",
        body: "Following up — happy to share a quick overview if the timing works."
      }
    ],
    meta: {
      location: "Seattle, WA",
      timezone: "PT",
      localTime: "9:00 am",
      industry: "Asset Management",
      companySize: "200–500",
      email: "d.chen@summitcapital.com",
      phone: "+1 (206) 555-0163",
      linkedin: "linkedin.com/in/david-chen-fin"
    },
    signals: [
      {
        id: "s1",
        kind: "fit",
        points: 28,
        label: "Job change",
        detail: "Promoted to Head of Finance",
        ageLabel: "6 weeks ago"
      },
      {
        id: "s2",
        kind: "fit",
        points: 20,
        label: "ICP fit match",
        detail: "Asset management finance buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s3",
        kind: "engagement",
        points: 12,
        label: "Email opened",
        detail: "Opened both outreach emails",
        ageLabel: "Recent"
      },
      {
        id: "s4",
        kind: "fit",
        points: 8,
        label: "Funding event",
        detail: "Summit Capital Fund III close",
        ageLabel: "Last quarter"
      }
    ]
  },

  // ===== SMS + WhatsApp — prospect-preferred async channels =====
  {
    id: "o7",
    source: "outbound",
    type: "lead",
    name: "Nolan Ward",
    title: "Head of FP&A",
    company: "Vantage Retail",
    score: 78,
    whyNow: {
      text: 'Texted back "send details" — prefers SMS for quick exchanges',
      signalType: "engagement"
    },
    actionIcon: "utility:sms",
    actionChannel: "SMS",
    cadence: {
      name: "SMS-Preferred Followup",
      step: 2,
      totalSteps: 3,
      isLastStep: false,
      dueInHours: 3
    },
    needsReply: true,
    conversation: [
      {
        id: "c1",
        channel: "sms",
        direction: "outbound",
        timestamp: "2 days ago",
        from: "Sydney Webster",
        body: "Hi Nolan — saw Vantage just centralized FP&A ops. Got a one-pager on close-cycle automation if useful. Quick look?"
      },
      {
        id: "c2",
        channel: "sms",
        direction: "inbound",
        timestamp: "Yesterday",
        from: "Nolan Ward",
        body: "Yes — send details."
      }
    ],
    meta: {
      location: "Atlanta, GA",
      timezone: "ET",
      localTime: "1:42 pm",
      industry: "Retail",
      companySize: "1–5k",
      email: "nolan.ward@vantageretail.com",
      phone: "+1 (404) 555-0188",
      linkedin: "linkedin.com/in/nolan-ward"
    },
    signals: [
      {
        id: "s1",
        kind: "engagement",
        points: 35,
        label: "SMS reply",
        detail: 'Texted "send details" yesterday',
        ageLabel: "Yesterday"
      },
      {
        id: "s2",
        kind: "intent",
        points: 15,
        label: "Docs page visit",
        detail: "Visited integration docs",
        ageLabel: "This week"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "Ops centralization",
        detail: "Vantage consolidated FP&A ops",
        ageLabel: "Last month"
      },
      {
        id: "s4",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "FP&A buyer, 1–5k employees",
        ageLabel: "Persistent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 5,
        label: "Peer account",
        detail: "Two peer retail finance teams using us",
        ageLabel: "Persistent"
      }
    ]
  },
  {
    id: "o8",
    source: "outbound",
    type: "lead",
    name: "Priya Sundar",
    title: "Regional CFO, APAC",
    company: "Helix Logistics",
    score: 74,
    whyNow: {
      text: "Asked to continue on WhatsApp — APAC timezone, async first",
      signalType: "engagement"
    },
    actionIcon: "utility:chat",
    actionChannel: "WhatsApp",
    cadence: {
      name: "APAC Timezone Nurture",
      step: 1,
      totalSteps: 3,
      isLastStep: false,
      dueInHours: 6
    },
    conversation: [
      {
        id: "c1",
        channel: "whatsapp",
        direction: "outbound",
        timestamp: "5 days ago",
        from: "Sydney Webster",
        body: "Hi Priya — congrats on the regional CFO appointment. Happy to share how APAC peers have sequenced treasury + close automation post-appointment."
      },
      {
        id: "c2",
        channel: "whatsapp",
        direction: "inbound",
        timestamp: "3 days ago",
        from: "Priya Sundar",
        body: "Thanks — WhatsApp is easiest given timezones. Send the peer case study when you can."
      }
    ],
    meta: {
      location: "Singapore",
      timezone: "SGT",
      localTime: "1:42 am",
      industry: "Logistics",
      companySize: "5–10k",
      email: "priya.sundar@helixlogistics.com",
      phone: "+65 8555 0144",
      linkedin: "linkedin.com/in/priya-sundar"
    },
    signals: [
      {
        id: "s1",
        kind: "engagement",
        points: 25,
        label: "WhatsApp reply",
        detail: "Opted to continue on WhatsApp",
        ageLabel: "3 days ago"
      },
      {
        id: "s2",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "Promoted to Regional CFO, APAC",
        ageLabel: "4 weeks ago"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "Team growth",
        detail: "Helix expanding APAC finance team",
        ageLabel: "This quarter"
      },
      {
        id: "s4",
        kind: "fit",
        points: 12,
        label: "Funding event",
        detail: "Helix Series C announced",
        ageLabel: "Last month"
      },
      {
        id: "s5",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "APAC finance buyer",
        ageLabel: "Persistent"
      }
    ]
  }
];

// V4 why-now overrides — one signal noun phrase + date
const V4_WHY_NOW = {
  o1: "Competitor mention · 2wk ago",
  o2: "LinkedIn buying intent · 1wk ago",
  o3: "Capex reprioritization · yesterday",
  o4: "Promoted to VP Finance · 2wk ago",
  o5: "Texas expansion · this month",
  c1: "23 new hires eligible · this week",
  o7: "Requested details · yesterday",
  o8: "Requested peer case study · 3 days ago",
  i3: "Integration & security eval · today"
};

const FILTERS_V4 = [
  { id: "all", label: "All", kind: "primary" },
  { id: "v4-replies", label: "Replies", kind: "primary" },
  { id: "v4-outreach", label: "Outreach", kind: "primary" }
];

// Single-select primary filter. 'channel:*' variants filter by actionChannel.
const FILTERS = [
  { id: "all", label: "All", kind: "primary" },
  { id: "inbound", label: "Inbound", kind: "primary" },
  { id: "outbound", label: "Outbound", kind: "primary" },
  { id: "needs-reply", label: "Needs reply", kind: "primary" },
  { id: "hot", label: "High", kind: "primary" }
];

const CHANNEL_FILTERS = [
  {
    id: "all",
    label: "All",
    kind: "channel",
    icon: null
  },
  {
    id: "channel:Email",
    label: "Email",
    kind: "channel",
    icon: "utility:email"
  },
  { id: "channel:Call", label: "Call", kind: "channel", icon: "utility:call" },
  {
    id: "channel:LinkedIn",
    label: "LinkedIn",
    kind: "channel",
    icon: "utility:socialshare"
  },
  { id: "channel:SMS", label: "SMS", kind: "channel", icon: "utility:sms" },
  { id: "channel:Flow", label: "Flow", kind: "channel", icon: "utility:flow" }
];

function scoreBand(score) {
  if (score >= 90) return "hot";
  if (score >= 75) return "warm";
  return "neutral";
}

// Contact/person-account records have no propensity score. They render a
// neutral placeholder in the badge slot instead of High/Med/Low.
function getContactBadge() {
  return {
    text: "Contact",
    className: "propensity-badge propensity-badge-contact",
    leftClassName: "propensity-badge-left propensity-badge-left-contact"
  };
}

function getPropensityBadge(score) {
  if (score >= 90) {
    return {
      text: "High",
      className: "propensity-badge propensity-badge-hot",
      leftClassName: "propensity-badge-left propensity-badge-left-hot"
    };
  }
  if (score >= 75) {
    return {
      text: "Med",
      className: "propensity-badge propensity-badge-warm",
      leftClassName: "propensity-badge-left propensity-badge-left-warm"
    };
  }
  if (score >= 50) {
    return {
      text: "Low",
      className: "propensity-badge propensity-badge-neutral",
      leftClassName: "propensity-badge-left propensity-badge-left-neutral"
    };
  }
  return {
    text: "Cold",
    className: "propensity-badge propensity-badge-cold",
    leftClassName: "propensity-badge-left propensity-badge-left-cold"
  };
}

function slaBand(dueInMin) {
  if (dueInMin == null) return null;
  if (dueInMin <= 5) return "sla-urgent";
  if (dueInMin <= 15) return "sla-soon";
  if (dueInMin <= 60) return "sla-neutral";
  return "sla-hidden";
}

function decorateSignal(s, enabledKinds) {
  const sign = s.points >= 0 ? "+" : "−";
  const enabled = !enabledKinds || enabledKinds[s.kind] !== false;
  return {
    ...s,
    pointsLabel: `${sign}${Math.abs(s.points)}`,
    pillClass: `signal-pill signal-pill-${s.kind}${enabled ? "" : " signal-pill-disabled"}`,
    rowClass: `signal-row signal-row-${s.kind}${enabled ? "" : " signal-row-disabled"}`
  };
}

const SCORE_FACTOR_DEFS = [
  {
    id: "intent",
    label: "Intent",
    description: "Form fills, pricing visits, demo requests"
  },
  {
    id: "engagement",
    label: "Engagement",
    description: "Replies, opens, meeting accepts"
  },
  { id: "fit", label: "Fit", description: "ICP, role, funding, exec change" },
  {
    id: "negative",
    label: "Negative",
    description: "Recently contacted, opted out"
  }
];

function computeEffectiveScore(lead, enabledKinds) {
  if (!lead) return 0;
  const signals = lead.signals || [];
  // If we have no signals or every kind is enabled, defer to the stored score
  // (some leads have decorative/stored scores that don't perfectly equal signal sum).
  const allEnabled = SCORE_FACTOR_DEFS.every(
    (f) => enabledKinds[f.id] !== false
  );
  if (allEnabled || signals.length === 0) return lead.score;
  return signals.reduce((sum, s) => {
    if (enabledKinds[s.kind] === false) return sum;
    return sum + (Number(s.points) || 0);
  }, 0);
}

export default class FigmaPriorityListV2 extends LightningElement {

  // This lightweight pub/sub shim (see lightning/messageService) has no real
  // wire adapter behind MessageContext — @wire(MessageContext) throws a
  // constructor error here. publish()/subscribe() only use this field as a
  // truthy readiness gate, so a plain field is all that's needed.
  messageContext = true;

  @api version = 1;

  get isVersion7Or8() {
    return (
      this.version === 7 ||
      this.version === 8 ||
      this.version === 9 ||
      this.version === 10 ||
      this.version === 11 ||
      this.version === 12 ||
      this.version === 13 ||
      this.version === 14
    );
  }

  activeFilterId = "all";
  activeCadenceName = null; // Deprecated, use activeCadenceNames
  activeCadenceNames = [];
  searchTerm = "";
  selectedItemId = null;
  openPopoverId = null;
  openPriorityPopoverId = null;
  priorityPopoverStyle = "";
  openOverflowMenuId = null;
  completedIds = {};
  _injectionNonce = 0;
  escalationSeconds = 60;
  highlightNewCount = 0;
  settingsOpen = false;
  enabledKinds = { intent: true, engagement: true, fit: true, negative: true };
  cadenceFilterOpen = false;
  cadenceFilterStyle = "";
  _escalationIntervalId = null;
  _escalationExpired = false;
  _priorityFilterSub = null;

  @api
  republishStats() {
    this.publishStatsSoon(0);
  }

  @api
  nextAfter(currentId) {
    const visible = this.items;
    if (!visible.length) return null;
    const idx = visible.findIndex((it) => it.id === currentId);
    let nextId;
    if (idx === -1) {
      nextId = visible[0].id;
    } else {
      // Skip the current row (it's about to be marked complete) and take the one after it,
      // wrapping to the top of the remaining rows.
      const remaining = visible.filter((it) => it.id !== currentId);
      if (!remaining.length) return null;
      nextId = (visible[idx + 1] && visible[idx + 1].id) || remaining[0].id;
    }
    const lead = LEADS.find((it) => it.id === nextId);
    return lead ? this.toSelectionPayload(lead) : null;
  }

  @api
  markCompleted(id) {
    if (!id) return;
    this.completedIds = { ...this.completedIds, [id]: true };
    this.publishStatsSoon(0);
  }

  @api
  getLeadById(id) {
    if (!id) return null;
    return LEADS.find((it) => it.id === id) || null;
  }

  @api
  addLeads(newLeads, options = {}) {
    // V10 Review Prospects flow injects freshly enrolled prospects into
    // the Live Priority List. Convert each incoming prospect shape into
    // the LEADS shape the list expects, avoid duplicates by id, then
    // force a re-render by touching a tracked field.
    //
    // Newly enrolled prospects are the freshest signal in the queue, so
    // (1) unshift them onto the top of LEADS and (2) score them at 95
    // which puts them in the "hot" band per scoreBand() — this way the
    // priority list's descending sort keeps them at the top.
    if (!Array.isArray(newLeads) || !newLeads.length) return;

    // Use the passed-in cadence when Review Prospects tells us which one
    // to enroll into; fall back to the previous hardcoded shape only if
    // the caller didn't provide one (defensive).
    const cadenceInfo = options.cadence || null;
    const cadenceName = cadenceInfo?.name || "Review Prospects Cadence";
    const cadenceSteps = Array.isArray(cadenceInfo?.steps)
      ? cadenceInfo.steps
      : [];
    const totalSteps =
      cadenceInfo?.totalSteps || cadenceSteps.length || 5;
    const startStep = Math.max(
      1,
      Math.min(options.startStep || 1, totalSteps)
    );
    // The action channel/icon for the prospect's row comes from the
    // cadence step they're currently sitting on (step index is 1-based).
    const currentStep = cadenceSteps[startStep - 1];
    const currentChannel = currentStep?.channel || "Email";
    const currentIcon = currentStep?.icon || iconForChannel(currentChannel);
    const isLastStep = startStep >= totalSteps;

    const toInsert = [];
    for (const p of newLeads) {
      if (LEADS.find((l) => l.id === p.id)) continue;
      toInsert.push({
        id: p.id,
        source: "outbound",
        type: "lead",
        name: p.name,
        title: p.title,
        company: p.company,
        score: 95,
        whyNow: {
          text: p.why || "Just enrolled via Review Prospects",
          signalType: "fit"
        },
        actionIcon: currentIcon,
        actionChannel: currentChannel,
        cadence: {
          name: cadenceName,
          step: startStep,
          totalSteps,
          isLastStep,
          dueInHours: 2,
          steps: cadenceSteps.map((s) => ({ ...s }))
        },
        agentDrafted: true,
        conversation: [],
        meta: {
          email: p.email || "",
          phone: p.phone || "",
          industry: p.industry || "",
          companySize: p.employees || ""
        },
        signals: []
      });
    }
    if (toInsert.length) LEADS.unshift(...toInsert);
    // Nudge Lightning to re-read the LEADS-derived getter.
    this._injectionNonce = (this._injectionNonce || 0) + 1;
    // Nudge the queue strip so its counts update right away.
    this.publishStatsSoon(0);
  }

  @api
  advanceTo(payload) {
    if (!payload) return;
    this.selectedItemId = payload.id;
    this.openPopoverId = null;
    if (this.messageContext) {
      publish(this.messageContext, PRIORITY_SELECTION_CHANNEL, payload);
    }
    this.dispatchEvent(new CustomEvent("priorityselect", { detail: payload }));
  }

  connectedCallback() {
    this._outsideClickHandler = this.handleOutsideClick.bind(this);
    this._keydownHandler = this.handleKeydown.bind(this);
    document.addEventListener("click", this._outsideClickHandler, true);
    document.addEventListener("keydown", this._keydownHandler);
    this._startEscalationTimer();
    this._applyHandoffFromStorage();
  }

  _applyHandoffFromStorage() {
    let raw = null;
    try {
      raw = sessionStorage.getItem("priorityListHandoff");
      if (raw) sessionStorage.removeItem("priorityListHandoff");
    } catch {
      return;
    }
    if (!raw) return;
    let handoff;
    try {
      handoff = JSON.parse(raw);
    } catch {
      return;
    }
    if (!handoff || (handoff.ts && Date.now() - handoff.ts > 60000)) return;
    if (handoff.filterId) this.activeFilterId = handoff.filterId;
    if (Number.isFinite(handoff.highlightNewCount)) {
      this.highlightNewCount = handoff.highlightNewCount;
    }
    if (handoff.autoSelectTop) this._pendingAutoSelectTop = true;
  }

  _startEscalationTimer() {
    if (this._escalationIntervalId) return;
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this._escalationIntervalId = setInterval(() => {
      if (this.escalationSeconds > 0) {
        this.escalationSeconds -= 1;
        if (this.escalationSeconds === 0) {
          this._escalationExpired = true;
          this._stopEscalationTimer();
          // Force a re-render so the expired row drops out.
          this.completedIds = { ...this.completedIds };
          this.publishStatsSoon(0);
        }
      } else {
        this._stopEscalationTimer();
      }
    }, 1000);
  }

  _stopEscalationTimer() {
    if (this._escalationIntervalId) {
      clearInterval(this._escalationIntervalId);
      this._escalationIntervalId = null;
    }
  }

  _formatTimer(totalSec) {
    const s = Math.max(0, totalSec | 0);
    return `0:${String(s).padStart(2, "0")}`;
  }

  renderedCallback() {
    if (!this._statsPublished && this.messageContext) {
      this._statsPublished = true;
      // Initial publish is deferred and then repeated briefly so subscribers mounting slightly
      // later than us (e.g. the empty-state dashboard) still pick up stats. LMS does not replay.
      this.publishStatsSoon(0);
      this.publishStatsSoon(250);
      this.publishStatsSoon(1000);
    }
    if (this._pendingAutoSelectTop) {
      const top = this.items[0];
      if (top) {
        this._pendingAutoSelectTop = false;
        this.selectedItemId = top.id;
        const srcItem = LEADS.find((it) => it.id === top.id);
        if (srcItem) {
          const payload = this.toSelectionPayload(srcItem);
          this.dispatchEvent(
            new CustomEvent("priorityselect", { detail: payload })
          );
          if (this.messageContext) {
            publish(this.messageContext, PRIORITY_SELECTION_CHANNEL, payload);
          }
        }
      }
    }
    if (!this._priorityFilterSub && this.messageContext) {
      this._priorityFilterSub = subscribe(
        this.messageContext,
        PRIORITY_FILTER_CHANNEL,
        (msg) => {
          const next = (msg && msg.filterId) || "all";
          const highlight =
            msg && Number.isFinite(msg.highlightNewCount)
              ? msg.highlightNewCount
              : 0;
          const filterChanged = next !== this.activeFilterId;
          if (filterChanged) this.activeFilterId = next;
          this.highlightNewCount = highlight;
          if (filterChanged || highlight) this.publishStatsSoon(0);
        }
      );
    }
  }

  publishStatsSoon(delay) {
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    setTimeout(() => {
      if (this.messageContext) {
        publish(
          this.messageContext,
          QUEUE_STATS_CHANNEL,
          this.computeQueueStats()
        );
      }
    }, delay);
  }

  computeQueueStats() {
    const completed = this.completedIds || {};
    const enabled = this.enabledKinds;
    // eslint-disable-next-line no-unused-vars
    const _injNonce = this._injectionNonce;
    const v = Number(this.version);
    const showContacts = v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
    const list = LEADS.slice()
      .filter((it) => showContacts || it.type !== "contact")
      .map((it) => ({ ...it, score: computeEffectiveScore(it, enabled) }))
      .filter((it) => !completed[it.id])
      .sort((a, b) => b.score - a.score);
    const byChannelMap = {};
    list.forEach((it) => {
      const ch = it.actionChannel || "Other";
      byChannelMap[ch] = (byChannelMap[ch] || 0) + 1;
    });
    const top = list[0];
    return {
      total: list.length,
      inboundCount: list.filter((it) => it.source === "inbound").length,
      outboundCount: list.filter((it) => it.source === "outbound").length,
      hotCount: list.filter((it) => it.score >= 90).length,
      needsReplyCount: list.filter((it) => it.needsReply).length,
      slaAtRiskCount: list.filter(
        (it) => it.sla && it.sla.dueInMin != null && it.sla.dueInMin <= 15
      ).length,
      lastTouchCount: list.filter((it) => it.cadence && it.cadence.isLastStep)
        .length,
      byChannel: Object.keys(byChannelMap).map((ch) => ({
        channel: ch,
        count: byChannelMap[ch]
      })),
      topLead: top ? this.toSelectionPayload(top) : null,
      activeFilterId: this.activeFilterId
    };
  }

  toSelectionPayload(item) {
    return {
      id: item.id,
      type: item.type,
      source: item.source,
      name: item.name,
      subtitle: `${item.title} \u2022 ${item.company}`,
      title: item.title,
      company: item.company,
      whyNow: item.whyNow?.text || "",
      score: item.score,
      scoreBand: scoreBand(item.score),
      actionIcon: item.actionIcon,
      actionChannel: item.actionChannel,
      sla: item.sla || null,
      needsReply: !!item.needsReply,
      signals: item.signals || [],
      meta: item.meta || null,
      cadence: item.cadence || null,
      conversation: item.conversation || [],
      agentDrafted: !!item.agentDrafted,
      escalation: item.escalation || null,
      recordUrl: item.recordUrl || "#"
    };
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._outsideClickHandler, true);
    document.removeEventListener("keydown", this._keydownHandler);
    this._stopEscalationTimer();
    if (this._priorityFilterSub) {
      unsubscribe(this._priorityFilterSub);
      this._priorityFilterSub = null;
    }
  }

  handleOutsideClick(event) {
    // Only the score popover, priority-why popover, and cadence filter use the document listener;
    // the settings popover is dismissed via its own backdrop element.
    if (
      !this.openPopoverId &&
      !this.openPriorityPopoverId &&
      !this.cadenceFilterOpen
    )
      return;
    const path = event.composedPath ? event.composedPath() : [];
    if (this.openPopoverId) {
      const insideScorePopover = path.some(
        (el) =>
          el &&
          el.classList &&
          (el.classList.contains("score-popover") ||
            el.classList.contains("score-pill-btn"))
      );
      if (!insideScorePopover) this.openPopoverId = null;
    }
    if (this.openPriorityPopoverId) {
      const insidePriorityPopover = path.some(
        (el) =>
          el &&
          el.classList &&
          (el.classList.contains("priority-why-popover") ||
            el.classList.contains("propensity-badge-left"))
      );
      if (!insidePriorityPopover) {
        this.openPriorityPopoverId = null;
        this.priorityPopoverStyle = "";
      }
    }
    if (this.cadenceFilterOpen) {
      const insideCadenceFilter = path.some(
        (el) =>
          el &&
          el.classList &&
          (el.classList.contains("cadence-filter-dropdown") ||
            el.classList.contains("cadence-filter-btn"))
      );
      if (!insideCadenceFilter) {
        this.cadenceFilterOpen = false;
        this.cadenceFilterStyle = "";
      }
    }
  }

  handleKeydown(event) {
    if (event.key === "Escape") {
      if (this.openPopoverId) this.openPopoverId = null;
      if (this.openPriorityPopoverId) {
        this.openPriorityPopoverId = null;
        this.priorityPopoverStyle = "";
      }
      if (this.cadenceFilterOpen) {
        this.cadenceFilterOpen = false;
        this.cadenceFilterStyle = "";
      }
      if (this.settingsOpen) this.settingsOpen = false;
    }
  }

  get isVersion2() {
    // Treat V2 and V3 as the new-look baseline; V3 diverges from V2 only where
    // a specific isVersion3 check exists.
    const v = Number(this.version);
    return v === 2 || v === 3 || v === 4 || v === 5;
  }

  get isVersion3() {
    const v = Number(this.version);
    return v === 3 || v === 5;
  }

  get isVersion4() {
    return Number(this.version) === 4;
  }

  get isVersion6() {
    return Number(this.version) === 6;
  }

  get isVersion9() {
    return Number(this.version) === 9;
  }

  get isCombinedFilterRow() {
    return this.isPlistVersion || this.isVersion4 || this.isVersion6;
  }

  // V9: bring back the "All / Inbound / Outbound / Needs reply / High"
  // segmented filter switcher from V1's priority list, as its own full-width
  // row below the channel icon buttons — not squeezed inline next to them
  // the way V4's combined row does it (V9's row is too narrow for that).
  get showSegmentedFilterBelowCombinedRow() {
    return this.isVersion9;
  }


  get isPlistVersion() {
    const v = Number(this.version);
    const isPlist =
      v === 5 || v === 7 || v === 8 || v === 9 || v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
    console.log(
      "PList V5/V7/V8 check: version=" + this.version + ", isPlist=" + isPlist
    );
    return isPlist;
  }

  get showScorePill() {
    // Hide score pill for PList Version 5
    return !this.isPlistVersion;
  }

  get showSearch() {
    // Only hide search for Version 5 and Version 7 (isPlistVersion)
    return !this.isPlistVersion;
  }

  get showPropensitySort() {
    return !this.isVersion2;
  }

  get showSettingsGear() {
    return (
      this.isVersion2 &&
      !this.isVersion3 &&
      !this.isVersion4 &&
      !this.isVersion6
    );
  }

  get showDummySettingsGear() {
    // V3 (but NOT PList V5) shows a non-functional dummy settings gear
    return this.isVersion3 && !this.isPlistVersion;
  }

  get priorityClass() {
    if (this.isVersion9)
      return "priority priority-v2 priority-v3 priority-plist priority-v9";
    if (this.isPlistVersion)
      return "priority priority-v2 priority-v3 priority-plist";
    if (this.isVersion6) return "priority priority-v2 priority-v3 priority-v4";
    if (this.isVersion4) return "priority priority-v2 priority-v3 priority-v4";
    if (this.isVersion3) return "priority priority-v2 priority-v3";
    return this.isVersion2 ? "priority priority-v2" : "priority";
  }

  get scoreFactorOptions() {
    return SCORE_FACTOR_DEFS.map((f) => {
      const enabled = this.enabledKinds[f.id] !== false;
      return {
        ...f,
        enabled,
        rowClass: enabled
          ? "settings-factor settings-factor-on"
          : "settings-factor settings-factor-off"
      };
    });
  }

  handleToggleSettings(event) {
    if (event) event.stopPropagation();
    this.settingsOpen = !this.settingsOpen;
  }

  handleCloseSettings(event) {
    if (event) event.stopPropagation();
    this.settingsOpen = false;
  }

  handleToggleFactor(event) {
    const id = event.currentTarget.dataset.factor;
    if (!id) return;
    const next = { ...this.enabledKinds };
    if (typeof event.currentTarget.checked === "boolean") {
      next[id] = event.currentTarget.checked;
    } else {
      next[id] = next[id] === false ? true : false;
    }
    this.enabledKinds = next;
    this.publishStatsSoon(0);
  }

  handleResetFactors() {
    this.enabledKinds = {
      intent: true,
      engagement: true,
      fit: true,
      negative: true
    };
    this.publishStatsSoon(0);
  }

  get filters() {
    if (this.isVersion4 || this.isVersion6) {
      return FILTERS_V4.map((f) => {
        const active = f.id === this.activeFilterId;
        return {
          ...f,
          className: active ? "filter-seg filter-seg-active" : "filter-seg",
          ariaSelected: active ? "true" : "false"
        };
      });
    }
    const v2 = this.isVersion2;
    const v3 = this.isVersion3;
    return FILTERS.filter((f) => !(v2 && f.id === "hot"))
      .filter((f) => !(v3 && f.id === "needs-reply"))
      .map((f) => {
        const active = f.id === this.activeFilterId;
        return {
          ...f,
          className: active ? "filter-seg filter-seg-active" : "filter-seg",
          ariaSelected: active ? "true" : "false"
        };
      });
  }

  get channelFilters() {
    return CHANNEL_FILTERS.map((f) => {
      const active = f.id === this.activeFilterId;
      return {
        ...f,
        className: active ? "channel-btn channel-btn-active" : "channel-btn",
        channelStandaloneClass: active
          ? "channel-standalone-btn channel-standalone-btn-active"
          : "channel-standalone-btn",
        ariaSelected: active ? "true" : "false"
      };
    });
  }

  get isListEmpty() {
    const v = Number(this.version);
    // Only show empty state for V13/V14
    if (v !== 13 && v !== 14) return false;
    return this.items.length === 0;
  }

  get items() {
    const q = (this.searchTerm || "").trim().toLowerCase();
    const filter = this.activeFilterId;
    const selectedId = this.selectedItemId;
    const openId = this.openPopoverId;
    const v = Number(this.version);

    const completed = this.completedIds || {};
    const enabled = this.enabledKinds;
    // Touching _injectionNonce makes this getter reactive to addLeads()
    // mutations of the module-level LEADS array — without this read, LWC
    // would cache the previous LEADS.slice() result and freshly enrolled
    // prospects would not appear until another tracked field changed.
    // eslint-disable-next-line no-unused-vars
    const _injNonce = this._injectionNonce;
    const showContacts = v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
    return LEADS.slice()
      .filter((it) => showContacts || it.type !== "contact")
      .map((it) => {
        let item = { ...it, score: computeEffectiveScore(it, enabled) };

        // Version 5 specific icon overrides - matching the screenshot
        if (v === 5) {
          if (item.id === "o1") {
            // Ava Bennett - Email
            item = {
              ...item,
              actionIcon: "utility:email",
              actionChannel: "Email"
            };
          } else if (item.id === "o2") {
            // Peter Parker - LinkedIn
            item = {
              ...item,
              actionIcon: "utility:socialshare",
              actionChannel: "LinkedIn"
            };
          } else if (item.id === "o3") {
            // Orion Chiu - Call
            item = {
              ...item,
              actionIcon: "utility:call",
              actionChannel: "Call"
            };
          } else if (item.id === "o4") {
            // Sofia Reyes - Email
            item = {
              ...item,
              actionIcon: "utility:email",
              actionChannel: "Email"
            };
          } else if (item.id === "o5") {
            // Jacob Webster - SMS
            item = { ...item, actionIcon: "utility:sms", actionChannel: "SMS" };
          } else if (item.id === "o6") {
            // Marcus Reid - WhatsApp
            item = {
              ...item,
              actionIcon: "utility:chat",
              actionChannel: "WhatsApp"
            };
          }
        }

        return item;
      })
      .sort((a, b) => b.score - a.score)
      .filter((it) => {
        if (completed[it.id]) return false;
        if (it.escalation && this._escalationExpired && it.id !== selectedId)
          return false;
        if (filter === "inbound" && it.source !== "inbound") return false;
        if (filter === "outbound" && it.source !== "outbound") return false;
        if (filter === "needs-reply" && !it.needsReply) return false;
        if (filter === "v4-replies") {
          const hasInboundReply = (it.conversation || []).some(
            (e) => e.direction === "inbound"
          );
          if (!it.needsReply && !hasInboundReply && !it.escalation)
            return false;
        }
        if (filter === "v4-outreach") {
          const hasInboundReply = (it.conversation || []).some(
            (e) => e.direction === "inbound"
          );
          if (it.source === "inbound" || it.needsReply || hasInboundReply)
            return false;
        }
        // Multi-select cadence filter (applies across all primary filters)
        if (
          this.activeCadenceNames &&
          this.activeCadenceNames.length > 0 &&
          (!it.cadence || !this.activeCadenceNames.includes(it.cadence.name))
        )
          return false;
        if (filter === "hot" && it.score < 90) return false;
        if (
          filter === "sla-at-risk" &&
          !(it.sla && it.sla.dueInMin != null && it.sla.dueInMin <= 15)
        )
          return false;
        if (filter === "last-touch" && !(it.cadence && it.cadence.isLastStep))
          return false;
        if (filter.startsWith && filter.startsWith("channel:")) {
          const ch = filter.slice("channel:".length);
          if (it.actionChannel !== ch) return false;
        }
        if (q) {
          const hay =
            `${it.name} ${it.title} ${it.company} ${it.whyNow?.text || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((it, idx) => {
        const v2 = this.isVersion2;
        const v4 = this.isVersion4 || this.isVersion6;
        const v5 = this.isPlistVersion;
        const v13v14 = v === 13 || v === 14;
        const band = scoreBand(it.score);
        const sla = it.sla
          ? { ...it.sla, band: slaBand(it.sla.dueInMin) }
          : null;
        const isCampaign = it.type === "campaign";
        const isPopoverOpen = it.id === openId;
        const decoratedSignals = (it.signals || []).map((s) =>
          decorateSignal(s, enabled)
        );
        const isEscalationRow = !!it.escalation;
        const isEscalation = isEscalationRow && it.id !== selectedId;
        const escalationLabel = isEscalation
          ? `Accept in ${this._formatTimer(this.escalationSeconds)}`
          : null;
        const escalationPillClass = isEscalation
          ? this.escalationSeconds <= 10
            ? "escalation-pill escalation-pill-critical"
            : "escalation-pill"
          : null;
        const isNewHighlight =
          this.highlightNewCount > 0 && idx < this.highlightNewCount;
        // V5: Hide SLA pills (inbound response badges) - focusing on outbound only
        const showSlaPill =
          !v5 && !isEscalationRow && !!(sla && sla.band !== "sla-hidden");
        // V5/V7: Hide outbound badge (all items are outbound for MVP)
        const showSourcePill =
          !v5 &&
          (it.source === "outbound" || (sla && sla.band === "sla-hidden"));
        const showLastTouch = !!(it.cadence && it.cadence.isLastStep);
        // V2 momentum line — touch count + reply recency, derived from conversation
        const convo = it.conversation || [];
        const outboundCount = convo.filter(
          (e) => e.direction === "outbound"
        ).length;
        let latestInbound = null;
        for (let i = convo.length - 1; i >= 0; i -= 1) {
          if (convo[i].direction === "inbound") {
            latestInbound = convo[i];
            break;
          }
        }
        const touchLabel =
          outboundCount === 1 ? "1 touch" : `${outboundCount} touches`;
        const replyLabel = latestInbound
          ? `replied ${latestInbound.timestamp}`
          : "no reply";
        const cadenceLineText =
          outboundCount > 0 ? `${touchLabel} · ${replyLabel}` : "";
        const showCadenceLineV2 =
          v2 &&
          !!cadenceLineText &&
          !(v4 && it.source === "inbound") &&
          !(v4 && !!latestInbound) &&
          !(v4 && !!it.cadence) &&
          !v5;
        const cadenceLineClass =
          it.cadence && it.cadence.isLastStep
            ? "row-cadence-v2 row-cadence-v2-last"
            : "row-cadence-v2";
        // V2: cap right-column pills to a single highest-priority one.
        // V2 drops "source" entirely (the why-now copy already conveys inbound/outbound).
        // Priority: escalation > SLA > new > last-touch > cadence-due.
        // V5: Add cadence due badge for items with dueInHours <= 6 (within 6 hours)
        const showCadenceDue =
          v5 &&
          it.cadence &&
          it.cadence.dueInHours != null &&
          it.cadence.dueInHours >= 0 &&
          it.cadence.dueInHours <= 6;
        const pillKind = isEscalation
          ? "escalation"
          : showSlaPill
            ? "sla"
            : isNewHighlight
              ? "new"
              : showLastTouch
                ? "last-touch"
                : showCadenceDue
                  ? "cadence-due"
                  : !v2 && showSourcePill
                    ? "source"
                    : null;
        return {
          ...it,
          scoreBand: band,
          sla,
          isCampaign,
          isEscalation,
          escalationLabel,
          escalationPillClass,
          isNewHighlight,
          rowClass: [
            "row",
            v2 ? "row-v2" : "",
            `row-band-${band}`,
            it.id === selectedId ? "row-selected" : "",
            it.source === "inbound" ? "row-inbound" : "row-outbound",
            isEscalation ? "row-escalation" : "",
            isNewHighlight ? "row-new-highlight" : ""
          ]
            .filter(Boolean)
            .join(" "),
          scorePillClass: `score-pill-btn score-pill score-pill-${band}`,
          railClass: `row-rail row-rail-${band}`,
          slaPillClass: sla ? `sla-pill sla-pill-${sla.band}` : null,
          sourcePillClass:
            it.source === "inbound"
              ? "source-pill source-pill-inbound"
              : "source-pill",
          whyNowIcon: this.whyNowIconFor(it.whyNow?.signalType),
          whyNowText: this.plistWhyNowText(it),
          propensityBadgeText: (it.type === "contact"
            ? getContactBadge()
            : getPropensityBadge(it.score)).text,
          propensityBadgeClass: (it.type === "contact"
            ? getContactBadge()
            : getPropensityBadge(it.score)).className,
          propensityBadgeLeftClass: (it.type === "contact"
            ? getContactBadge()
            : getPropensityBadge(it.score)).leftClassName,
          whyNowTextV4: v4
            ? it.cadence
              ? `Step ${it.cadence.step} of ${it.cadence.totalSteps} in ${it.cadence.name}`
              : V4_WHY_NOW[it.id] || it.whyNow?.text || ""
            : null,
          cadenceDueBadge: (() => {
            if (!it.cadence || it.cadence.dueInHours == null) return null;

            // V4: show for dueInHours <= 24
            // V5: show only for dueInHours <= 6 (within 6 hours) or overdue
            const h = it.cadence.dueInHours;
            const showForV4 = v4 && h <= 24;
            const showForV5 = v5 && h >= 0 && h <= 6;

            if (!showForV4 && !showForV5) return null;

            if (h < 0)
              return {
                label: "Overdue",
                className: "cadence-due-badge cadence-due-overdue"
              };

            // V5: Abbreviated format "Due in X H"
            if (v5 && h <= 6) {
              return {
                label: h === 1 ? "Due in 1 H" : `Due in ${h} H`,
                className: "cadence-due-badge cadence-due-today"
              };
            }

            // V4: Full format
            if (v4 && h <= 24)
              return {
                label: h === 1 ? "Due in 1 Hour" : `Due in ${h} Hours`,
                className: "cadence-due-badge cadence-due-today"
              };
            return null;
          })(),
          // V1 shows every pill independently; V2 collapses to one
          // by priority (escalation > sla > new > last-touch > source).
          showSlaPill: v2 ? pillKind === "sla" : showSlaPill,
          showSlaPillV4:
            v4 && !isEscalation && !!(sla && sla.band !== "sla-hidden"),
          slaShortLabel:
            v4 && sla && sla.dueInMin != null ? `${sla.dueInMin} M` : null,
          showSourcePill: v2 ? pillKind === "source" : showSourcePill,
          showLastTouch: v4
            ? false
            : v2
              ? pillKind === "last-touch"
              : showLastTouch,
          showEscalationPill: v2 ? pillKind === "escalation" : isEscalation,
          showNewPill: v2 ? pillKind === "new" : isNewHighlight,
          showCadenceDueBadge: v5 && pillKind === "cadence-due",
          showTitleCompany: true,
          showCadenceLineV2: !v5 && showCadenceLineV2,
          cadenceLineText,
          cadenceLineClass,
          showWhyNowLine: !v5,
          // V5: Touch summary (shown in tooltip or as text for non-cadence leads)
          touchSummaryText: (() => {
            if (!v5) return "";
            const conv = it.conversation || [];
            const touchCount = conv.length;
            const rawChannel = it.actionChannel || "Email";
            const channelActionMap = {
              Email: "Send Email",
              Call: "Make a Call",
              LinkedIn: "Send LinkedIn Message",
              SMS: "Send SMS"
            };
            const action = channelActionMap[rawChannel] || rawChannel;

            if (touchCount === 0) {
              return `First Touch: ${action}`;
            }

            if (it.cadence && it.cadence.isLastStep) {
              return `Last Touch: ${action}`;
            }

            const stepNum =
              it.cadence && it.cadence.step ? it.cadence.step : "";
            // V9/V10/V11: sequence dots are windowed/truncated, so surface the
            // total step count in the tooltip as the source of truth on hover.
            if (
              (this.version === 9 ||
                this.version === 10 ||
                this.version === 11 ||
                this.version === 12 ||
                this.version === 13 ||
                this.version === 14) &&
              it.cadence &&
              it.cadence.totalSteps
            ) {
              return `Step ${stepNum} of ${it.cadence.totalSteps}: ${action}`;
            }
            return `Step ${stepNum}: ${action}`;
          })(),
          // V5: Only show touch summary line if no cadence sequence
          showTouchSummaryLine:
            v5 && !(it.cadence && it.cadence.step && it.cadence.totalSteps),
          // V5: Show "First Touch" badge for leads without conversation history
          showFirstTouchBadge:
            v5 && (!it.conversation || it.conversation.length === 0),
          // V5: Show cadence sequence visualization
          showCadenceSequenceV5:
            v5 && it.cadence && it.cadence.step && it.cadence.totalSteps,
          cadenceSequenceSteps: (() => {
            if (!v5 || !it.cadence) return [];
            const currentStep = it.cadence.step || 1;
            const totalSteps = it.cadence.totalSteps || 4;

            // V9/V10: long sequences get windowed down to a few dots around
            // the current step, with a "+N" chip standing in for everything
            // else that got trimmed off (eng asked for a subtle overflow
            // signal). Same treatment for both versions.
            const isWindowedVersion =
              this.version === 9 ||
              this.version === 10 ||
              this.version === 11 ||
              this.version === 12 ||
              this.version === 13 ||
              this.version === 14;
            const WINDOW_BEFORE = 1;
            const WINDOW_AFTER = 2;
            const needsWindow =
              isWindowedVersion &&
              totalSteps > WINDOW_BEFORE + WINDOW_AFTER + 1;

            const windowStart = needsWindow
              ? Math.max(1, currentStep - WINDOW_BEFORE)
              : 1;
            const windowEnd = needsWindow
              ? Math.min(totalSteps, currentStep + WINDOW_AFTER)
              : totalSteps;

            const steps = [];

            // V13/V14: Show overflow on LEFT for Peter Parker only (example of deep-in-cadence)
            const showLeftOverflow = v13v14 && it.id === "o2" && needsWindow && windowStart > 1;
            if (showLeftOverflow) {
              const skipped = windowStart - 1;
              steps.push({
                stepNum: "overflow-left",
                isOverflow: true,
                overflowLabel: `+${skipped}`
              });
            }

            // Generate steps with icons based on actionIcon (current action needed)
            for (let i = windowStart; i <= windowEnd; i++) {
              const isPast = i < currentStep;
              const isCurrent = i === currentStep;

              // Use the actionIcon for the current step - this shows what action seller needs to take
              const icon = isCurrent ? it.actionIcon : "utility:email";

              steps.push({
                stepNum: i,
                icon,
                isCurrent,
                className: isCurrent
                  ? "cadence-step cadence-step-current"
                  : isPast
                    ? "cadence-step cadence-step-complete"
                    : "cadence-step cadence-step-future"
              });
            }

            // Overflow chip for steps trimmed off the end of the window
            // (Show on right for everyone EXCEPT Peter Parker on V13/V14)
            if (!showLeftOverflow) {
              const remaining = totalSteps - windowEnd;
              if (needsWindow && remaining > 0) {
                steps.push({
                  stepNum: "overflow",
                  isOverflow: true,
                  overflowLabel: `+${remaining}`
                });
              }
            }

            return steps;
          })(),
          showActionRing: !v5,
          lastTouchTitle: it.cadence
            ? `Final step of '${it.cadence.name}' — decide to re-queue or break up`
            : "",
          // V5/V7: Hide agent sparkle icon
          showAgentSparkle:
            !v5 &&
            !!it.agentDrafted &&
            (it.actionChannel === "Email" ||
              it.actionIcon === "utility:email" ||
              it.actionIcon === "utility:reply"),
          agentSparkleIcon: v2
            ? "utility:einstein_sparkle"
            : "utility:sparkles",
          agentSparkleClass: v2
            ? "agent-sparkle agent-sparkle-v2"
            : "agent-sparkle",
          v4ActionLabel: v4
            ? (() => {
                if (it.source === "inbound") return `Respond to ${it.name}`;
                if (it.needsReply) return `Follow up with ${it.name}`;
                const channelVerb =
                  it.actionChannel === "Call"
                    ? "Call"
                    : it.actionChannel === "Email"
                      ? "Email"
                      : "Message";
                return `${channelVerb} ${it.name}`;
              })()
            : null,
          isPopoverOpen,
          popoverAriaExpanded: isPopoverOpen ? "true" : "false",
          popoverId: `score-popover-${it.id}`,
          decoratedSignals,
          // V5: Show propensity badge on left, due/overdue text on right, overflow menu
          // Don't show due text if showing escalation or "Respond in X" SLA pill
          // CAN show alongside cadence, new, last-touch, or no badge
          showDueText:
            this.isPlistVersion &&
            it.sla &&
            it.sla.dueInMin != null &&
            pillKind !== "sla" &&
            pillKind !== "escalation",
          dueLabel: (() => {
            if (!this.isPlistVersion || !it.sla || it.sla.dueInMin == null)
              return null;
            const m = it.sla.dueInMin;
            if (m < 0) return "Overdue";
            if (m < 60) return `Due in ${m} M`;
            const h = Math.floor(m / 60);
            return `Due in ${h} H`;
          })(),
          dueTextClass: (() => {
            if (!this.isPlistVersion || !it.sla || it.sla.dueInMin == null)
              return null;
            const m = it.sla.dueInMin;
            if (m < 0) return "due-text due-text-overdue";
            return "due-text due-text-due";
          })(),
          isOverflowMenuOpen: this.openOverflowMenuId === it.id,
          overflowMenuAriaExpanded:
            this.openOverflowMenuId === it.id ? "true" : "false",
          isPriorityPopoverOpen: v5 && it.id === this.openPriorityPopoverId,
          priorityPopoverAriaExpanded:
            v5 && it.id === this.openPriorityPopoverId ? "true" : "false",
          priorityPopoverTitle: `${getPropensityBadge(it.score).text === "Med" ? "Medium" : getPropensityBadge(it.score).text} Priority`,
          priorityReasons: (() => {
            if (!v5) return [];
            const top3 = (it.signals || [])
              .slice()
              .sort((a, b) => Math.abs(b.points) - Math.abs(a.points))
              .slice(0, 3);
            return top3.map((s, i) => ({
              id: `pr-${i}`,
              text: `${s.label} — ${s.detail}`
            }));
          })()
        };
      });
  }

  whyNowIconFor(signalType) {
    if (signalType === "intent") return "utility:touch_action";
    if (signalType === "engagement") return "utility:reply";
    if (signalType === "fit") return "utility:trending";
    return "utility:info";
  }

  plistWhyNowText(item) {
    // PList Version 5: Show "Step X · Cadence Name" for cadence items
    // Otherwise show formatted signal insight

    if (!this.isPlistVersion) return item.whyNow?.text || "";

    // If item has cadence, show step info instead of signal
    if (item.cadence && item.cadence.step && item.cadence.name) {
      return `Step ${item.cadence.step} · ${item.cadence.name}`;
    }

    const originalText = item.whyNow?.text || "";

    // Agent action (no date)
    if (originalText.includes("Agent is transferring a live call")) {
      return "Live call transfer";
    }

    // Customer action (engagement)
    if (originalText.includes("Replied to Intro Email 12 min ago")) {
      return "Email reply · 12 min ago";
    }

    if (originalText.includes("LinkedIn DM reply earlier today")) {
      return "DM reply · earlier today";
    }

    if (originalText.includes("Asked on LinkedIn for treasury tech")) {
      return "Treasury tech inquiry · 1wk ago";
    }

    if (originalText.includes('Texted back "send details"')) {
      return "SMS reply · just now";
    }

    if (originalText.includes("Asked to continue on WhatsApp")) {
      return "WhatsApp request · today";
    }

    if (originalText.includes("48-hour followup window after webinar")) {
      return "Webinar followup · 48hr window";
    }

    if (originalText.includes("Weekly cadence — sends tomorrow")) {
      return "Cadence send · tomorrow 8am";
    }

    // Company/Market signals (fit)
    if (
      originalText.includes("Kenton announced capex reprioritization yesterday")
    ) {
      return "Budget shift announced · yesterday";
    }

    if (originalText.includes("Competitor mentioned on Q3 earnings call")) {
      return "Competitor mention · Q3 call";
    }

    if (
      originalText.includes("Role change 2wk ago — now owns finance ops budget")
    ) {
      return "Role change · 2wk ago";
    }

    if (originalText.includes("Forest Trail expanded into Texas")) {
      return "TX expansion · new team";
    }

    if (originalText.includes("New hires added: 23 contacts")) {
      return "New contacts · 23 eligible";
    }

    // Intent signals
    if (originalText.includes("Opened pricing page 3x")) {
      return "Pricing page views · 3x in 14d";
    }

    // Default: return original
    return originalText;
  }

  get itemCount() {
    return this.items.length;
  }

  get metaRefreshLabel() {
    return this.isVersion4 || this.isVersion6 || this.isPlistVersion
      ? "Updated just now"
      : "Refreshed just now";
  }

  get showCadenceChips() {
    return (
      (this.isVersion4 || this.isVersion6) &&
      this.activeFilterId === "v4-outreach"
    );
  }

  get cadenceOptions() {
    const seen = new Set();
    const options = [{ label: "All cadences", value: "" }];
    LEADS.forEach((it) => {
      if (
        it.cadence &&
        it.source === "outbound" &&
        !seen.has(it.cadence.name)
      ) {
        seen.add(it.cadence.name);
        options.push({ label: it.cadence.name, value: it.cadence.name });
      }
    });
    return options;
  }

  get statFilterActive() {
    return ["sla-at-risk", "needs-reply", "hot", "last-touch"].includes(
      this.activeFilterId
    );
  }

  get activeFilterLabel() {
    switch (this.activeFilterId) {
      case "sla-at-risk":
        return "SLA at risk";
      case "needs-reply":
        return "Needs reply";
      case "hot":
        return "High";
      case "last-touch":
        return "Last touch";
      default:
        return "";
    }
  }

  handleClearStatFilter() {
    this.activeFilterId = "all";
    if (this.messageContext) {
      publish(this.messageContext, PRIORITY_FILTER_CHANNEL, {
        filterId: "all"
      });
    }
    this.publishStatsSoon(0);
  }

  get showEmpty() {
    return this.items.length === 0;
  }

  get showOldEmpty() {
    const v = Number(this.version);
    // For V13/V14, use the new empty state (isListEmpty)
    if (v === 13 || v === 14) return false;
    // For other versions, show old empty state
    return this.items.length === 0;
  }

  handleFilter(event) {
    const id = event.currentTarget.dataset.id;
    if (id) {
      this.activeFilterId = id;
      this.highlightNewCount = 0;
      if (id !== "v4-outreach") this.activeCadenceName = null;
    }
  }

  handleCadenceChange(event) {
    this.activeCadenceName = event.detail.value || null;
  }

  handleSearch(event) {
    this.searchTerm = event.target.value;
  }

  handleScorePillClick(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    this.openPopoverId = this.openPopoverId === id ? null : id;
  }

  handlePriorityBadgeClick(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (this.openPriorityPopoverId === id) {
      this.openPriorityPopoverId = null;
      this.priorityPopoverStyle = "";
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      // Position popover above the badge with 16px gap
      this.priorityPopoverStyle = `top:${rect.top - 16}px;left:${rect.left}px;transform:translateY(-100%);`;
      this.openPriorityPopoverId = id;
      this.openPopoverId = null;
    }
  }

  handleSelectRow(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this.selectedItemId = id;
    this.openPopoverId = null;
    this.openOverflowMenuId = null;
    const item = LEADS.find((it) => it.id === id);
    if (!item) return;
    const payload = this.toSelectionPayload(item);
    this.dispatchEvent(new CustomEvent("priorityselect", { detail: payload }));
    if (this.messageContext) {
      publish(this.messageContext, PRIORITY_SELECTION_CHANNEL, payload);
    }
  }

  handleOverflowMenuClick(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    this.openOverflowMenuId = this.openOverflowMenuId === id ? null : id;
    this.openPopoverId = null;
  }

  handleOverflowMenuAction(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    const action = event.currentTarget.dataset.action;
    console.log("Overflow menu action:", action, "for item:", id);
    // Close the menu
    this.openOverflowMenuId = null;
    // Dispatch event for parent to handle
    this.dispatchEvent(
      new CustomEvent("overflowaction", {
        detail: { id, action }
      })
    );
  }

  handleAction(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    const item = LEADS.find((it) => it.id === id);
    this.dispatchEvent(
      new CustomEvent("priorityaction", {
        detail: {
          id,
          type: item ? item.type : null,
          actionIcon: item ? item.actionIcon : null
        }
      })
    );
  }

  handleClose() {
    this.dispatchEvent(new CustomEvent("close"));
  }

  handleFilterClick(event) {
    // V5: Toggle cadence filter dropdown
    if (this.cadenceFilterOpen) {
      this.cadenceFilterOpen = false;
      this.cadenceFilterStyle = "";
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      this.cadenceFilterStyle = `top:${rect.bottom + 8}px;left:${rect.left}px;`;
      this.cadenceFilterOpen = true;
    }
  }

  handleCadenceFilterSelect(event) {
    const cadenceName = event.currentTarget.dataset.cadence;

    // Multi-select: toggle cadence in array
    if (!cadenceName) {
      // "All cadences" - clear all
      this.activeCadenceNames = [];
    } else {
      if (!this.activeCadenceNames) {
        this.activeCadenceNames = [];
      }
      const index = this.activeCadenceNames.indexOf(cadenceName);
      if (index > -1) {
        // Remove if already selected
        this.activeCadenceNames = this.activeCadenceNames.filter(
          (c) => c !== cadenceName
        );
      } else {
        // Add if not selected
        this.activeCadenceNames = [...this.activeCadenceNames, cadenceName];
      }
    }
    // Keep dropdown open for multi-select
  }

  handleClearCadenceFilter() {
    this.activeCadenceNames = [];
    this.cadenceFilterOpen = false;
    this.cadenceFilterStyle = "";
  }

  get cadenceFilterOptions() {
    if (!this.isPlistVersion) return [];

    const seen = new Set();
    const options = [
      {
        label: "All cadences",
        value: "",
        isAll: true,
        isActive:
          !this.activeCadenceNames || this.activeCadenceNames.length === 0,
        buttonClass:
          !this.activeCadenceNames || this.activeCadenceNames.length === 0
            ? "cadence-filter-option cadence-filter-option-all active"
            : "cadence-filter-option cadence-filter-option-all"
      }
    ];

    LEADS.forEach((it) => {
      if (it.cadence && it.cadence.name && !seen.has(it.cadence.name)) {
        seen.add(it.cadence.name);
        const isActive =
          this.activeCadenceNames &&
          this.activeCadenceNames.includes(it.cadence.name);
        options.push({
          label: it.cadence.name,
          value: it.cadence.name,
          isAll: false,
          isActive,
          buttonClass: isActive
            ? "cadence-filter-option active"
            : "cadence-filter-option"
        });
      }
    });

    return options;
  }

  get cadenceFilterCount() {
    return this.activeCadenceNames ? this.activeCadenceNames.length : 0;
  }

  get isCadenceFilterActive() {
    return (
      this.isPlistVersion &&
      this.activeCadenceNames &&
      this.activeCadenceNames.length > 0
    );
  }
}
