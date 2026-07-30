import { LightningElement, track } from "lwc";
import { CADENCES } from "data/cadences";

const STATUS_PENDING = "pending";
const STATUS_APPROVED = "approved";
const STATUS_REJECTED = "rejected";

const SEED_SEGMENTS = [
  {
    id: "revops-seriesbc-saas",
    title: "Revenue Operation Leaders Consolidating Outreach Tools",
    description: "38 prospects ready for approval",
    source: "aiq",
    recommendedCadenceKey: "competitor-aware",
    refreshedLabel: "Updated 2 H Ago",
    newDelta: 3,
    isTopPick: true,
    prospects: [
      {
        id: "pn",
        name: "Nova Chen",
        title: "VP, Revenue Operations",
        email: "nova.chen@northbeam.com",
        phone: "(415) 555-0122",
        company: "Northbeam",
        employees: "320 Employees",
        industry: "Marketing Analytics",
        country: "United States",
        why: "Posted 4 RevOps roles in the last 30 days, a sign the team is scaling faster than manual tooling can keep up with. She owns revenue operations at a Series C company."
      },
      {
        id: "df",
        name: "Danielle Foster",
        title: "Head of GTM Systems",
        email: "danielle.foster@ridgeline.com",
        phone: "(206) 555-0148",
        company: "Ridgeline",
        employees: "540 Employees",
        industry: "Financial Software",
        country: "United States",
        why: "Publicly consolidating three outreach tools into one — the exact problem Hunter solves. Ridgeline is Series C and hiring across revenue."
      },
      {
        id: "ml",
        name: "Marcus Lindqvist",
        title: "Director, Sales Operations",
        email: "marcus.lindqvist@cortexlabs.com",
        phone: "(312) 555-0193",
        company: "Cortex Labs",
        employees: "180 Employees",
        industry: "AI / ML Platform",
        country: "United States",
        why: "Migrating off a legacy CRM this quarter, an open window to standardize the outbound stack. Sales operations director accountable for rep productivity."
      },
      {
        id: "aw",
        name: "Aaron Whitfield",
        title: "Senior Manager, Rev Ops",
        email: "aaron.whitfield@vantagecloud.com",
        phone: "(646) 555-0111",
        company: "Vantage Cloud",
        employees: "410 Employees",
        industry: "Cloud Infrastructure",
        country: "United States",
        why: "Raised a $40M Series C in March, and fresh capital usually funds GTM tooling. Vantage Cloud is adding sales headcount, multiplying the cost of fragmentation."
      },
      {
        id: "to",
        name: "Trevor Okonkwo",
        title: "Director, GTM Enablement",
        email: "trevor.okonkwo@lumenretail.com",
        phone: "(503) 555-0180",
        company: "Lumen Retail",
        employees: "1,200 Employees",
        industry: "Retail Technology",
        country: "United States",
        why: "Rolling out a new sales methodology in Q3, which needs consistent messaging across reps. Lumen Retail reps use four disconnected tools today."
      },
      {
        id: "sr",
        name: "Sofia Reyes",
        title: "VP, Revenue Operations",
        email: "sofia.reyes@heliosystems.com",
        phone: "(408) 555-0161",
        company: "Helio Systems",
        employees: "290 Employees",
        industry: "SaaS",
        country: "United States",
        why: "A new VP of Sales started 60 days ago, and new leaders reset their tooling in the first quarter. Helio Systems has no unified engagement layer today."
      },
      {
        id: "tw",
        name: "Tiffany Wong",
        title: "VP, Revenue Operations",
        email: "tiffany.wong@vividstack.com",
        phone: "(415) 555-0207",
        company: "Vivid Stack",
        employees: "380 Employees",
        industry: "Developer Tools",
        country: "United States",
        why: "Publicly leading a rev ops overhaul for Q4 with a mandate to unify the outbound stack. Vivid Stack raised a Series C six weeks ago."
      },
      {
        id: "lc",
        name: "Leo Chen",
        title: "Director, Rev Ops",
        email: "leo.chen@auroraflow.com",
        phone: "(510) 555-0143",
        company: "Aurora Flow",
        employees: "260 Employees",
        industry: "Workflow Automation",
        country: "United States",
        why: "Just consolidated two email vendors and is now evaluating outbound engagement platforms. Owns the tooling budget for the sales org."
      },
      {
        id: "mz",
        name: "Michelle Zhang",
        title: "Head of Sales Ops",
        email: "michelle.zhang@brightloopai.com",
        phone: "(650) 555-0182",
        company: "BrightLoop AI",
        employees: "410 Employees",
        industry: "AI Platform",
        country: "United States",
        why: "Rev Ops leader at a Series B AI company doubling headcount this year. Publicly frustrated with rep tool sprawl on LinkedIn."
      }
    ]
  },
  {
    id: "heads-of-sales-hiring",
    title: "Sales Leaders Expanding Outbound Teams for Productivity",
    description: "42 prospects ready for approval",
    source: "prospecting",
    refreshedLabel: "Updated 5 H Ago",
    newDelta: 4,
    prospects: [
      {
        id: "jb",
        name: "Jordan Bell",
        title: "VP of Sales",
        email: "jordan.bell@northwind.com",
        phone: "(212) 555-0133",
        company: "Northwind",
        employees: "620 Employees",
        industry: "B2B SaaS",
        country: "United States",
        why: "Posted 6 SDR openings in the last 45 days, a clear signal of outbound team growth. Northwind's Q4 pipeline goal jumped 40%."
      },
      {
        id: "ki",
        name: "Kenji Ito",
        title: "Head of Sales",
        email: "kenji.ito@arcadetech.com",
        phone: "(650) 555-0177",
        company: "Arcade Tech",
        employees: "780 Employees",
        industry: "Developer Tools",
        country: "United States",
        why: "Announced doubling the SDR team in Q3, and needs a scalable outreach motion. Arcade Tech switched CRMs 8 months ago."
      },
      {
        id: "en",
        name: "Elena Novak",
        title: "Director of Sales",
        email: "elena.novak@finchgrid.com",
        phone: "(415) 555-0104",
        company: "Finch Grid",
        employees: "220 Employees",
        industry: "FinTech",
        country: "United States",
        why: "Hired 3 SDR managers in Q2, indicating a step change in outbound investment. Finch Grid uses 3 email tools today."
      },
      {
        id: "rc",
        name: "Ryan Chen",
        title: "VP of Sales",
        email: "ryan.chen@wavelabs.com",
        phone: "(510) 555-0165",
        company: "Wave Labs",
        employees: "310 Employees",
        industry: "Data Infrastructure",
        country: "United States",
        why: "Posted a Head of SDR role, signaling formalization of the outbound function. Wave Labs' win rate slipped last quarter."
      },
      {
        id: "mp",
        name: "Maya Park",
        title: "Head of Sales",
        email: "maya.park@brightwave.com",
        phone: "(206) 555-0190",
        company: "Brightwave",
        employees: "460 Employees",
        industry: "Communications",
        country: "United States",
        why: "Recently moved from a Salesforce shop, so ecosystem familiarity is high. Hiring 4 SDRs in Q3."
      },
      {
        id: "gs",
        name: "Grant Silva",
        title: "Director, Inside Sales",
        email: "grant.silva@quiltco.com",
        phone: "(303) 555-0158",
        company: "Quilt Co",
        employees: "150 Employees",
        industry: "E-commerce",
        country: "United States",
        why: "New in role as of 30 days ago, and new leaders reset the outbound stack early. Quilt Co is publicly hiring 5 SDRs in Q3."
      },
      {
        id: "nc",
        name: "Nova Carter",
        title: "VP of Sales",
        email: "nova.carter@drumbeatlabs.com",
        phone: "(628) 555-0116",
        company: "Drumbeat Labs",
        employees: "540 Employees",
        industry: "Sales Enablement",
        country: "United States",
        why: "Announced doubling the SDR team in the next two quarters. Actively posting about outbound coaching frameworks on LinkedIn."
      },
      {
        id: "vl",
        name: "Victoria Liu",
        title: "Head of Sales",
        email: "victoria.liu@parallelworks.com",
        phone: "(212) 555-0169",
        company: "Parallel Works",
        employees: "670 Employees",
        industry: "B2B SaaS",
        country: "United States",
        why: "Public 8-role SDR hiring push this quarter. Parallel Works cut headcount in support so pipeline pressure is on the top-line team."
      },
      {
        id: "eh",
        name: "Eric Huang",
        title: "Director, SDR Team",
        email: "eric.huang@rally-cx.com",
        phone: "(415) 555-0175",
        company: "Rally CX",
        employees: "320 Employees",
        industry: "Customer Experience",
        country: "United States",
        why: "Owns SDR ramp metrics. Rally CX's Q3 board deck (leaked to press) flagged outbound reply rates as the top blocker to pipeline goals."
      }
    ]
  },
  {
    id: "demand-gen-funded",
    title: "Marketing Leaders Building Pipeline After New Funding",
    description:
      "35 prospects ready for approval",
    source: "aiq",
    recommendedCadenceKey: "new-funding",
    refreshedLabel: "Updated Yesterday",
    newDelta: 2,
    prospects: [
      {
        id: "lg",
        name: "Lila Green",
        title: "VP, Demand Generation",
        email: "lila.green@orbitgrowth.com",
        phone: "(415) 555-0119",
        company: "Orbit Growth",
        employees: "220 Employees",
        industry: "MarTech",
        country: "United States",
        why: "Closed a Series B round 21 days ago, budget cycle is open right now. Orbit Growth uses 5 outreach tools today."
      },
      {
        id: "nk",
        name: "Nora Khan",
        title: "Head of Growth Marketing",
        email: "nora.khan@peakscale.com",
        phone: "(646) 555-0187",
        company: "Peak Scale",
        employees: "530 Employees",
        industry: "SaaS",
        country: "United States",
        why: "Raised a $60M Series C in February, so a demand acceleration play is likely. Peak Scale's CAC rose 18% last year."
      },
      {
        id: "th",
        name: "Theo Ha",
        title: "Director, Demand Gen",
        email: "theo.ha@lumenlabs.com",
        phone: "(212) 555-0125",
        company: "Lumen Labs",
        employees: "340 Employees",
        industry: "Analytics",
        country: "United States",
        why: "Just launched a new ABM program, which needs coordinated multi-channel outreach. MQL to SQL slipped 12% last quarter."
      },
      {
        id: "sc",
        name: "Sasha Cole",
        title: "VP, Marketing Ops",
        email: "sasha.cole@gridscale.com",
        phone: "(408) 555-0154",
        company: "Gridscale",
        employees: "410 Employees",
        industry: "Cloud Infrastructure",
        country: "United States",
        why: "Marketing ops evaluating platforms this half, an active buying window. Gridscale runs 4 email vendors right now."
      },
      {
        id: "ac",
        name: "Amir Chowdhury",
        title: "Head of Field Marketing",
        email: "amir.chowdhury@ferngrove.com",
        phone: "(503) 555-0141",
        company: "Ferngrove",
        employees: "270 Employees",
        industry: "Enterprise Software",
        country: "United States",
        why: "New in role 45 days ago, and new leaders reset the demand stack early. Ferngrove announced 3 new territories in Q3."
      },
      {
        id: "jw",
        name: "Jasmine Wu",
        title: "VP, Demand Generation",
        email: "jasmine.wu@bytecurrent.com",
        phone: "(415) 555-0195",
        company: "Byte Current",
        employees: "480 Employees",
        industry: "Cloud Infrastructure",
        country: "United States",
        why: "Closed Series C two weeks ago and immediately posted a demand gen platform RFP. Historically favors AI-driven outbound."
      },
      {
        id: "dl",
        name: "Daniel Lin",
        title: "Head of Growth",
        email: "daniel.lin@northmuse.com",
        phone: "(650) 555-0134",
        company: "NorthMuse",
        employees: "220 Employees",
        industry: "Marketing SaaS",
        country: "United States",
        why: "Raised a $35M Series B and hired three growth marketers this quarter. Owns the outbound + demand gen tooling budget together."
      }
    ]
  },
  {
    id: "ops-execs-tool-stack",
    title: "Operation Leaders Reducing the Number of Sales Tools",
    description: "31 prospects ready for approval",
    source: "prospecting",
    refreshedLabel: "Updated Yesterday",
    newDelta: 0,
    prospects: [
      {
        id: "hp",
        name: "Hana Petrova",
        title: "COO",
        email: "hana.petrova@parallax.com",
        phone: "(415) 555-0173",
        company: "Parallax",
        employees: "820 Employees",
        industry: "Enterprise SaaS",
        country: "United States",
        why: "Announced a tool consolidation initiative on Q2 earnings call — direct Hunter fit. Parallax uses 12 sales tools today."
      },
      {
        id: "eb",
        name: "Ethan Brooks",
        title: "VP, Revenue Operations",
        email: "ethan.brooks@spirefx.com",
        phone: "(212) 555-0166",
        company: "Spire FX",
        employees: "610 Employees",
        industry: "FinTech",
        country: "United States",
        why: "Consolidating the GTM stack this half, an active buying window right now. Spire FX cut 2 vendors last quarter."
      },
      {
        id: "iw",
        name: "Isabel Wren",
        title: "Head of Business Operations",
        email: "isabel.wren@northmark.com",
        phone: "(646) 555-0132",
        company: "Northmark",
        employees: "480 Employees",
        industry: "InsurTech",
        country: "United States",
        why: "Public tool stack audit underway, a rare early signal of consolidation intent. Northmark's outreach vendors span 4 contracts."
      },
      {
        id: "jr",
        name: "Jonah Rivera",
        title: "Director, Sales Ops",
        email: "jonah.rivera@meridianco.com",
        phone: "(303) 555-0189",
        company: "Meridian Co",
        employees: "350 Employees",
        industry: "Logistics",
        country: "United States",
        why: "Two outreach tools flagged for review at the last QBR, decision imminent. Board pushed a 15% ops savings target for FY26."
      },
      {
        id: "wa",
        name: "Wendy Ahmed",
        title: "VP, Sales Enablement",
        email: "wendy.ahmed@bluepine.com",
        phone: "(408) 555-0102",
        company: "Bluepine",
        employees: "290 Employees",
        industry: "HR Tech",
        country: "United States",
        why: "Consolidating enablement tools with a Q3 deadline, an active window. Bluepine's rep tool switching cost surfaced publicly."
      },
      {
        id: "gc",
        name: "Grace Chao",
        title: "Head of GTM Ops",
        email: "grace.chao@sequenceloop.com",
        phone: "(646) 555-0128",
        company: "Sequence Loop",
        employees: "410 Employees",
        industry: "Sales SaaS",
        country: "United States",
        why: "Publicly led a stack consolidation at her prior company (rolled 8 vendors into 3). Repeating the playbook at Sequence Loop this half."
      },
      {
        id: "kt",
        name: "Kevin Tan",
        title: "VP, Business Operations",
        email: "kevin.tan@northcrest.com",
        phone: "(212) 555-0198",
        company: "Northcrest",
        employees: "620 Employees",
        industry: "Insurance",
        country: "United States",
        why: "CFO put ops savings on the FY26 goal sheet. Kevin owns vendor consolidation and the sales stack renews in Q4."
      }
    ]
  }
];

