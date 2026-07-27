import { LightningElement, track } from "lwc";

const STATUS_PENDING = "pending";
const STATUS_APPROVED = "approved";
const STATUS_REJECTED = "rejected";

const SEGMENTS = [
  {
    id: "revops-seriesbc-saas",
    title: "RevOps leaders at Series B and C SaaS scaling GTM",
    description:
      "Revenue and sales operations owners at funded SaaS companies consolidating their outreach stack.",
    refreshedLabel: "Refreshed 2h ago",
    newDelta: 3,
    isTopPick: true,
    prospects: [
      {
        id: "pn",
        name: "Priya Nair",
        title: "VP, Revenue Operations",
        email: "priya.nair@northbeam.com",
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
      }
    ]
  },
  {
    id: "heads-of-sales-hiring",
    title: "Heads of Sales hiring SDRs this quarter",
    description:
      "Sales leaders expanding outbound teams, where ramp speed and rep productivity are top of mind.",
    refreshedLabel: "Refreshed 5h ago",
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
      }
    ]
  },
  {
    id: "demand-gen-funded",
    title: "Demand gen leaders after a new funding round",
    description:
      "Marketing leaders with fresh budget who need to convert campaigns into qualified pipeline faster.",
    refreshedLabel: "Refreshed yesterday",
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
      }
    ]
  },
  {
    id: "ops-execs-tool-stack",
    title: "Ops executives consolidating their sales tool stack",
    description:
      "Operations leaders reducing tool sprawl and cost across the go-to-market org.",
    refreshedLabel: "Refreshed yesterday",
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
      }
    ]
  }
];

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

  // ===== Toast =====
  @track toastVisible = false;
  @track toastMessage = "";
  _toastTimeoutId = null;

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
          isEnrolled ? "rp-row_enrolled" : "",
          s.isTopPick && !isEnrolled ? "rp-row_toppick" : ""
        ]
          .filter(Boolean)
          .join(" "),
        prospectLabel: isEnrolled
          ? "All enrolled"
          : `${remaining} prospects`,
        enrollLabel: isEnrolled ? "Enrolled" : "Enroll all",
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
        deltaLabel: `+${s.newDelta} new`
      };
    });
  }

  // ===== Daily-summary hero =====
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
    if (!id) return;
    this.selectedId = id;
    this.activeSegmentId = id;
    this.selectedProspectIds = new Set();
    this.activeStatus = STATUS_PENDING;
    this.statusById = {};
  }

  handleEnrollAll(event) {
    event.stopPropagation();
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    const segment = SEGMENTS.find((s) => s.id === id);
    if (!segment) return;
    // If everyone's already enrolled, this button is a no-op.
    const anyRemaining = segment.prospects.some(
      (p) => !this.enrolledProspectIds.has(p.id)
    );
    if (!anyRemaining) return;
    this._enrollProspects(segment.prospects);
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
    this.drawerCadenceExpandedId = "d1";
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

  get cadenceSteps() {
    const p = this.drawerProspect;
    if (!p) return [];
    const items = [
      {
        id: "d1",
        day: "Day 1",
        title: "Intro email",
        channel: "Email",
        icon: "utility:email",
        iconClass: "rp-day-icon rp-day-icon_email"
      },
      {
        id: "d3",
        day: "Day 3",
        title: "Connection request",
        channel: "LinkedIn",
        icon: "utility:socialshare",
        iconClass: "rp-day-icon rp-day-icon_linkedin"
      },
      {
        id: "d5",
        day: "Day 5",
        title: "Call and voicemail",
        channel: "Call",
        icon: "utility:call",
        iconClass: "rp-day-icon rp-day-icon_call"
      },
      {
        id: "d8",
        day: "Day 8",
        title: "Value bump",
        channel: "Email",
        icon: "utility:email",
        iconClass: "rp-day-icon rp-day-icon_email"
      }
    ];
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

  get enrollSelectedClass() {
    const enabled = this.hasSelectedProspects && !this.segmentFullyEnrolled;
    return enabled
      ? "rp-btn rp-btn_secondary"
      : "rp-btn rp-btn_secondary rp-btn_disabled";
  }

  get enrollAllHeaderClass() {
    return this.segmentFullyEnrolled
      ? "rp-btn rp-btn_primary rp-btn_disabled"
      : "rp-btn rp-btn_primary";
  }

  get enrollAllHeaderLabel() {
    return this.segmentFullyEnrolled ? "Enrolled" : "Enroll all";
  }

  handleEnrollSelected() {
    if (!this.hasSelectedProspects || !this.activeSegment) return;
    const enrolled = this.activeSegment.prospects.filter((p) =>
      this.selectedProspectIds.has(p.id)
    );
    this._enrollProspects(enrolled);
    this.selectedProspectIds = new Set();
  }

  handleEnrollAllInSegment() {
    if (!this.activeSegmentId || !this.activeSegment) return;
    const next = new Set(this.enrolledIds);
    next.add(this.activeSegmentId);
    this.enrolledIds = next;
    this._enrollProspects(this.activeSegment.prospects);
  }

  handleApproveAndEnroll() {
    const p = this.drawerProspect;
    if (!p) return;
    this._enrollProspects([p]);
    this.handleCloseDrawer();
  }

  // ===== Enrollment + toast plumbing =====
  _enrollProspects(prospects) {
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

    window.dispatchEvent(
      new CustomEvent("reviewprospects:enroll", {
        detail: { prospects: fresh.map((p) => ({ ...p })) }
      })
    );
    const n = fresh.length;
    const prefix =
      n === 1
        ? `1 prospect was enrolled and added to `
        : `${n} prospects were enrolled and added to `;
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
