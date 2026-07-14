import { LightningElement, api, wire } from "lwc";
import {
  publish,
  subscribe,
  unsubscribe,
  MessageContext
} from "lightning/messageService";
import PRIORITY_CHANNEL from "@salesforce/messageChannel/PrioritySelection__c";
import QUEUE_STATS_CHANNEL from "@salesforce/messageChannel/QueueStats__c";
import PRIORITY_FILTER_CHANNEL from "@salesforce/messageChannel/PriorityFilter__c";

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
const LEADS = [
  // ===== INBOUND — highest scores, SLA-sensitive =====
  {
    id: "i1",
    source: "inbound",
    type: "lead",
    name: "Lena Park",
    title: "VP Finance",
    company: "Ironclad",
    score: 98,
    whyNow: {
      text: "Agent is transferring a live call — 60s to accept",
      signalType: "intent"
    },
    actionIcon: "utility:call",
    actionChannel: "Call",
    needsReply: true,
    agentDrafted: true,
    conversation: [
      {
        id: "la1",
        channel: "voice",
        direction: "inbound",
        timestamp: "40 sec ago",
        from: "Lena Park",
        body: "Hi — I was hoping to learn more about 529 college savings plans."
      },
      {
        id: "la2",
        channel: "voice",
        direction: "outbound",
        timestamp: "30 sec ago",
        from: "Agentforce",
        agentAuthor: true,
        body: "A 529 is a tax-advantaged savings plan designed for education costs — earnings grow tax-free when used for qualified expenses like tuition, books, and room & board. You can contribute on any schedule, and most states offer a deduction on top of the federal benefits."
      },
      {
        id: "la3",
        channel: "voice",
        direction: "inbound",
        timestamp: "15 sec ago",
        from: "Lena Park",
        body: "That helps. I'd like to speak to someone about it."
      },
      {
        id: "la4",
        channel: "voice",
        direction: "outbound",
        timestamp: "10 sec ago",
        from: "Agentforce",
        agentAuthor: true,
        body: "One moment — connecting you with a specialist now."
      },
      {
        id: "la5",
        channel: "voice",
        direction: "outbound",
        timestamp: "5 sec ago",
        from: "Sydney Webster",
        staged: true,
        body: "Hi Lena, this is Sydney — thanks for hanging on. Happy to walk you through 529 options. Are you thinking about this for a specific child or just exploring?"
      },
      {
        id: "la6",
        channel: "voice",
        direction: "inbound",
        timestamp: "3 sec ago",
        from: "Lena Park",
        staged: true,
        body: "Exploring for now — my daughter is four, so we have some runway. Mostly want to understand the tax piece and whether it locks us into one state."
      },
      {
        id: "la7",
        channel: "voice",
        direction: "outbound",
        timestamp: "Just now",
        from: "Sydney Webster",
        staged: true,
        body: "Great question — you can pick any state's plan regardless of where you live, and most families optimize for state tax deduction first. Let me pull up the comparison for California so we can look at it together."
      }
    ],
    meta: {
      location: "San Francisco, CA",
      timezone: "PT",
      localTime: "10:42 am",
      industry: "Legal SaaS",
      companySize: "500–1k",
      email: "lena.park@ironclad.com",
      phone: "+1 (415) 555-0142",
      linkedin: "linkedin.com/in/lena-park",
      opp: { label: "Active opp", value: "$220k" }
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 40,
        label: "Inbound form submit",
        detail: "Self-submitted demo form",
        ageLabel: "4 min ago"
      },
      {
        id: "s2",
        kind: "intent",
        points: 25,
        label: "Pricing page visit",
        detail: "Viewed pricing + ROI calculator",
        ageLabel: "Today"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "Job change",
        detail: "Promoted to VP Finance",
        ageLabel: "2 weeks ago"
      },
      {
        id: "s4",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened Q4 outreach this hour",
        ageLabel: "<1 hr ago"
      },
      {
        id: "s5",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Finance buyer, 500–2k employees",
        ageLabel: "Persistent"
      }
    ]
  },

  // ===== OUTBOUND — intent-heavy, 80-90 =====
  {
    id: "o1",
    source: "outbound",
    type: "lead",
    name: "Ava Bennett",
    title: "Financial Director",
    company: "Cirrus",
    score: 94,
    whyNow: {
      text: "Competitor mentioned on Q3 earnings call + opened 3 prior emails",
      signalType: "fit"
    },
    actionIcon: "utility:send",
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
      phone: "+1 (206) 555-0155",
      linkedin: "linkedin.com/in/ava-bennett",
      opp: { label: "Active opp", value: "$180k" }
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 25,
        label: "Pricing page visit",
        detail: "Browsed pricing + comparison",
        ageLabel: "5 days ago"
      },
      {
        id: "s2",
        kind: "intent",
        points: 25,
        label: "Proof page visit",
        detail: "Read competitor battlecard page",
        ageLabel: "Yesterday"
      },
      {
        id: "s3",
        kind: "fit",
        points: 12,
        label: "Competitor signal",
        detail: "Competitor mentioned on Q3 earnings",
        ageLabel: "2 weeks ago"
      },
      {
        id: "s4",
        kind: "fit",
        points: 12,
        label: "Exec change",
        detail: "New CRO signals spend shift",
        ageLabel: "3 weeks ago"
      },
      {
        id: "s5",
        kind: "engagement",
        points: 10,
        label: "Email engagement",
        detail: "Opened 3 prior emails",
        ageLabel: "This month"
      },
      {
        id: "s6",
        kind: "fit",
        points: 5,
        label: "Champion in account",
        detail: "Prior demo with FP&A lead",
        ageLabel: "Persistent"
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
    score: 91,
    whyNow: {
      text: "Asked on LinkedIn for treasury tech recommendations 1wk ago",
      signalType: "intent"
    },
    actionIcon: "utility:chat",
    actionChannel: "LinkedIn",
    cadence: {
      name: "Public Intent Followup",
      step: 1,
      totalSteps: 3,
      isLastStep: false,
      dueInHours: -3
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
    actionIcon: "utility:send",
    actionChannel: "Email",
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
    actionIcon: "utility:call",
    actionChannel: "Call",
    cadence: {
      name: "Regional Expansion Play",
      step: 4,
      totalSteps: 4,
      isLastStep: true,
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

  // ===== warm outbound — 65-79 =====
  {
    id: "o9",
    source: "outbound",
    type: "lead",
    name: "Marcus Cole",
    title: "Director of Benefits",
    company: "Northstar HR",
    score: 78,
    whyNow: {
      text: "Downloaded retirement plan guide + 3 page visits this week",
      signalType: "intent"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Retirement Plan Outreach",
      step: 2,
      totalSteps: 5,
      isLastStep: false,
      dueInHours: 1
    },
    conversation: [],
    meta: {
      location: "Chicago, IL",
      industry: "Benefits / HR",
      companySize: "500–1k",
      email: "marcus.cole@northstarhr.com",
      linkedin: "linkedin.com/in/marcus-cole"
    },
    signals: [
      {
        id: "s1",
        kind: "intent",
        points: 25,
        label: "Content download",
        detail: "Downloaded retirement plan guide",
        ageLabel: "Today"
      },
      {
        id: "s2",
        kind: "engagement",
        points: 15,
        label: "Multi-page visit",
        detail: "3 pages, including pricing",
        ageLabel: "This week"
      },
      {
        id: "s3",
        kind: "engagement",
        points: 10,
        label: "Email opened",
        detail: "Opened prior outreach 2x",
        ageLabel: "2 days ago"
      },
      {
        id: "s4",
        kind: "fit",
        points: 18,
        label: "ICP fit match",
        detail: "Mid-market HR buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 10,
        label: "Q4 enrollment window",
        detail: "Buying season active",
        ageLabel: "This quarter"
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
    actionIcon: "utility:send",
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
  {
    id: "o10",
    source: "outbound",
    type: "lead",
    name: "Dana Liu",
    title: "Head of People",
    company: "Vertex Bio",
    score: 72,
    whyNow: {
      text: "Attended Q4 webinar — 48hr followup window open",
      signalType: "engagement"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Post-Webinar Followup",
      step: 1,
      totalSteps: 3,
      isLastStep: false,
      dueInHours: 12
    },
    conversation: [],
    meta: {
      location: "Boston, MA",
      industry: "Biotech",
      companySize: "200–500",
      email: "dana.liu@vertexbio.com",
      linkedin: "linkedin.com/in/dana-liu"
    },
    signals: [
      {
        id: "s1",
        kind: "engagement",
        points: 30,
        label: "Webinar attendance",
        detail: "Attended Q4 live session",
        ageLabel: "1 day ago"
      },
      {
        id: "s2",
        kind: "engagement",
        points: 15,
        label: "Content replay",
        detail: "Returned to recording",
        ageLabel: "Today"
      },
      {
        id: "s3",
        kind: "fit",
        points: 15,
        label: "48-hour engagement window",
        detail: "Peak responsiveness now",
        ageLabel: "Active"
      },
      {
        id: "s4",
        kind: "fit",
        points: 8,
        label: "ICP fit match",
        detail: "Biotech HR buyer",
        ageLabel: "Persistent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 4,
        label: "Topic affinity",
        detail: "Engaged on benefits content",
        ageLabel: "Persistent"
      }
    ]
  },
  {
    id: "o11",
    source: "outbound",
    type: "lead",
    name: "Reggie Banks",
    title: "Treasurer",
    company: "Brightline Capital",
    score: 68,
    whyNow: {
      text: "Quarterly check-in cadence — step due tomorrow",
      signalType: "engagement"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Quarterly Check-In",
      step: 3,
      totalSteps: 5,
      isLastStep: false,
      dueInHours: 20
    },
    conversation: [],
    meta: {
      location: "New York, NY",
      industry: "Financial services",
      companySize: "1k–5k",
      email: "reggie.banks@brightlinecap.com",
      linkedin: "linkedin.com/in/reggie-banks"
    },
    signals: [
      {
        id: "s1",
        kind: "engagement",
        points: 20,
        label: "Newsletter engagement",
        detail: "Opened 4 of last 6 recaps",
        ageLabel: "Trailing 60d"
      },
      {
        id: "s2",
        kind: "engagement",
        points: 15,
        label: "Click-through",
        detail: "Clicked into full recap",
        ageLabel: "Last week"
      },
      {
        id: "s3",
        kind: "fit",
        points: 10,
        label: "Quarterly touch window",
        detail: "Step 3 of 5 in active sequence",
        ageLabel: "Scheduled"
      },
      {
        id: "s4",
        kind: "fit",
        points: 15,
        label: "ICP fit match",
        detail: "Treasury buyer profile",
        ageLabel: "Persistent"
      },
      {
        id: "s5",
        kind: "fit",
        points: 8,
        label: "Segment match",
        detail: "Mid-market financial services",
        ageLabel: "Persistent"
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
  },
  {
    id: "o12",
    source: "outbound",
    type: "lead",
    name: "Sofia Reyes",
    title: "VP People Ops",
    company: "Atlas Robotics",
    score: 88,
    whyNow: {
      text: "Reposted competitor outage thread on LinkedIn",
      signalType: "intent"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Public Signal Followup",
      step: 2,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 3
    },
    conversation: [],
    meta: {
      location: "Austin, TX",
      industry: "Robotics",
      companySize: "500–1k",
      email: "sofia.reyes@atlasrobotics.com",
      linkedin: "linkedin.com/in/sofia-reyes"
    },
    signals: [
      { id: "s1", kind: "intent", points: 30, label: "Public competitor signal", detail: "Engaged on outage post", ageLabel: "Today" },
      { id: "s2", kind: "engagement", points: 20, label: "Email opened", detail: "Opened intro outreach 2x", ageLabel: "Yesterday" },
      { id: "s3", kind: "fit", points: 18, label: "ICP fit match", detail: "People ops buyer profile", ageLabel: "Persistent" },
      { id: "s4", kind: "fit", points: 10, label: "Account expansion", detail: "Hired 40 in Q3", ageLabel: "Last 90d" },
      { id: "s5", kind: "engagement", points: 10, label: "Pricing page visit", detail: "Viewed twice this week", ageLabel: "This week" }
    ]
  },
  {
    id: "o13",
    source: "outbound",
    type: "lead",
    name: "Trevor Lin",
    title: "Sr. Director of Finance",
    company: "Halcyon Health",
    score: 81,
    whyNow: {
      text: "ERP migration RFP mentioned at HFMA conf",
      signalType: "fit"
    },
    actionIcon: "utility:call",
    actionChannel: "Call",
    cadence: {
      name: "Conference Followup",
      step: 2,
      totalSteps: 5,
      isLastStep: false,
      dueInHours: 8
    },
    conversation: [],
    meta: {
      location: "Nashville, TN",
      industry: "Healthcare",
      companySize: "1k–5k",
      email: "trevor.lin@halcyonhealth.com",
      linkedin: "linkedin.com/in/trevor-lin"
    },
    signals: [
      { id: "s1", kind: "fit", points: 25, label: "RFP signal", detail: "ERP migration mentioned at HFMA", ageLabel: "1wk ago" },
      { id: "s2", kind: "engagement", points: 15, label: "Booth visit", detail: "Stopped by Northstar booth", ageLabel: "1wk ago" },
      { id: "s3", kind: "fit", points: 18, label: "ICP fit", detail: "Healthcare finance buyer", ageLabel: "Persistent" },
      { id: "s4", kind: "engagement", points: 12, label: "Whitepaper download", detail: "ERP migration playbook", ageLabel: "Last week" },
      { id: "s5", kind: "fit", points: 11, label: "Account growth", detail: "Added 2 facilities in Q3", ageLabel: "Last 90d" }
    ]
  },
  {
    id: "o14",
    source: "outbound",
    type: "lead",
    name: "Hana Yamamoto",
    title: "Director of Finance",
    company: "Kestrel Aviation",
    score: 76,
    whyNow: {
      text: "Earnings call mentioned capex review",
      signalType: "intent"
    },
    actionIcon: "utility:chat",
    actionChannel: "LinkedIn",
    cadence: {
      name: "Earnings Trigger Play",
      step: 1,
      totalSteps: 4,
      isLastStep: false,
      dueInHours: 5
    },
    conversation: [],
    meta: {
      location: "Seattle, WA",
      industry: "Aviation",
      companySize: "5k+",
      email: "hana.yamamoto@kestrelair.com",
      linkedin: "linkedin.com/in/hana-yamamoto"
    },
    signals: [
      { id: "s1", kind: "intent", points: 25, label: "Earnings call mention", detail: "Capex review flagged", ageLabel: "3d ago" },
      { id: "s2", kind: "engagement", points: 14, label: "LinkedIn engagement", detail: "Liked Northstar post", ageLabel: "Yesterday" },
      { id: "s3", kind: "fit", points: 17, label: "ICP fit match", detail: "Finance buyer, 5k+ size", ageLabel: "Persistent" },
      { id: "s4", kind: "fit", points: 10, label: "Industry tailwind", detail: "Aviation capex cycle Q4", ageLabel: "This quarter" },
      { id: "s5", kind: "engagement", points: 10, label: "Page visit", detail: "Browsed product overview", ageLabel: "Last week" }
    ]
  },
  {
    id: "o15",
    source: "outbound",
    type: "lead",
    name: "Ben Okafor",
    title: "Head of FP&A",
    company: "Quanta Logistics",
    score: 71,
    whyNow: {
      text: "Onboarded last quarter — quarterly check-in cadence",
      signalType: "engagement"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Customer Expansion Nurture",
      step: 4,
      totalSteps: 6,
      isLastStep: false,
      dueInHours: 22
    },
    conversation: [],
    meta: {
      location: "Atlanta, GA",
      industry: "Logistics",
      companySize: "1k–5k",
      email: "ben.okafor@quantalog.com",
      linkedin: "linkedin.com/in/ben-okafor"
    },
    signals: [
      { id: "s1", kind: "engagement", points: 22, label: "Customer engagement", detail: "Logged in 14d in a row", ageLabel: "Today" },
      { id: "s2", kind: "fit", points: 15, label: "Expansion fit", detail: "Adjacent team using free tier", ageLabel: "Persistent" },
      { id: "s3", kind: "fit", points: 12, label: "ICP fit match", detail: "Logistics FP&A profile", ageLabel: "Persistent" },
      { id: "s4", kind: "engagement", points: 12, label: "Recent recap views", detail: "Opened last 3 recaps", ageLabel: "Trailing 30d" },
      { id: "s5", kind: "engagement", points: 10, label: "Support touchpoint", detail: "Submitted a how-to question", ageLabel: "Last week" }
    ]
  },
  {
    id: "o16",
    source: "outbound",
    type: "lead",
    name: "Iris Nakamura",
    title: "Controller",
    company: "Bluegrass Energy",
    score: 67,
    whyNow: {
      text: "Inherited finance ops 3wk ago — system review underway",
      signalType: "fit"
    },
    actionIcon: "utility:send",
    actionChannel: "Email",
    cadence: {
      name: "Role-Change Triggered Play",
      step: 1,
      totalSteps: 5,
      isLastStep: false,
      dueInHours: 30
    },
    conversation: [],
    meta: {
      location: "Louisville, KY",
      industry: "Energy / Utilities",
      companySize: "500–1k",
      email: "iris.nakamura@bluegrassenergy.com",
      linkedin: "linkedin.com/in/iris-nakamura"
    },
    signals: [
      { id: "s1", kind: "fit", points: 20, label: "Role change", detail: "Promoted to Controller", ageLabel: "3wk ago" },
      { id: "s2", kind: "engagement", points: 12, label: "Email opened", detail: "Opened welcome outreach", ageLabel: "Yesterday" },
      { id: "s3", kind: "fit", points: 15, label: "ICP fit match", detail: "Energy controller profile", ageLabel: "Persistent" },
      { id: "s4", kind: "fit", points: 10, label: "System-review window", detail: "Eval underway", ageLabel: "Active" },
      { id: "s5", kind: "engagement", points: 10, label: "Page visit", detail: "Viewed customer stories", ageLabel: "Last week" }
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
  { id: "hot", label: "Hot", kind: "primary" }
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
  }
];

const CHANNEL_TO_ICON = {
  Email: "utility:email",
  Call: "utility:call",
  LinkedIn: "utility:socialshare",
  SMS: "utility:sms",
  WhatsApp: "utility:chat"
};

const SEQUENCE_STEPS_BY_ID = {
  // Ava Bennett — Email at step 2/4
  o1: ["Email", "Email", "Call", "Email"],
  // Peter Parker — LinkedIn at step 1/3
  o2: ["LinkedIn", "Email", "Call"],
  // Orion Chiu — Call at step 3/4
  o3: ["Email", "Call", "Call", "Email"],
  // Susan Chang — Email at step 1/4
  o4: ["Email", "Call", "Email", "LinkedIn"],
  // Jacob Webster — Call at step 4/4
  o5: ["Email", "Call", "Email", "Call"],
  // Marcus Cole — Email at step 2/5
  o9: ["Email", "Email", "Call", "Email", "Call"],
  // Nina Alvarez — Email at step 5/5
  o6: ["Email", "Call", "Email", "LinkedIn", "Email"],
  // Dana Liu — Email at step 1/3
  o10: ["Email", "Call", "Email"],
  // Reggie Banks — Email at step 3/5
  o11: ["Email", "Email", "Email", "Call", "Email"],
  // Nolan Ward — SMS at step 2/3
  o7: ["Email", "SMS", "Email"],
  // Priya Sundar — WhatsApp at step 1/3
  o8: ["WhatsApp", "Email", "Email"],
  // Sofia Reyes — Email at step 2/4
  o12: ["LinkedIn", "Email", "Email", "Call"],
  // Trevor Lin — Call at step 2/5
  o13: ["Email", "Call", "Email", "Call", "Email"],
  // Hana Yamamoto — LinkedIn at step 1/4
  o14: ["LinkedIn", "Email", "Email", "Call"],
  // Ben Okafor — Email at step 4/6
  o15: ["Email", "Call", "Email", "Email", "LinkedIn", "Call"],
  // Iris Nakamura — Email at step 1/5
  o16: ["Email", "Call", "Email", "LinkedIn", "Email"]
};

const FALLBACK_STEP_CHANNELS = [
  "Email",
  "Call",
  "LinkedIn",
  "Email",
  "Call",
  "Email"
];

function buildSequenceSteps(it) {
  const c = it && it.cadence;
  if (!c) return [];
  const total = Math.max(Number(c.totalSteps) || 0, 0);
  const current = Math.max(Number(c.step) || 0, 0);
  const channels = SEQUENCE_STEPS_BY_ID[it.id] || FALLBACK_STEP_CHANNELS;
  const out = [];
  for (let i = 0; i < total; i += 1) {
    const channel = channels[i] || channels[channels.length - 1] || "Email";
    const icon = CHANNEL_TO_ICON[channel] || "utility:email";
    const isCurrent = i + 1 === current;
    const isDone = i + 1 < current;
    let cls = "row-step";
    if (isCurrent) cls += " row-step-current";
    else if (isDone) cls += " row-step-done";
    else cls += " row-step-pending";
    out.push({
      id: `${it.id}-step-${i + 1}`,
      icon,
      className: cls,
      label: `Step ${i + 1} of ${total} · ${channel}`
    });
  }
  return out;
}

function scoreBand(score) {
  if (score >= 90) return "hot";
  if (score >= 75) return "warm";
  return "neutral";
}

function getPropensityBadge(score) {
  if (score >= 90) {
    return {
      text: "Hot 🔥",
      className: "propensity-badge propensity-badge-hot",
      leftClassName: "propensity-badge-left propensity-badge-left-hot"
    };
  }
  if (score >= 75) {
    return {
      text: "Warm",
      className: "propensity-badge propensity-badge-warm",
      leftClassName: "propensity-badge-left propensity-badge-left-warm"
    };
  }
  if (score >= 50) {
    return {
      text: "Neutral",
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

export default class FigmaPriorityListV6 extends LightningElement {
  @wire(MessageContext) messageContext;

  // V6 is a duplicate of V5 for independent iteration.
  // Accept the prop for API parity, but internally force V5 gating
  // so every `=== 5` check renders the V5 layout regardless of caller value.
  @api
  get version() {
    return 5;
  }
  set version(_v) {
    /* ignored — V6 always renders as 5 internally */
  }

  activeFilterId = "all";
  activeCadenceName = null;
  searchTerm = "";
  selectedItemId = null;
  openPopoverId = null;
  openOverflowMenuId = null;
  completedIds = {};
  escalationSeconds = 60;
  highlightNewCount = 0;
  settingsOpen = false;
  enabledKinds = { intent: true, engagement: true, fit: true, negative: true };
  isCollapsed = false;
  cadenceFilterOpen = false;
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
  advanceTo(payload) {
    if (!payload) return;
    this.selectedItemId = payload.id;
    this.openPopoverId = null;
    if (this.messageContext) {
      publish(this.messageContext, PRIORITY_CHANNEL, payload);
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
            publish(this.messageContext, PRIORITY_CHANNEL, payload);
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
    const list = LEADS.slice()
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
      escalation: item.escalation || null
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
    // Only the score popover uses the document listener; the settings popover
    // is dismissed via its own backdrop element to avoid capture-phase races
    // that would unmount the toggle input before its change event fires.
    if (!this.openPopoverId) return;
    const path = event.composedPath ? event.composedPath() : [];
    const insidePopover = path.some(
      (el) =>
        el &&
        el.classList &&
        (el.classList.contains("score-popover") ||
          el.classList.contains("score-pill-btn"))
    );
    if (!insidePopover) {
      this.openPopoverId = null;
    }
  }

  handleKeydown(event) {
    if (event.key === "Escape") {
      if (this.openPopoverId) this.openPopoverId = null;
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

  get isCombinedFilterRow() {
    return this.isPlistVersion || this.isVersion4;
  }

  get isPlistVersion() {
    const isPlist = Number(this.version) === 5;
    console.log(
      "PList V5 check: version=" + this.version + ", isPlist=" + isPlist
    );
    return isPlist;
  }

  get showScorePill() {
    // Hide score pill for PList Version 5
    return !this.isPlistVersion;
  }

  get showSearch() {
    return !this.isVersion3 && !this.isVersion4;
  }

  get showPropensitySort() {
    return !this.isVersion2;
  }

  get showSettingsGear() {
    return this.isVersion2 && !this.isVersion3 && !this.isVersion4;
  }

  get showDummySettingsGear() {
    // V3 (but NOT PList V5) shows a non-functional dummy settings gear
    return this.isVersion3 && !this.isPlistVersion;
  }

  get priorityClass() {
    if (this.isPlistVersion)
      return "priority priority-v2 priority-v3 priority-plist";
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
    if (this.isVersion4) {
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

  get items() {
    const q = (this.searchTerm || "").trim().toLowerCase();
    const filter = this.activeFilterId;
    const selectedId = this.selectedItemId;
    const openId = this.openPopoverId;

    const completed = this.completedIds || {};
    const enabled = this.enabledKinds;
    // V6: cap each pill kind to one card across the whole list.
    const pillSeen = { "due-in": false, overdue: false, "last-touch": false };
    return LEADS.slice()
      .map((it) => ({ ...it, score: computeEffectiveScore(it, enabled) }))
      .sort((a, b) => b.score - a.score)
      .filter((it) => {
        // V6: outbound sequenced outreach only — drop inbound, needs-reply, escalations, campaigns
        if (it.id === "i1") return false; // Lena Park live-transfer example
        if (it.source === "inbound") return false;
        if (it.needsReply) return false;
        if (it.escalation) return false;
        if (it.type === "campaign") return false;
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
          if (
            this.activeCadenceName &&
            (!it.cadence || it.cadence.name !== this.activeCadenceName)
          )
            return false;
        }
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
        const v4 = this.isVersion4;
        const v5 = this.isPlistVersion;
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
        const showSlaPill =
          !isEscalationRow && !!(sla && sla.band !== "sla-hidden");
        const showSourcePill =
          it.source === "outbound" || (sla && sla.band === "sla-hidden");
        let showLastTouch = !!(it.cadence && it.cadence.isLastStep);
        if (showLastTouch && v5) {
          if (pillSeen["last-touch"]) showLastTouch = false;
          else pillSeen["last-touch"] = true;
        }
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
        // V6: Show cadence due badge only when urgent (dueInHours <= 6).
        // SLA pill (minutes-level urgency) keeps its own pathway above.
        const cadenceH =
          it.cadence && it.cadence.dueInHours != null
            ? it.cadence.dueInHours
            : null;
        const cadenceBucket =
          cadenceH == null
            ? null
            : cadenceH < 0
              ? "overdue"
              : cadenceH <= 6
                ? "due-in"
                : null;
        let showCadenceDue = v5 && cadenceBucket !== null;
        if (showCadenceDue) {
          if (pillSeen[cadenceBucket]) showCadenceDue = false;
          else pillSeen[cadenceBucket] = true;
        }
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
          // V6: insight lines fully suppressed on the priority list.
          showWhyNow: !v5,
          // V6: inline sequence step icons (mirrors the Sequence card).
          sequenceSteps: v5 ? buildSequenceSteps(it) : null,
          showSequenceSteps: v5 && !!(it.cadence && it.cadence.totalSteps),
          propensityBadgeText: getPropensityBadge(it.score).text,
          propensityBadgeClass: getPropensityBadge(it.score).className,
          propensityBadgeLeftClass: getPropensityBadge(it.score).leftClassName,
          whyNowTextV4: v4
            ? it.cadence
              ? `Step ${it.cadence.step} of ${it.cadence.totalSteps} in ${it.cadence.name}`
              : V4_WHY_NOW[it.id] || it.whyNow?.text || ""
            : null,
          cadenceDueBadge: (() => {
            if (!it.cadence || it.cadence.dueInHours == null) return null;
            const h = it.cadence.dueInHours;

            // V4: show for dueInHours <= 24
            // V6 (rendered via v5 flag): show only for overdue or due within 6 hours
            const showForV4 = v4 && h <= 24;
            const showForV5 = v5 && (h < 0 || h <= 6);

            if (!showForV4 && !showForV5) return null;

            if (h < 0)
              return {
                label: "Overdue",
                className: "cadence-due-badge cadence-due-overdue"
              };

            if (h <= 24)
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
            v4 && sla && sla.dueInMin != null ? `${sla.dueInMin} m` : null,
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
          showCadenceLineV2,
          cadenceLineText,
          cadenceLineClass,
          lastTouchTitle: it.cadence
            ? `Final step of '${it.cadence.name}' — decide to re-queue or break up`
            : "",
          showAgentSparkle:
            !!it.agentDrafted &&
            (it.actionChannel === "Email" ||
              it.actionIcon === "utility:send" ||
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
          // V6: only show due text when no higher-priority badge claimed the slot.
          // Priority ladder collapses all of: overdue, due-in, last-touch, etc.
          showDueText:
            this.isPlistVersion &&
            it.sla &&
            it.sla.dueInMin != null &&
            pillKind === null,
          dueLabel: (() => {
            if (!this.isPlistVersion || !it.sla || it.sla.dueInMin == null)
              return null;
            const m = it.sla.dueInMin;
            if (m < 0) return "Overdue";
            if (m < 60) return `Due in ${m}m`;
            const h = Math.floor(m / 60);
            return `Due in ${h}h`;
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
            this.openOverflowMenuId === it.id ? "true" : "false"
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
    return this.isVersion4 ? "Updated just now" : "Refreshed just now";
  }

  get showCadenceChips() {
    return this.isVersion4 && this.activeFilterId === "v4-outreach";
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
        return "Hot";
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
      publish(this.messageContext, PRIORITY_CHANNEL, payload);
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
    // PList V5: Toggle collapse instead of closing
    if (this.isPlistVersion) {
      this.isCollapsed = true;
      this.dispatchEvent(
        new CustomEvent("prioritycollapse", { bubbles: true, composed: true })
      );
    } else {
      this.dispatchEvent(new CustomEvent("close"));
    }
  }

  handleExpand() {
    this.isCollapsed = false;
    this.template.host.classList.remove("collapsed");
    this.dispatchEvent(
      new CustomEvent("priorityexpand", { bubbles: true, composed: true })
    );
  }

  handleCollapse() {
    // V5: Collapse to tab
    this.isCollapsed = true;
    this.template.host.classList.add("collapsed");
    this.dispatchEvent(
      new CustomEvent("prioritycollapse", { bubbles: true, composed: true })
    );
  }

  handleFilterClick() {
    // V5: Toggle cadence filter dropdown
    this.cadenceFilterOpen = !this.cadenceFilterOpen;
  }

  handleCadenceFilterSelect(event) {
    const cadenceName = event.currentTarget.dataset.cadence;
    this.activeCadenceName = cadenceName || null;
    this.cadenceFilterOpen = false;
  }

  get cadenceFilterOptions() {
    if (!this.isPlistVersion) return [];

    const seen = new Set();
    const options = [{
      label: "All cadences",
      value: "",
      isActive: !this.activeCadenceName,
      buttonClass: !this.activeCadenceName ? "cadence-filter-option active" : "cadence-filter-option"
    }];

    LEADS.forEach((it) => {
      if (it.cadence && it.cadence.name && !seen.has(it.cadence.name)) {
        seen.add(it.cadence.name);
        const isActive = this.activeCadenceName === it.cadence.name;
        options.push({
          label: it.cadence.name,
          value: it.cadence.name,
          isActive,
          buttonClass: isActive ? "cadence-filter-option active" : "cadence-filter-option"
        });
      }
    });

    return options;
  }

  get isCadenceFilterActive() {
    return this.isPlistVersion && !!this.activeCadenceName;
  }
}