// Pad each segment's prospects up to the count shown in its description
// so the drill-in list matches the "N prospects ready for approval" label.
// Stubs reuse the seeded rows' shape but with generated names + companies.
const SEGMENT_TARGET_COUNTS = {
  "revops-seriesbc-saas": 38,
  "heads-of-sales-hiring": 42,
  "demand-gen-funded": 35,
  "ops-execs-tool-stack": 31
};

const FIRST_NAMES = [
  "Alex", "Jordan", "Riley", "Morgan", "Casey", "Sam", "Taylor", "Avery",
  "Quinn", "Reese", "Rowan", "Skyler", "Emerson", "Hayden", "Blake",
  "Cameron", "Devon", "Elliot", "Finley", "Harper", "Kai", "Logan",
  "Micah", "Nolan", "Parker", "Sage", "Shea", "Tatum", "Wren", "Zane"
];
const LAST_NAMES = [
  "Nguyen", "Patel", "Rivera", "Kim", "Sato", "Ahmed", "Silva", "Cohen",
  "Okafor", "Ramirez", "Chen", "Park", "Lopez", "Bauer", "Ng", "Ito",
  "Novak", "Delgado", "Ivanov", "Haas", "Suzuki", "Costa", "Sharma",
  "Yousef", "Ross", "Bianchi", "Yamada", "Torres", "Mendez", "Klein"
];
const COMPANIES = [
  "Nimbus Labs", "Cascade Systems", "Halcyon Data", "Vantage Cloud",
  "Meridian AI", "Northwind CRM", "Sable Analytics", "Prisma Ops",
  "Ember Health", "Foundry Retail", "Harbor Signal", "Ironwood Tech",
  "Juniper Bio", "Kestrel Robotics", "Lyra Media", "Marlin Fintech",
  "Onyx Security", "Pinecone Devices", "Quartz Insights",
  "Redwood Payments", "Solstice HR", "Torch Legal", "Umbra Print",
  "Vela Trading", "Wren Foods", "Ampere Auto", "Bramble Retail",
  "Cinder Ads", "Delta Ledger", "Everly Home"
];

function padSegments(segments) {
  return segments.map((seg) => {
    const target = SEGMENT_TARGET_COUNTS[seg.id];
    if (!target || seg.prospects.length >= target) return seg;
    const template = seg.prospects[0];
    const needed = target - seg.prospects.length;
    const stubs = Array.from({ length: needed }, (_, i) => {
      const first = FIRST_NAMES[(i * 7) % FIRST_NAMES.length];
      const last = LAST_NAMES[(i * 13) % LAST_NAMES.length];
      const company = COMPANIES[(i * 5) % COMPANIES.length];
      const slug = company.toLowerCase().replace(/[^a-z]/g, "");
      const idx = seg.prospects.length + i;
      return {
        id: `${seg.id}-stub-${idx}`,
        name: `${first} ${last}`,
        title: template.title,
        email: `${first.toLowerCase()}.${last.toLowerCase()}@${slug}.com`,
        phone: template.phone,
        company,
        employees: template.employees,
        industry: template.industry,
        country: template.country,
        why: template.why
      };
    });
    return { ...seg, prospects: [...seg.prospects, ...stubs] };
  });
}

const SEGMENTS = padSegments(SEED_SEGMENTS);

export default class ReviewProspects extends LightningElement {
  @track selectedId = null;
  @track enrolledIds = new Set(); // segment ids fully enrolled
  @track enrolledProspectIds = new Set(); // individual prospect ids
  @track activeSegmentId = null;
  @track selectedProspectIds = new Set();
  @track statusById = {}; // prospectId -> 'approved' | 'rejected' (default pending)
  @track activeStatus = STATUS_PENDING;

  // ===== Drawer / side panel =====
  @track drawerProspectId = null;
  @track drawerTab = "cadence"; // "cadence" | "insights"
  @track drawerCadenceExpandedId = "d1";
  // Cadence selection now applies to both AIQ and Prospecting Agent runs.
  // For AIQ, the initial value is the segment's recommended cadence.
  @track drawerSelectedCadenceKey = "competitor-aware";
  // "record-owner" | "me" | "another"
  @track drawerAssignTarget = "me";
  @track cadenceMenuOpen = false;
  @track cadenceMetaExpanded = false;
  @track assignMenuOpen = false;

  // ===== Enroll modal (bulk enroll flow) =====
  @track enrollModalOpen = false;
  _enrollModalProspects = [];
  @track enrollModalCadenceKey = "competitor-aware";
  @track enrollModalAssignTarget = "me";
  @track enrollModalCadenceMenuOpen = false;

  // ===== Toast =====
  @track toastVisible = false;
  @track toastMessage = "";
  _toastTimeoutId = null;

  connectedCallback() {
    // Force close the drawer and remove the class on mount to prevent stale state
    this.drawerProspectId = null;
    this.classList.remove("rp-drawer-open");
  }

  renderedCallback() {
    // Sync the drawer-open class with the actual drawer state
    // This ensures the class is correct even when the component is reused
    if (this.isDrawerOpen && !this.classList.contains("rp-drawer-open")) {
      this.classList.add("rp-drawer-open");
    } else if (!this.isDrawerOpen && this.classList.contains("rp-drawer-open")) {
      this.classList.remove("rp-drawer-open");
    }
  }

  disconnectedCallback() {
    // Clean up the drawer-open class and state to prevent layout issues when switching views
    this.classList.remove("rp-drawer-open");
    this.drawerProspectId = null;
  }

  // ===== Segment list view =====
  get isSegmentListView() {
    return !this.activeSegmentId;
  }

  get isSegmentDetailView() {
    return !!this.activeSegmentId;
  }

  get segments() {
    return SEGMENTS.map((s) => {
      const isSelected = s.id === this.selectedId;
      const remainingProspects = s.prospects.filter(
        (p) => !this.enrolledProspectIds.has(p.id)
      );
      const remaining = remainingProspects.length;
      const isEnrolled = remaining === 0;
      const previewAvatars = remainingProspects.slice(0, 4).map((p, i) => ({
        id: p.id,
        initials: p.name
          .split(" ")
          .map((w) => w[0])
          .filter(Boolean)
          .slice(0, 2)
          .join("")
          .toUpperCase(),
        avatarClass: `rp-preview-avatar rp-preview-avatar_${(i % 4) + 1}`
      }));
      const extraCount = Math.max(0, remaining - previewAvatars.length);
      const hasDelta = !isEnrolled && (s.newDelta || 0) > 0;
      return {
        id: s.id,
        title: s.title,
        description: s.description,
        rowClass: [
          "rp-row",
          isSelected ? "rp-row_selected" : "",
          isEnrolled ? "rp-row_enrolled" : ""
        ]
          .filter(Boolean)
          .join(" "),
        prospectLabel: isEnrolled
          ? "All enrolled"
          : `${remaining} prospects`,
        enrollLabel: isEnrolled ? "Enrolled" : "Review",
        enrollClass: isEnrolled
          ? "rp-enroll-btn rp-enroll-btn_done"
          : "rp-enroll-btn",
        enrollDisabled: isEnrolled,
        previewAvatars,
        extraCount,
        extraCountLabel: `+${extraCount}`,
        hasExtra: extraCount > 0,
        showTopPickBadge: s.isTopPick && !isEnrolled,
        refreshedLabel: s.refreshedLabel || "",
        hasDelta,
        deltaLabel: `+${s.newDelta} new`,
        sourceBadgeClass:
          s.source === "prospecting"
            ? "rp-source-badge rp-source-badge_prospecting"
            : "rp-source-badge rp-source-badge_aiq",
        sourceLabel:
          s.source === "prospecting" ? "Prospecting Agent" : "AIQ Agent",
        sourceIcon: s.source === "prospecting" ? "utility:search" : "utility:einstein"
      };
    });
  }

  // ===== Metrics strip =====
  get metrics() {
    const totalRuns = SEGMENTS.length;
    const totalIdentified = SEGMENTS.reduce(
      (sum, s) => sum + s.prospects.length,
      0
    );
    const remaining = SEGMENTS.reduce(
      (sum, s) =>
        sum +
        s.prospects.filter((p) => !this.enrolledProspectIds.has(p.id)).length,
      0
    );
    const enrolled = totalIdentified - remaining;
    const newDelta = SEGMENTS.reduce(
      (sum, s) => sum + (s.newDelta || 0),
      0
    );
    return [
      {
        key: "runs",
        label: "Active Runs",
        value: String(totalRuns)
      },
      {
        key: "identified",
        label: "Prospects Generated",
        value: String(totalIdentified),
        trend: newDelta > 0 ? `+${newDelta} today` : null,
        trendClass: "rp-metric-trend"
      },
      {
        key: "researched",
        label: "Accounts Researched",
        value: String(totalIdentified)
      },
      {
        key: "enrolled",
        label: "Added to Cadence",
        value: String(enrolled)
      },
      {
        key: "awaiting",
        label: "Approval Required",
        value: String(remaining)
      }
    ];
  }

  get listCountLabel() {
    return `${SEGMENTS.length} runs`;
  }

  // ===== Daily-summary hero (legacy — no longer rendered) =====
  get totalNewToday() {
    return SEGMENTS.filter(
      (s) => !this._segmentIsFullyEnrolled(s)
    ).reduce((sum, s) => sum + (s.newDelta || 0), 0);
  }

  get totalRunsWithNew() {
    return SEGMENTS.filter(
      (s) => (s.newDelta || 0) > 0 && !this._segmentIsFullyEnrolled(s)
    ).length;
  }

  get heroHeadline() {
    const n = this.totalNewToday;
    const runs = this.totalRunsWithNew;
    if (n === 0) {
      return "No new prospects surfaced today";
    }
    const runsWord = runs === 1 ? "run" : "runs";
    return `${n} new prospects surfaced today across ${runs} ${runsWord}`;
  }

  get heroSubline() {
    if (this.totalNewToday === 0) {
      return "Your runs are quiet today. Check back later or tune your criteria.";
    }
    return "Here’s what your automated runs found while you were away.";
  }

  get heroChips() {
    // Simple mock signal breakdown across all not-yet-enrolled prospects.
    const remaining = SEGMENTS.flatMap((s) =>
      s.prospects.filter((p) => !this.enrolledProspectIds.has(p.id))
    );
    if (!remaining.length) return [];
    // Deterministic pseudo split so numbers feel real.
    const total = remaining.length;
    const hot = Math.max(1, Math.round(total * 0.35));
    const warm = Math.max(1, Math.round(total * 0.5));
    const unrated = Math.max(0, total - hot - warm);
    return [
      { key: "hot", label: `${hot} hot`, chipClass: "rp-hero-chip rp-hero-chip_hot" },
      { key: "warm", label: `${warm} warm`, chipClass: "rp-hero-chip rp-hero-chip_warm" },
      {
        key: "unrated",
        label: `${unrated} unrated`,
        chipClass: "rp-hero-chip rp-hero-chip_unrated"
      }
    ];
  }

  _segmentIsFullyEnrolled(s) {
    return s.prospects.every((p) => this.enrolledProspectIds.has(p.id));
  }

  handleRowClick(event) {
    const id = event.currentTarget.dataset.id;
    this._openSegmentDetail(id);
  }

  _openSegmentDetail(id) {
    if (!id) return;
    this.selectedId = id;
    this.activeSegmentId = id;
    this.selectedProspectIds = new Set();
    this.activeStatus = STATUS_PENDING;
    this.statusById = {};
  }

  handleReviewSegment(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    this._openSegmentDetail(id);
  }

  handleEnrollAll(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    const segment = SEGMENTS.find((s) => s.id === id);
    if (!segment) return;
    const remaining = segment.prospects.filter(
      (p) => !this.enrolledProspectIds.has(p.id)
    );
    if (!remaining.length) return;
    // Open the cadence/assign modal with the recommended cadence
    // preselected (if the run has one) and default assign target.
    this._openEnrollModal(remaining, segment);
  }

  // ===== Segment detail view =====
  get activeSegment() {
    return SEGMENTS.find((s) => s.id === this.activeSegmentId) || null;
  }

  get activeSegmentTitle() {
    return this.activeSegment ? this.activeSegment.title : "";
  }

  _statusOf(id) {
    return this.statusById[id] || STATUS_PENDING;
  }

  _countByStatus(status) {
    if (!this.activeSegment) return 0;
    return this.activeSegment.prospects.filter(
      (p) => this._statusOf(p.id) === status
    ).length;
  }

  get pendingCount() {
    return this._countByStatus(STATUS_PENDING);
  }
  get approvedCount() {
    return this._countByStatus(STATUS_APPROVED);
  }
  get rejectedCount() {
    return this._countByStatus(STATUS_REJECTED);
  }

  get pendingTileClass() {
    return this.activeStatus === STATUS_PENDING
      ? "rp-stat-tile rp-stat-tile_active"
      : "rp-stat-tile";
  }
  get approvedTileClass() {
    return this.activeStatus === STATUS_APPROVED
      ? "rp-stat-tile rp-stat-tile_active"
      : "rp-stat-tile";
  }
  get rejectedTileClass() {
    return this.activeStatus === STATUS_REJECTED
      ? "rp-stat-tile rp-stat-tile_active"
      : "rp-stat-tile";
  }

  get visibleProspects() {
    if (!this.activeSegment) return [];
    return this.activeSegment.prospects
      .filter((p) => !this.enrolledProspectIds.has(p.id))
      .filter((p) => this._statusOf(p.id) === this.activeStatus)
      .map((p, i) => {
        const isChecked = this.selectedProspectIds.has(p.id);
        return {
          ...p,
          rowIndex: i + 1,
          isChecked,
          rowClass: isChecked
            ? "rp-detail-row rp-detail-row_checked"
            : "rp-detail-row"
        };
      });
  }

  get hasRemainingProspects() {
    return this.visibleCount > 0;
  }

  get segmentFullyEnrolled() {
    if (!this.activeSegment) return false;
    return this.activeSegment.prospects.every((p) =>
      this.enrolledProspectIds.has(p.id)
    );
  }

  get visibleCount() {
    return this.visibleProspects.length;
  }

  get metaLabel() {
    const sortBy =
      this.activeStatus === STATUS_APPROVED
        ? "Approved"
        : this.activeStatus === STATUS_REJECTED
          ? "Rejected"
          : "Prospect Name";
    return `${this.visibleCount} Items · Sorted By ${sortBy} · Filtered by Owner`;
  }

  get selectAllChecked() {
    if (!this.activeSegment) return false;
    const visible = this.visibleProspects;
    if (!visible.length) return false;
    return visible.every((p) => this.selectedProspectIds.has(p.id));
  }

  handleBack() {
    this.activeSegmentId = null;
    this.selectedProspectIds = new Set();
    this.statusById = {};
    this.activeStatus = STATUS_PENDING;
    this.drawerProspectId = null;
    this.classList.remove("rp-drawer-open");
  }

  handleSelectStatus(event) {
    const status = event.currentTarget.dataset.status;
    if (!status) return;
    this.activeStatus = status;
    this.selectedProspectIds = new Set();
  }

  handleStopBubble(event) {
    event.stopPropagation();
  }

  handleToggleProspect(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    const next = new Set(this.selectedProspectIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.selectedProspectIds = next;
  }

  handleToggleSelectAll() {
    const visible = this.visibleProspects;
    if (!visible.length) return;
    if (this.selectAllChecked) {
      const next = new Set(this.selectedProspectIds);
      visible.forEach((p) => next.delete(p.id));
      this.selectedProspectIds = next;
    } else {
      const next = new Set(this.selectedProspectIds);
      visible.forEach((p) => next.add(p.id));
      this.selectedProspectIds = next;
    }
  }

  handleApprove(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this.statusById = { ...this.statusById, [id]: STATUS_APPROVED };
    const next = new Set(this.selectedProspectIds);
    next.delete(id);
    this.selectedProspectIds = next;
  }

  handleReject(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this.statusById = { ...this.statusById, [id]: STATUS_REJECTED };
    const next = new Set(this.selectedProspectIds);
    next.delete(id);
    this.selectedProspectIds = next;
  }

  _openDrawer(id) {
    this.drawerProspectId = id;
    this.drawerTab = "cadence";
    // Preselect the AIQ-recommended cadence when the active segment has
    // one; otherwise start with the first cadence in the catalog.
    const recommended = this.activeSegment?.recommendedCadenceKey;
    this.drawerSelectedCadenceKey = recommended || CADENCES[0].key;
    const firstStep = this.selectedCadence?.steps?.[0];
    this.drawerCadenceExpandedId = firstStep ? firstStep.id : "d1";
    this.drawerAssignTarget = "me";
    this.cadenceMetaExpanded = false;
    this.cadenceMenuOpen = false;
    this.assignMenuOpen = false;
    this.classList.add("rp-drawer-open");
  }

  handleReviewProspect(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this._openDrawer(id);
  }

  // Row click also opens drawer (any cell not intercepted by its own handler)
  handleRowOpen(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this._openDrawer(id);
  }

  handleCloseDrawer() {
    this.drawerProspectId = null;
    this.classList.remove("rp-drawer-open");
  }

  handleSelectDrawerTab(event) {
    const tab = event.currentTarget.dataset.tab;
    if (tab) this.drawerTab = tab;
  }

  handleToggleCadenceStep(event) {
    const id = event.currentTarget.dataset.step;
    if (!id) return;
    this.drawerCadenceExpandedId =
      this.drawerCadenceExpandedId === id ? null : id;
  }

  get isDrawerOpen() {
    return !!this.drawerProspectId;
  }

  get drawerProspect() {
    if (!this.drawerProspectId || !this.activeSegment) return null;
    return (
      this.activeSegment.prospects.find(
        (p) => p.id === this.drawerProspectId
      ) || null
    );
  }

  get drawerHeaderMeta() {
    const p = this.drawerProspect;
    if (!p) return "";
    return `${p.title} · ${p.company}`;
  }

  get drawerAvatarInitials() {
    const p = this.drawerProspect;
    if (!p || !p.name) return "";
    return p.name
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  get drawerCadenceTabClass() {
    return this.drawerTab === "cadence"
      ? "rp-drawer-tab rp-drawer-tab_active"
      : "rp-drawer-tab";
  }

  get drawerInsightsTabClass() {
    return this.drawerTab === "insights"
      ? "rp-drawer-tab rp-drawer-tab_active"
      : "rp-drawer-tab";
  }

  get isCadenceTab() {
    return this.drawerTab === "cadence";
  }

  get isInsightsTab() {
    return this.drawerTab === "insights";
  }

  get cadenceIntroSubject() {
    const p = this.drawerProspect;
    if (!p) return "";
    return `A quick idea for ${p.company}`;
  }

  get cadenceIntroBody() {
    const p = this.drawerProspect;
    if (!p) return [];
    // Break the "why" into a couple of highlight fragments for the mock email.
    const first = p.why.split(".")[0].trim();
    const lower = first.charAt(0).toLowerCase() + first.slice(1);
    return [
      {
        id: "l1",
        text: `Hi ${p.name.split(" ")[0]}, reaching out because `,
        highlight: `${lower}.`,
        after: ""
      },
      {
        id: "l2",
        text: `Welo helps `,
        highlight: `teams like ${p.company}`,
        after: ` run `,
        highlightB: `outreach, research, and follow-up from one place`,
        afterB: ", so reps spend more time selling."
      },
      {
        id: "l3",
        text: "Worth a focused 15 minutes to see if it maps to what you are working on?",
        highlight: "",
        after: ""
      }
    ];
  }

  // Is the currently-open prospect from a Prospecting Agent run?
  get isProspectingAgentRun() {
    return this.activeSegment && this.activeSegment.source === "prospecting";
  }

  get isAiqAgentRun() {
    return !this.isProspectingAgentRun;
  }

  get selectedCadence() {
    return (
      CADENCES.find((c) => c.key === this.drawerSelectedCadenceKey) ||
      CADENCES[0]
    );
  }

  get cadenceOptions() {
    return CADENCES.map((c) => ({
      key: c.key,
      name: c.name,
      selected: c.key === this.drawerSelectedCadenceKey
    }));
  }

  // Custom picklist options — each option carries the name plus a
  // "recommended" flag for AIQ runs so the menu can render a purple pill
  // next to the recommended option.
  get cadenceCustomOptions() {
    const recommended = this.activeSegment?.recommendedCadenceKey;
    return CADENCES.map((c) => {
      const isRec = this.isAiqAgentRun && c.key === recommended;
      const isSelected = c.key === this.drawerSelectedCadenceKey;
      return {
        key: c.key,
        name: c.name,
        isRecommended: isRec,
        isSelected,
        rowClass: isSelected
          ? "rp-picklist-option rp-picklist-option_selected"
          : "rp-picklist-option"
      };
    });
  }

  get selectedCadenceIsRecommended() {
    return (
      this.isAiqAgentRun &&
      this.activeSegment?.recommendedCadenceKey ===
        this.drawerSelectedCadenceKey
    );
  }

  get cadenceMenuClass() {
    return this.cadenceMenuOpen
      ? "rp-picklist rp-picklist_open"
      : "rp-picklist";
  }

  get cadenceTriggerAriaExpanded() {
    return this.cadenceMenuOpen ? "true" : "false";
  }

  handleToggleCadenceMenu(event) {
    event.stopPropagation();
    this.cadenceMenuOpen = !this.cadenceMenuOpen;
  }

  handleSelectCadenceOption(event) {
    const key = event.currentTarget.dataset.key;
    if (!key) return;
    this.drawerSelectedCadenceKey = key;
    this.cadenceMenuOpen = false;
    const first = this.selectedCadence.steps[0];
    this.drawerCadenceExpandedId = first ? first.id : null;
  }

  handleDrawerBodyClick() {
    // Body click closes any open drawer menus. Individual option clicks
    // will already have run their own handlers and closed themselves.
    if (this.cadenceMenuOpen) this.cadenceMenuOpen = false;
    if (this.assignMenuOpen) this.assignMenuOpen = false;
  }

  handleToggleCadenceMeta(event) {
    event.stopPropagation();
    this.cadenceMetaExpanded = !this.cadenceMetaExpanded;
  }

  get cadenceMetaClass() {
    return this.cadenceMetaExpanded
      ? "rp-cadence-meta rp-cadence-meta_open"
      : "rp-cadence-meta";
  }

  get cadenceMetaToggleIcon() {
    return this.cadenceMetaExpanded ? "utility:chevronup" : "utility:chevrondown";
  }

  get cadenceMetaAria() {
    return this.cadenceMetaExpanded ? "true" : "false";
  }

  // Assign target — compact dropdown
  get assignTargetLabel() {
    const opt = this.assignOptions.find((o) => o.checked);
    return opt ? opt.label : "Me";
  }

  get assignMenuClass() {
    return this.assignMenuOpen
      ? "rp-picklist rp-picklist_open"
      : "rp-picklist";
  }

  get assignTriggerAria() {
    return this.assignMenuOpen ? "true" : "false";
  }

  handleToggleAssignMenu(event) {
    event.stopPropagation();
    this.assignMenuOpen = !this.assignMenuOpen;
  }

  handleSelectAssignOption(event) {
    const key = event.currentTarget.dataset.key;
    if (!key) return;
    this.drawerAssignTarget = key;
    this.assignMenuOpen = false;
  }

  get assignPicklistOptions() {
    return this.assignOptions.map((o) => ({
      ...o,
      rowClass: o.checked
        ? "rp-picklist-option rp-picklist-option_selected"
        : "rp-picklist-option"
    }));
  }

  get cadenceMeta() {
    const c = this.selectedCadence;
    if (!c) return null;
    return {
      name: c.name,
      creator: c.creator,
      lastModified: c.lastModified,
      description: c.description
    };
  }

  get assignOptions() {
    return [
      { key: "me", label: "Me" },
      { key: "record-owner", label: "Record owner" },
      { key: "another", label: "Another Sales Engagement user" }
    ].map((o) => ({
      ...o,
      checked: o.key === this.drawerAssignTarget,
      radioClass:
        o.key === this.drawerAssignTarget
          ? "rp-radio rp-radio_checked"
          : "rp-radio"
    }));
  }

  handleAssignTargetChange(event) {
    const key = event.currentTarget.dataset.key;
    if (!key) return;
    this.drawerAssignTarget = key;
  }

  get selectedCadenceSummary() {
    return this.selectedCadence?.summary || "";
  }

  get selectedCadenceName() {
    return this.selectedCadence?.name || "";
  }

  get cadenceSteps() {
    const p = this.drawerProspect;
    if (!p) return [];
    // Both AIQ and Prospecting Agent runs preview whichever cadence is
    // currently selected — the only difference is which one was
    // preselected when the drawer opened.
    const items = this.selectedCadence?.steps || [];
    return items.map((it) => {
      const isExpanded = this.drawerCadenceExpandedId === it.id;
      return {
        ...it,
        subLabel: `${it.channel} · ${it.day}`,
        stepClass: isExpanded
          ? "rp-day-step rp-day-step_expanded"
          : "rp-day-step",
        chevron: isExpanded ? "utility:chevronup" : "utility:chevrondown",
        isExpanded
      };
    });
  }

  handleCadenceChange(event) {
    // lightning-combobox fires event.detail.value; native select uses
    // event.target.value. Support both so this handler works either way.
    const key = event?.detail?.value ?? event?.target?.value;
    if (!key) return;
    this.drawerSelectedCadenceKey = key;
    // Reset expansion to first step of the newly selected cadence.
    const first = this.selectedCadence.steps[0];
    this.drawerCadenceExpandedId = first ? first.id : null;
  }

  get accountInsights() {
    const p = this.drawerProspect;
    if (!p) return [];
    return [
      {
        id: "a1",
        text: `${p.company} operates in ${p.industry}, an ICP-fit industry for Hunter.`,
        source: "ZoomInfo",
        sourceClass: "rp-src rp-src_zoominfo"
      },
      {
        id: "a2",
        text: `${p.employees} — team size aligns with typical Hunter buyers.`,
        source: "ZoomInfo",
        sourceClass: "rp-src rp-src_zoominfo"
      },
      {
        id: "a3",
        text: `Sales team has grown 25% YoY at ${p.company}.`,
        source: "ZoomInfo",
        sourceClass: "rp-src rp-src_zoominfo"
      },
      {
        id: "a4",
        text: `${p.company} had a Closed - Lost opportunity 9 months ago, and now is a good time to revisit.`,
        source: "Gong",
        sourceClass: "rp-src rp-src_gong"
      },
      {
        id: "a5",
        text: `${p.company} hired a new Head of Revenue Operations.`,
        source: "ZoomInfo",
        sourceClass: "rp-src rp-src_zoominfo"
      }
    ];
  }

  get prospectInsights() {
    const p = this.drawerProspect;
    if (!p) return [];
    return [
      {
        id: "p1",
        text: p.why,
        source: "Gong",
        sourceClass: "rp-src rp-src_gong"
      },
      {
        id: "p2",
        text: `${p.name.split(" ")[0]} has engaged with prior outreach on email.`,
        source: "Email",
        sourceClass: "rp-src rp-src_email"
      },
      {
        id: "p3",
        text: `${p.name.split(" ")[0]} is a ${p.title}, a relevant title.`,
        source: "ZoomInfo",
        sourceClass: "rp-src rp-src_zoominfo"
      }
    ];
  }

  get hasSelectedProspects() {
    return this.selectedProspectIds.size > 0;
  }

  // ===== Detail header actions =====
  get _actionsEnabled() {
    return this.hasSelectedProspects && !this.segmentFullyEnrolled;
  }

  get enrollCadenceClass() {
    return this._actionsEnabled
      ? "rp-btn rp-btn_primary"
      : "rp-btn rp-btn_primary rp-btn_disabled";
  }

  get rejectSelectedClass() {
    return this._actionsEnabled
      ? "rp-btn rp-btn_secondary rp-btn_danger"
      : "rp-btn rp-btn_secondary rp-btn_danger rp-btn_disabled";
  }

  // ===== Grouped button classes =====
  get _groupBaseClass() {
    return this._actionsEnabled
      ? "rp-group-btn"
      : "rp-group-btn rp-group-btn_disabled";
  }
  get approveGroupBtnClass() {
    return this._groupBaseClass;
  }
  get enrollGroupBtnClass() {
    return this._groupBaseClass;
  }
  get assignGroupBtnClass() {
    return this._groupBaseClass;
  }
  get rejectGroupBtnClass() {
    return this._actionsEnabled
      ? "rp-group-btn rp-group-btn_danger"
      : "rp-group-btn rp-group-btn_danger rp-group-btn_disabled";
  }

  // ===== Enroll modal =====
  _openEnrollModal(prospects, segment) {
    this._enrollModalProspects = prospects.slice();
    // Prefer the AIQ-recommended cadence if the run has one; else first.
    this.enrollModalCadenceKey =
      segment?.recommendedCadenceKey || CADENCES[0].key;
    this.enrollModalAssignTarget = "me";
    this.enrollModalCadenceMenuOpen = false;
    this.enrollModalOpen = true;
  }

  handleCloseEnrollModal() {
    this.enrollModalOpen = false;
    this._enrollModalProspects = [];
    this.enrollModalCadenceMenuOpen = false;
  }

  handleModalBackdropClick(event) {
    // Only close if the click actually landed on the backdrop, not on
    // the modal card itself (which stops propagation via its own click).
    if (event.target === event.currentTarget) {
      this.handleCloseEnrollModal();
    }
  }

  handleStopModalCardClick(event) {
    event.stopPropagation();
    // Also close the cadence menu if user clicks outside it inside the
    // modal card.
    if (this.enrollModalCadenceMenuOpen) {
      this.enrollModalCadenceMenuOpen = false;
    }
  }

  handleToggleModalCadenceMenu(event) {
    event.stopPropagation();
    this.enrollModalCadenceMenuOpen = !this.enrollModalCadenceMenuOpen;
  }

  handleSelectModalCadence(event) {
    const key = event.currentTarget.dataset.key;
    if (!key) return;
    this.enrollModalCadenceKey = key;
    this.enrollModalCadenceMenuOpen = false;
  }

  handleModalAssignChange(event) {
    const key = event.currentTarget.dataset.key;
    if (!key) return;
    this.enrollModalAssignTarget = key;
  }

  handleConfirmEnroll() {
    const list = this._enrollModalProspects;
    if (!list || !list.length) return;
    this._enrollProspects(list, {
      cadenceKey: this.enrollModalCadenceKey,
      assignTarget: this.enrollModalAssignTarget
    });
    this.selectedProspectIds = new Set();
    this.handleCloseEnrollModal();
  }

  get enrollModalSelectedCadence() {
    return (
      CADENCES.find((c) => c.key === this.enrollModalCadenceKey) ||
      CADENCES[0]
    );
  }

  get enrollModalCadenceName() {
    return this.enrollModalSelectedCadence?.name || "";
  }

  get enrollModalCadenceIsRecommended() {
    const active = this.activeSegment;
    // If launched from the drill-in, activeSegment is the current run.
    // If launched from the segment list, we still know it because
    // _openEnrollModal picked its recommendation.
    if (!active) return false;
    return (
      active.source === "aiq" &&
      active.recommendedCadenceKey === this.enrollModalCadenceKey
    );
  }

  get enrollModalCadenceOptions() {
    const active = this.activeSegment;
    const rec = active?.source === "aiq" ? active.recommendedCadenceKey : null;
    return CADENCES.map((c) => {
      const isRec = c.key === rec;
      const isSelected = c.key === this.enrollModalCadenceKey;
      return {
        key: c.key,
        name: c.name,
        isRecommended: isRec,
        isSelected,
        rowClass: isSelected
          ? "rp-picklist-option rp-picklist-option_selected"
          : "rp-picklist-option"
      };
    });
  }

  get enrollModalCadenceMenuClass() {
    return this.enrollModalCadenceMenuOpen
      ? "rp-picklist rp-picklist_open"
      : "rp-picklist";
  }

  get enrollModalCadenceTriggerAria() {
    return this.enrollModalCadenceMenuOpen ? "true" : "false";
  }

  get enrollModalAssignOptions() {
    return [
      { key: "me", label: "Me" },
      { key: "record-owner", label: "Record owner" },
      { key: "another", label: "Another Sales Engagement user" }
    ].map((o) => ({
      ...o,
      checked: o.key === this.enrollModalAssignTarget,
      radioClass:
        o.key === this.enrollModalAssignTarget
          ? "rp-radio rp-radio_checked"
          : "rp-radio"
    }));
  }

  get enrollModalCount() {
    return this._enrollModalProspects.length;
  }

  get enrollModalTitle() {
    const n = this.enrollModalCount;
    if (n === 1) return "Enroll prospect in cadence";
    return `Enroll ${n} prospects in cadence`;
  }

  get enrollModalCadenceMeta() {
    const c = this.enrollModalSelectedCadence;
    if (!c) return null;
    return {
      creator: c.creator,
      lastModified: c.lastModified,
      description: c.description
    };
  }

  handleApproveSelected() {
    if (!this._actionsEnabled) return;
    const nextStatus = { ...this.statusById };
    for (const id of this.selectedProspectIds) {
      nextStatus[id] = STATUS_APPROVED;
    }
    this.statusById = nextStatus;
    this.selectedProspectIds = new Set();
  }

  handleAssignToAgent() {
    if (!this._actionsEnabled) return;
    // Prototype: no-op — hook this up to the assignment flow when built.
  }

  handleEnrollToCadence() {
    if (!this._actionsEnabled || !this.activeSegment) return;
    const picked = this.activeSegment.prospects.filter((p) =>
      this.selectedProspectIds.has(p.id)
    );
    if (!picked.length) return;
    this._openEnrollModal(picked, this.activeSegment);
  }

  handleRejectSelected() {
    if (!this._actionsEnabled) return;
    const nextStatus = { ...this.statusById };
    for (const id of this.selectedProspectIds) {
      nextStatus[id] = STATUS_REJECTED;
    }
    this.statusById = nextStatus;
    this.selectedProspectIds = new Set();
  }

  // Legacy handler references (kept for compatibility with other spots
  // that may still call into these; the drawer's Approve-and-enroll
  // path uses _enrollProspects directly).
  handleEnrollSelected() {
    this.handleEnrollToCadence();
  }

  handleEnrollAllInSegment() {
    if (!this.activeSegmentId || !this.activeSegment) return;
    const next = new Set(this.enrolledIds);
    next.add(this.activeSegmentId);
    this.enrolledIds = next;
    this._enrollProspects(this.activeSegment.prospects);
  }

  get approveAndEnrollLabel() {
    // "Approve and send" only when the rep is enrolling *themselves* AND
    // the first cadence step is an email — because that's the one case
    // where clicking the button actually fires an outbound message right
    // away. Every other combination (assigned to someone else, or first
    // step is a call/LinkedIn/etc.) just enrolls into the cadence, so
    // "Enroll" is the honest label.
    if (this.drawerAssignTarget !== "me") return "Enroll";
    const first = this.selectedCadence?.steps?.[0];
    if (first && first.channel === "Email") return "Add to Cadence and Start";
    return "Enroll";
  }

  handleApproveAndEnroll() {
    const p = this.drawerProspect;
    if (!p) return;
    // Figure out who comes next in the current visible list BEFORE the
    // enrollment removes the current prospect from view. That way rapid
    // Approve-and-enroll clicks feel like a burndown queue.
    const nextId = this._nextVisibleProspectIdAfter(p.id);
    this._enrollProspects([p], {
      cadenceKey: this.drawerSelectedCadenceKey,
      assignTarget: this.drawerAssignTarget
    });
    if (nextId) {
      // Keep the drawer open on the next prospect. Reset the cadence
      // step expansion so the top step is expanded again.
      this._advanceDrawerTo(nextId);
    } else {
      // No one left in this segment — close the drawer so the user sees
      // the empty state below.
      this.handleCloseDrawer();
    }
  }

  _nextVisibleProspectIdAfter(currentId) {
    const visible = this.visibleProspects;
    if (!visible.length) return null;
    const idx = visible.findIndex((v) => v.id === currentId);
    if (idx === -1) return visible[0]?.id || null;
    // The visible list still includes the current prospect (enrollment
    // hasn't happened yet), so "next" is idx + 1. If we're at the end,
    // fall back to the previous one so the drawer doesn't just close on
    // the last enroll — but if there's only the one, return null.
    if (idx + 1 < visible.length) return visible[idx + 1].id;
    if (idx - 1 >= 0) return visible[idx - 1].id;
    return null;
  }

  _advanceDrawerTo(id) {
    this.drawerProspectId = id;
    this.drawerTab = "cadence";
    // Reset cadence expansion to the first step of the currently
    // selected cadence — the user is looking at a new prospect but
    // keeps their previously chosen cadence/assignment (feels like a
    // "keep my defaults, just show me the next one" flow).
    const first = this.selectedCadence?.steps?.[0];
    this.drawerCadenceExpandedId = first ? first.id : "d1";
    this.cadenceMetaExpanded = false;
    this.cadenceMenuOpen = false;
    this.assignMenuOpen = false;
  }

  // ===== Enrollment + toast plumbing =====
  _enrollProspects(prospects, options = {}) {
    if (!prospects || !prospects.length) return;
    // Filter out anyone already enrolled — clicking Enroll all twice
    // shouldn't double-count or re-toast.
    const fresh = prospects.filter((p) => !this.enrolledProspectIds.has(p.id));
    if (!fresh.length) return;

    const nextEnrolled = new Set(this.enrolledProspectIds);
    fresh.forEach((p) => nextEnrolled.add(p.id));
    this.enrolledProspectIds = nextEnrolled;

    // Auto-mark a segment as fully enrolled if every one of its prospects
    // is now enrolled — keeps the segment-list pill state honest.
    const nextSegmentEnrolled = new Set(this.enrolledIds);
    for (const seg of SEGMENTS) {
      const remaining = seg.prospects.filter(
        (p) => !nextEnrolled.has(p.id)
      );
      if (!remaining.length) nextSegmentEnrolled.add(seg.id);
    }
    this.enrolledIds = nextSegmentEnrolled;

    // Resolve cadence + step. Every enroll call now specifies which
    // cadence and how it was assigned, so the priority list can render
    // the *actual* enrolled cadence rather than a hardcoded fallback.
    const cadenceKey =
      options.cadenceKey || this.drawerSelectedCadenceKey || CADENCES[0].key;
    const cadence = CADENCES.find((c) => c.key === cadenceKey) || CADENCES[0];
    const assignTarget = options.assignTarget || "me";
    // Rule: if the rep enrolled themselves AND the first step is Email,
    // the system "already sent" that first email — so the prospect
    // lands on step 2 in Outreach Mode. Otherwise they land on step 1.
    const firstStep = cadence.steps[0];
    const startStep =
      assignTarget === "me" && firstStep && firstStep.channel === "Email"
        ? Math.min(2, cadence.steps.length)
        : 1;

    window.dispatchEvent(
      new CustomEvent("reviewprospects:enroll", {
        detail: {
          prospects: fresh.map((p) => ({ ...p })),
          cadence: {
            key: cadence.key,
            name: cadence.name,
            steps: cadence.steps.map((s) => ({ ...s })),
            totalSteps: cadence.steps.length
          },
          startStep,
          assignTarget
        }
      })
    );
    const n = fresh.length;
    const prefix =
      n === 1
        ? `1 prospect was added to "${cadence.name}" cadence. `
        : `${n} prospects were added to "${cadence.name}" cadence. `;
    this._showToast(prefix);
  }

  get toastMessagePrefix() {
    return this.toastMessage;
  }

  _showToast(message) {
    this.toastMessage = message;
    this.toastVisible = true;
    if (this._toastTimeoutId) {
      clearTimeout(this._toastTimeoutId);
    }
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this._toastTimeoutId = setTimeout(() => {
      this.toastVisible = false;
      this._toastTimeoutId = null;
    }, 6000);
  }

  handleToastOpenOutreach() {
    // Ask figmaWorkModeV2 to flip the V10 toggle to Outreach Mode.
    window.dispatchEvent(new CustomEvent("reviewprospects:openoutreach"));
    this.toastVisible = false;
    if (this._toastTimeoutId) {
      clearTimeout(this._toastTimeoutId);
      this._toastTimeoutId = null;
    }
  }

  handleToastDismiss() {
    this.toastVisible = false;
    if (this._toastTimeoutId) {
      clearTimeout(this._toastTimeoutId);
      this._toastTimeoutId = null;
    }
  }
}
