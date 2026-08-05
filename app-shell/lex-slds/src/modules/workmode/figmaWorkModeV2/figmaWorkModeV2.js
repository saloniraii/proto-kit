import { LightningElement, track } from "lwc";
import { dial, end, getCall, subscribe } from "../../../store/callStore";
import CadenceMarkCompleteModal from "ui/cadenceMarkCompleteModal";
import CadenceSkipStepModal from "ui/cadenceSkipStepModal";
import CadenceReassignModal from "ui/cadenceReassignModal";
import CadenceAdjustTimingModal from "ui/cadenceAdjustTimingModal";
import CadenceRemoveModal from "ui/cadenceRemoveModal";

// Version: 2026-07-09b - Flow Composer with Cohesive Scenario
const HIDE_HEADER_STYLE_ID = "figma-work-mode-v2-hide-header";

const V9_GRAPHS = {
  "Ava Bennett": {
    center: {
      initials: "AB",
      name: "Ava Bennett",
      title: "Financial Director"
    },
    stakeholders: [
      {
        id: "rl",
        initials: "RL",
        name: "Robert Lin",
        title: "CFO",
        known: false,
        badge: "Economic Buyer (inferred)",
        badgeClass: "vd-rel-map__badge_econ"
      },
      {
        id: "ps",
        initials: "PS",
        name: "Priya Shah",
        title: "Head of Dev Ops",
        known: true,
        badge: "Blocker risk",
        badgeClass: "vd-rel-map__badge_blocker"
      },
      {
        id: "me",
        initials: "ME",
        name: "Mark Ellis",
        title: "VP Finance Ops",
        known: true,
        badge: "Ava's manager",
        badgeClass: null
      },
      {
        id: "jp",
        initials: "JP",
        name: "Jenna Park",
        title: "Treasury Analyst",
        known: false,
        badge: "Champion (likely)",
        badgeClass: "vd-rel-map__badge_champion"
      },
      {
        id: "sc",
        initials: "SC",
        name: "Sam Cortez",
        title: "Controller",
        known: false,
        badge: null,
        badgeClass: null
      }
    ],
    footer: "Based on 4 similar closed-won deals in FinServ"
  },
  "Susan Chang": {
    center: { initials: "SC", name: "Susan Chang", title: "VP of Finance" },
    stakeholders: [
      {
        id: "dn",
        initials: "DN",
        name: "Daniel Ng",
        title: "CFO",
        known: true,
        badge: "Economic Buyer (inferred)",
        badgeClass: "vd-rel-map__badge_econ"
      },
      {
        id: "mp",
        initials: "MP",
        name: "Maya Patel",
        title: "FP&A Lead",
        known: true,
        badge: null,
        badgeClass: null
      },
      {
        id: "ac",
        initials: "AC",
        name: "Alex Cho",
        title: "Dir. Accounting",
        known: false,
        badge: null,
        badgeClass: null
      },
      {
        id: "nr",
        initials: "NR",
        name: "Nia Roberts",
        title: "Procurement",
        known: false,
        badge: "Blocker risk",
        badgeClass: "vd-rel-map__badge_blocker"
      }
    ],
    footer: "Based on 2 similar closed-won deals"
  },
  "Orion Chiu": {
    center: { initials: "OC", name: "Orion Chiu", title: "Finance Director" },
    stakeholders: [
      {
        id: "lw",
        initials: "LW",
        name: "Linda Wu",
        title: "VP Finance",
        known: false,
        badge: "Economic Buyer (inferred)",
        badgeClass: "vd-rel-map__badge_econ"
      },
      {
        id: "ko",
        initials: "KO",
        name: "Kai Ortiz",
        title: "Treasury Lead",
        known: true,
        badge: "Champion (likely)",
        badgeClass: "vd-rel-map__badge_champion"
      },
      {
        id: "dm",
        initials: "DM",
        name: "Derek Moss",
        title: "SAP Admin",
        known: false,
        badge: "Blocker risk",
        badgeClass: "vd-rel-map__badge_blocker"
      }
    ],
    footer: "Based on 3 similar SAP TRM accounts"
  },
  "Peter Parker": {
    center: {
      initials: "PP",
      name: "Peter Parker",
      title: "Financial Director"
    },
    stakeholders: [
      {
        id: "sk",
        initials: "SK",
        name: "Sarah Kent",
        title: "CFO",
        known: true,
        badge: "Economic Buyer (inferred)",
        badgeClass: "vd-rel-map__badge_econ"
      },
      {
        id: "tl",
        initials: "TL",
        name: "Tom Li",
        title: "Finance Ops",
        known: true,
        badge: "Champion (likely)",
        badgeClass: "vd-rel-map__badge_champion"
      },
      {
        id: "rv",
        initials: "RV",
        name: "Rosa Vega",
        title: "Treasury",
        known: false,
        badge: null,
        badgeClass: null
      }
    ],
    footer: "Based on 2 recent AeroGrid-similar deals"
  },
  "Jacob Webster": {
    center: { initials: "JW", name: "Jacob Webster", title: "Finance Lead" },
    stakeholders: [
      {
        id: "ev",
        initials: "EV",
        name: "Erica Vance",
        title: "CFO",
        known: false,
        badge: "Economic Buyer (inferred)",
        badgeClass: "vd-rel-map__badge_econ"
      },
      {
        id: "pg",
        initials: "PG",
        name: "Paul Greer",
        title: "VP Accounting",
        known: false,
        badge: null,
        badgeClass: null
      },
      {
        id: "mh",
        initials: "MH",
        name: "Mira Hoffman",
        title: "Procurement Lead",
        known: true,
        badge: null,
        badgeClass: null
      }
    ],
    footer: "Based on 2 similar mid-market deals"
  }
};

const V9_ACTIVITY_BY_LEAD = {
  "Ava Bennett": {
    linkedText: "Sarah Kim reached out to Ava Bennett",
    timestamp: "· 3 days ago"
  },
  "Peter Parker": {
    linkedText: "James Lee reached out to Peter Parker",
    timestamp: "· 2 days ago"
  },
  "Orion Chiu": {
    linkedText: "Derek Tran reached out to Orion Chiu",
    timestamp: "· 1 week ago"
  },
  "Jacob Webster": {
    linkedText: "Kevin Park reached out to Jacob Webster",
    timestamp: "· Yesterday"
  },
  "Nina Alvarez": {
    linkedText: "Rachel Wong reached out to Nina Alvarez",
    timestamp: "· 4 hours ago"
  },
  "Elena Torres": {
    linkedText: "Maria Santos reached out to Elena Torres",
    timestamp: "· 5 days ago"
  },
  "David Chen": {
    linkedText: "Tom Bradley reached out to David Chen",
    timestamp: "· 2 hours ago"
  },
  "Nolan Ward": {
    linkedText: "Priya Mehta reached out to Nolan Ward",
    timestamp: "· 3 hours ago"
  },
  "Priya Sundar": {
    linkedText: "Lisa Chen reached out to Priya Sundar",
    timestamp: "· 6 days ago"
  }
};

const VERSIONS = [
  { id: 1, label: "Version 1" },
  { id: 2, label: "Version 2" },
  { id: 3, label: "Version 3" },
  { id: 4, label: "CDX Version 4" },
  { id: 5, label: "PList Version 5" },
  { id: 6, label: "Version 6" },
  { id: 7, label: "Version 7" },
  { id: 8, label: "Version 8" },
  { id: 9, label: "Version 9" },
  { id: 10, label: "V10 Hunter" },
  { id: 11, label: "V11 Darkphone" },
  { id: 12, label: "Version 12" },
  { id: 13, label: "Version 13" },
  { id: 14, label: "V14 CallLog" }
];

export default class FigmaWorkModeV2 extends LightningElement {
  _selection = null;
  version = 13;
  versionMenuOpen = false;
  priorityListCollapsed = false;
  _hasScrolled = false;

  // V14: Omni Rail state
  omniRailActive = ''; // 'panel' | 'phone' | 'email' | 'chat' | ''
  softphonePendingDial = null; // Click-to-dial request for V14 softphone

  // ===== V10-ONLY: Review Prospects toggle state =====
  // Two modes on V10: "work" (default — the priority list + outreach panel)
  // and "review" (the new Review Prospects segment list). All other versions
  // are unaffected — the toggle is only rendered for V10 and this state is
  // ignored elsewhere.
  v10Mode = "review";
  _v10AutoSelected = false;

  // V10/V12: "Before You Reach Out" AI brief refresh timestamp.
  @track _beforeReachOutRefreshedAt = Date.now();
  @track beforeReachOutLoading = false;
  // Lead names whose brief has been successfully refreshed this session.
  // Peter Parker starts errored; refreshing clears the error for the session.
  @track _beforeReachOutRefreshedLeads = new Set();

  get selection() {
    return this._selection;
  }

  set selection(value) {
    this._selection = value;
    // Reset scroll flag when selection changes
    this._hasScrolled = false;
    // A freshly-selected lead has no call in progress yet — the "Live
    // Transcription" badge should only reappear once the rep dials again.
    this.isCallLive = false;
    // Cancel any in-flight transcript reveal from the previous lead's call
    // and reset the count so the next call starts from just the pregame item.
    this._clearCallReveal();
    this._revealedCallItemCount = 1;
    this._lastScrolledCallItemCount = 1;
  }

  /** True once a call has been initiated for the current lead (the docked
   * dialer was popped via requestDial) — drives the "Live Transcription"
   * badge in the Conversation card header. */
  isCallLive = false;

  /** How many items of callConversationFeed (pregame + transcript lines, in
   * order) are currently revealed — drives the gradual, "line by line as the
   * call happens" reveal instead of dumping the whole transcript at once.
   * Starts at 1 so the Opening Line pregame card (already on screen before
   * the call starts) stays visible the instant the call goes live. */
  _revealedCallItemCount = 1;
  _callRevealTimeoutId = null;
  /** Last _revealedCallItemCount value we already auto-scrolled for, so
   * renderedCallback only scrolls again once a new line has actually
   * appeared instead of on every unrelated re-render. */
  _lastScrolledCallItemCount = 1;

  _clearCallReveal() {
    if (this._callRevealTimeoutId) {
      clearTimeout(this._callRevealTimeoutId);
      this._callRevealTimeoutId = null;
    }
  }

  /** Reveals the call transcript one line at a time, on a randomized delay,
   * to feel like a live call happening in real time rather than a static
   * transcript dump. Stops once every non-suggestion line is shown. V7
   * reveals callConversationFeed; V10 reveals its own per-lead transcript
   * (v10CallTranscript, e.g. Orion Chiu's fuller scripted scenario); V9
   * reveals its own ported voice-dialer-v2 chat transcript
   * (v8v9CallFeedItems) instead. */
  _startCallTranscriptReveal() {
    this._clearCallReveal();
    let timeline;
    if (this.isVersion9) {
      timeline = this.v8v9CallFeedItems;
    } else if (this.isVersion10) {
      timeline = this.v10CallTranscript;
    } else {
      timeline = this.callConversationFeed.filter(
        (item) => !item.isSuggestion && !item.isPregame
      );
    }
    const revealNext = () => {
      if (this._revealedCallItemCount >= timeline.length) {
        this._callRevealTimeoutId = null;
        return;
      }
      this._revealedCallItemCount += 1;
      if (this._revealedCallItemCount < timeline.length) {
        const delay = 1400 + Math.floor(Math.random() * 900);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this._callRevealTimeoutId = setTimeout(revealNext, delay);
      } else {
        this._callRevealTimeoutId = null;
      }
    };
    const firstDelay = 1200 + Math.floor(Math.random() * 800);
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this._callRevealTimeoutId = setTimeout(revealNext, firstDelay);
  }

  // ===== V5 Center Console State =====
  aiNotesActive = true;
  convCollapsed = true;
  outboundChannel = "email";
  @track outboundSubject = "";
  @track outboundBody = "";
  @track outboundFromEmail = "ttsai@salesforce.com";
  @track v13RelatedToValue = "";
  @track isDispositionDropdownOpen = false;
  @track isContactModalOpen = false;
  outboundCadenceMeta = "Step 2 of 4 - Competitor-Aware Sequence";
  get outboundShowAgentBadge() {
    return !this.isObFlow && !this.isV10Sms;
  }
  @track aiBadgePopoverOpen = false;
  @track aiBadgePopoverStyle = "";

  // Flow composer fields
  @track flowDescription = "";
  @track flowStartDate = "";
  @track flowStartTime = "";
  @track flowEndDate = "";
  @track flowEndTime = "";
  @track flowContactName = "";
  @track flowAccountName = "";
  @track flowStatus = "";

  get outboundAiSources() {
    return [
      { id: "src1", label: "Prior emails with Ava" },
      { id: "src2", label: "Call notes from 3 weeks ago" },
      { id: "src3", label: "Recent role change at Cirrus" }
    ];
  }

  handleAiBadgeMouseEnter(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    this.aiBadgePopoverStyle = `position:fixed; bottom:${window.innerHeight - rect.top + 8}px; left:${rect.left}px;`;
    this.aiBadgePopoverOpen = true;
  }

  handleAiBadgeMouseLeave() {
    this.aiBadgePopoverOpen = false;
  }
  selectedDisposition = null; // AI will recommend "meeting" but user hasn't selected yet
  totalLeadCount = 16;

  // Call view state
  manualNote = "";
  selectedCallResult = null;

  // Auto-submit countdown
  autoSubmitCountdown = 10;
  _autoSubmitInterval = null;
  _autoSubmitCancelled = false;
  _showAutoSubmitBanner = false; // Only show after clicking Next/Submit

  // Conversation history summary
  @track showHistoryExpanded = false;

  get currentChannel() {
    // Get channel from selected lead, default to call
    if (!this.selection || !this.selection.actionChannel) {
      return "call";
    }

    // Normalize the channel name to lowercase
    const channel = this.selection.actionChannel.toLowerCase();

    // Map various channel names to our feed types
    if (channel === "email") return "email";
    if (channel === "linkedin") return "linkedin";
    if (channel === "sms" || channel === "whatsapp") return "sms";
    if (channel === "flow") return "flow";

    // Default to call for voice/phone/call
    return "call";
  }

  get isCallAction() {
    // Version 7/8: Check if outbound channel is phone/call
    if (this.isVersion7Or8) {
      return (
        this.outboundChannel === "phone" || this.outboundChannel === "call"
      );
    }
    return this.currentChannel === "call";
  }

  get callAiBrief() {
    if (!this.selection) return "";
    const name = this.selection.name || "Lead";
    const title = this.selection.title || "";
    const company = this.selection.company || "";
    const cadence = this.selection.cadence;
    const cadenceStep = cadence
      ? `Cadence step ${cadence.step} of ${cadence.totalSteps}`
      : "";
    const action = cadence ? cadence.name : "Call Back";

    // Build the brief based on screenshot format
    return `${name} · ${title} · ${company} · ${cadenceStep} – ${action}. Prior inbound: called in about financial close automation. Signal: CFO has mandated cutting close cycle from 8 days to 4. Last contact: 1 week ago. High propensity to engage.`;
  }

  get callPreGameContext() {
    return "Maria called in about financial close automation. CFO has set a target to cut close time in half – timing is ideal for a warm follow-up.";
  }

  get callOpeningLine() {
    if (!this.selection) return "";
    const name = this.selection.name || "Lead";
    return `"Hi ${name}, this is [Name] from Novastar – I know you reached out a while back about streamlining your financial close process. I wanted to follow up. Is now a good time?"`;
  }

  get dispositions() {
    const options = [
      { value: "meeting", label: "Meeting Booked", aiRecommended: true },
      { value: "callback", label: "Callback Requested", aiRecommended: false },
      { value: "voicemail", label: "Left Voicemail", aiRecommended: false },
      {
        value: "not-interested",
        label: "Not Interested",
        aiRecommended: false
      },
      { value: "no-answer", label: "No Answer", aiRecommended: false },
      { value: "wrong-number", label: "Wrong Number", aiRecommended: false }
    ];

    return options.map((d) => ({
      ...d,
      pillClass: this._getDispositionPillClass(d.value, d.aiRecommended)
    }));
  }

  get v13DispositionOptions() {
    return [
      { value: "meeting", label: "Meeting Booked" },
      { value: "callback", label: "Callback Requested" },
      { value: "voicemail", label: "No answer / left voicemail" },
      { value: "not-interested", label: "Not Interested" },
      { value: "wrong-number", label: "Wrong Number" }
    ];
  }

  get v13DispositionLabel() {
    if (!this.selectedDisposition) return "Select an outcome";
    const option = this.v13DispositionOptions.find(
      opt => opt.value === this.selectedDisposition
    );
    return option ? option.label : "Select an outcome";
  }

  _getDispositionPillClass(value, aiRecommended) {
    const isSelected = value === this.selectedDisposition;
    const classes = ["vd-disposition-pill"];

    if (isSelected) {
      classes.push("vd-disposition-pill_selected");
    }
    // V10: the "Meeting Booked" result pill matches the other, plain result
    // pills — no agentic/AI-recommended glow-ring treatment. V7/V8/V9 keep
    // their existing look unchanged.
    if (aiRecommended && !isSelected && !this.isVersion10) {
      classes.push("vd-disposition-pill_ai-recommended");
    }

    return classes.join(" ");
  }

  get isAutoSubmitActive() {
    return (
      this.isCallAction &&
      this._showAutoSubmitBanner &&
      !this._autoSubmitCancelled &&
      this.autoSubmitCountdown > 0
    );
  }

  get autoSubmitProgressStyle() {
    const percent = (this.autoSubmitCountdown / 10) * 100;
    return `width: ${percent}%`;
  }

  get autoSubmitBtnClass() {
    return "vd-auto-submit-btn";
  }

  _startAutoSubmitCountdown() {
    this.autoSubmitCountdown = 10;
    this._autoSubmitCancelled = false;
    this._showAutoSubmitBanner = true; // Show the banner

    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this._autoSubmitInterval = setInterval(() => {
      this.autoSubmitCountdown -= 1;

      if (this.autoSubmitCountdown <= 0) {
        this._stopAutoSubmitCountdown();
        // Auto-submit
        this.handleSubmitToCRM();
      }
    }, 1000);
  }

  _stopAutoSubmitCountdown() {
    if (this._autoSubmitInterval) {
      clearInterval(this._autoSubmitInterval);
      this._autoSubmitInterval = null;
    }
    this._showAutoSubmitBanner = false;
  }

  get conversationSummaryMeta() {
    // Metadata line (lighter weight)
    const channel = this.currentChannel;

    if (channel === "email") {
      return "3 emails exchanged • Last reply: 5 days ago • Step 2 of 4 in sequence";
    } else if (channel === "linkedin") {
      return "2 LinkedIn messages • Last reply: Earlier today • Step 1 of 3 in sequence";
    } else if (channel === "call") {
      return "1 call (18 min) • Connected 5 days ago • Step 3 of 4 in sequence";
    } else if (channel === "sms") {
      return "2 SMS messages • Last reply: 2 days ago • Step 4 of 4 (Last touch)";
    }
    return "First touch • No prior conversation";
  }

  get conversationSummaryAI() {
    // AI summary line (bold) - make it a full sentence with more context
    const channel = this.currentChannel;

    if (channel === "email") {
      return "Prospect is open to evaluating alternatives and has budget allocated for Q4, wants a financial-close time comparison before CFO call.";
    } else if (channel === "linkedin") {
      return "Currently mid-audit of their financial tooling stack and actively evaluating new options to replace legacy system.";
    } else if (channel === "call") {
      return "Prospect confirmed interest in alternatives with Q4 budget allocated and needs CFO involved before making short-list decision.";
    } else if (channel === "sms") {
      return "Lead responded positively to expansion discussion and is open to learning how similar teams scaled their finance operations.";
    }
    return "Prospect has shown interest and engagement, actively evaluating solutions for their finance operations needs.";
  }

  get lastMessageSummary() {
    // Return collapsed summary of last message based on channel
    const channel = this.currentChannel;

    if (channel === "email") {
      return {
        channelIcon: "utility:email",
        channelLabel: "Email",
        timestamp: "5 days ago",
        outcome:
          "Connected - Ava open to evaluating alternatives; budget set for Q4",
        snippet:
          "Ava mentioned evaluating alternatives and has budget allocated for Q4"
      };
    } else if (channel === "linkedin") {
      return {
        channelIcon: "utility:socialshare",
        channelLabel: "LinkedIn",
        timestamp: "Earlier today",
        outcome: null,
        snippet:
          "Thanks for reaching out! We're mid-audit of our financial tooling right now"
      };
    } else if (channel === "sms") {
      return {
        channelIcon: "utility:sms",
        channelLabel: "SMS",
        timestamp: "Yesterday 3:47 PM",
        outcome: null,
        snippet:
          "Perfect! Booking link: cal.com/alex-sf. Takes 2 min to schedule"
      };
    }

    // Call channel (default)
    return {
      channelIcon: "utility:call",
      channelLabel: "Call",
      timestamp: "5 days ago",
      outcome: "Connected",
      snippet: "Ava open to evaluating alternatives; budget set for Q4"
    };
  }

  get outboundChannelOptions() {
    return [
      {
        value: "email",
        label: "Email (suggested)",
        isSelected: this.outboundChannel === "email"
      },
      {
        value: "linkedin",
        label: "LinkedIn",
        isSelected: this.outboundChannel === "linkedin"
      },
      {
        value: "sms",
        label: "SMS",
        isSelected: this.outboundChannel === "sms"
      },
      {
        value: "whatsapp",
        label: "WhatsApp",
        isSelected: this.outboundChannel === "whatsapp"
      }
    ];
  }

  get outboundChannelLabel() {
    const map = {
      email: "Email",
      linkedin: "LinkedIn",
      sms: "SMS",
      whatsapp: "WhatsApp",
      phone: "Call",
      call: "Call",
      flow: this.isFlowCase ? "Create Case" : "Create Event"
    };
    return map[this.outboundChannel] || "Email";
  }

  get outboundChannelIcon() {
    const map = {
      email: "utility:email",
      linkedin: "utility:socialshare",
      sms: "utility:sms",
      whatsapp: "utility:chat",
      phone: "utility:call",
      call: "utility:call",
      flow: this.isFlowCase ? "utility:case" : "utility:event"
    };
    return map[this.outboundChannel] || "utility:email";
  }

  get isObEmail() {
    return this.outboundChannel === "email";
  }

  // V10: Email composer must match the native Lightning email action layout
  // (eng constraint) — reflowed toolbar, no Tone/Refine, icon row in footer.
  get isV10Email() {
    return this.isVersion10Or11 && this.isObEmail;
  }

  get isObLinkedIn() {
    return this.outboundChannel === "linkedin";
  }

  // V10: eng constraint — LinkedIn's composer (fields, buttons, everything)
  // is entirely LinkedIn's own native UI; WM can't customize it and can only
  // embed it inside WM's chrome. Same underlying constraint as Email, just a
  // different native surface. No Tone/Refine can live inside it.
  get isV10LinkedIn() {
    return this.isVersion10Or11 && this.isObLinkedIn;
  }

  // V10: true whenever the active composer is one of the "native embed"
  // channels (Email or LinkedIn) that WM doesn't control internally, vs.
  // SMS/Flow which are still fully WM-owned composers.
  get isV10Sms() {
    return this.isVersion10Or11 && this.isObSms;
  }

  get showSmsTone() {
    return !this.isV10Sms;
  }

  get isV10NativeEmbed() {
    return this.isV10Email || this.isV10LinkedIn;
  }

  // V10: Refine can't be injected into a native embed's own UI (Email or
  // LinkedIn), so hide it there while still showing it for SMS/Flow and for
  // older versions. Kept separate from outboundShowAgentBadge so the
  // AI-Generated badge in the composer header is unaffected.
  get showRefineButton() {
    return this.outboundShowAgentBadge && !this.isV10NativeEmbed;
  }

  // V10: LinkedIn's Tone pills live inside LinkedIn's own native composer,
  // which WM can't customize — hide them there, same reasoning as Email.
  get showLinkedInTone() {
    return !this.isV10LinkedIn;
  }

  // V10: adds the bordered "native embed" frame to the Email compose area
  // only when eng's Aura/native constraint applies (isV10Email); no-op class
  // for other versions/channels, which keep the plain v8-compose-area look.
  get emailComposeAreaClass() {
    return this.isV10Email
      ? "v8-compose-area v10-native-embed-frame"
      : "v8-compose-area";
  }

  // V10: same framing treatment for LinkedIn's compose area.
  get linkedinComposeAreaClass() {
    return this.isV10LinkedIn
      ? "v8-compose-area v10-native-embed-frame"
      : "v8-compose-area";
  }

  get isObSms() {
    return (
      this.outboundChannel === "sms" || this.outboundChannel === "whatsapp"
    );
  }

  get isObFlow() {
    return this.outboundChannel === "flow";
  }

  get outboundSendLabel() {
    if (this.isV10LinkedIn) return "Completed";
    return this.isObFlow ? "Next" : "Send";
  }

  get sendBtnClass() {
    return this.isObEmail ? "v8-send-btn v8-send-main" : "v8-send-btn";
  }

  sendDropdownOpen = false;

  handleSendDropdownToggle() {
    this.sendDropdownOpen = !this.sendDropdownOpen;
  }

  // Determine which type of Flow based on lead data
  get flowType() {
    // For now, default to "event" - can be customized per lead
    // In real implementation, this would come from lead metadata
    return this.selection?.flowType || "event";
  }

  get isFlowEvent() {
    return this.isObFlow && this.flowType === "event";
  }

  get isFlowCase() {
    return this.isObFlow && this.flowType === "case";
  }

  get outboundRecipientInitials() {
    if (!this.selection || !this.selection.name) return "AB";
    const parts = this.selection.name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return this.selection.name.substring(0, 2).toUpperCase();
  }

  get outboundRecipientEmail() {
    if (!this.selection || !this.selection.name) return "";
    // Generate email from name (simplified)
    const name = this.selection.name.toLowerCase().replace(/\s+/g, ".");
    return `${name}@example.com`;
  }

  get outboundFromEmailOptions() {
    return [
      { label: "ttsai@salesforce.com", value: "ttsai@salesforce.com" },
      { label: "alex.rivers@salesforce.com", value: "alex.rivers@salesforce.com" }
    ];
  }

  get outboundComposerPlaceholder() {
    if (this.outboundChannel === "linkedin") {
      return "Write your LinkedIn message…";
    }
    return "Write your message…";
  }

  // Sample conversation feeds for different channels
  callConversationFeed = [
    {
      id: "pregame-call",
      isPregame: true,
      isTranscript: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: false,
      wrapperClass: "vd-transcript-wrapper vd-inline-pregame",
      whyNow:
        "Tiffany just opened your email about the Q2 roadmap 3 minutes ago and spent 2:15 reading it.",
      body: "\"Hey Tiffany — saw you checked out our Q2 updates. I wanted to touch base while it's fresh and see if any of those capabilities align with what you're working on this quarter.\""
    },
    {
      id: "transcript-1",
      isTranscript: true,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: false,
      wrapperClass: "vd-transcript-wrapper vd-transcript-wrapper_seller",
      speaker: "You",
      text: "Hi Tiffany, this is Alex from Salesforce. How are you doing today?",
      time: "0:03"
    },
    {
      id: "transcript-2",
      isTranscript: true,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: false,
      wrapperClass: "vd-transcript-wrapper vd-transcript-wrapper_prospect",
      speaker: "Tiffany Chen",
      text: "Hi Alex! I'm doing well, thanks. Good timing actually—I was just looking at your email.",
      time: "0:12"
    },
    {
      id: "suggestion-1",
      isSuggestion: true,
      isTranscript: false,
      isPregame: false,
      isEmail: false,
      isSms: false,
      isLinkedin: false,
      wrapperClass: "vd-transcript-wrapper vd-inline-suggestion",
      suggestionId: "sug-1",
      title: "Email engagement",
      body: '"That\'s great to hear! I noticed you spent some time on the mobile capabilities section. Is mobile experience something your team is prioritizing this quarter?"'
    }
  ];

  emailConversationFeed = [
    {
      id: "email-1",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: true,
      isSms: false,
      isLinkedin: false,
      isCall: false,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--outbound",
      from: "Alex Webster",
      to: "Ava Bennett",
      subject: "Thought on your Q3 earnings call",
      body: "Hi Ava, caught the competitor mention during the Q3 earnings call. If you're evaluating options, I'd be happy to share a two-page comparison covering close-cycle time, audit trail, and ERP integration cost. Worth a quick look?",
      timestamp: "3 weeks ago"
    },
    {
      id: "linkedin-1",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: true,
      isCall: false,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--inbound",
      from: "Ava Bennett",
      to: "You",
      body: "Thanks for the note — timely. I'll take a look.",
      timestamp: "2 weeks ago"
    },
    {
      id: "call-1",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: false,
      isCall: true,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--full",
      duration: "18 min",
      timestamp: "5 days ago",
      outcome: "Connected",
      summaryPoints: [
        "Ava open to evaluating alternatives; budget set for Q4",
        "Wants a financial-close time comparison vs. current vendor",
        "CFO Robert Lin needs to be looped in before short-list",
        "Next step: send comparison doc + a 30-min CFO brief"
      ]
    }
  ];

  linkedinConversationFeed = [
    {
      id: "linkedin-1",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: true,
      wrapperClass: "vd-social-message vd-social-message_outbound",
      from: "You",
      to: "Theo Rivera",
      body: "Theo — saw your post about treasury tech. We work with Controllers at Aegis-sized companies on this exact problem. Happy to share what's been working if you want to connect.",
      timestamp: "2 days ago"
    },
    {
      id: "linkedin-2",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: false,
      isLinkedin: true,
      wrapperClass: "vd-social-message vd-social-message_inbound",
      from: "Theo Rivera",
      to: "You",
      body: "Thanks for reaching out! We're mid-audit of our financial tooling right now. Specifically looking for something that can handle integration with our banking stack and meet SOC 2 requirements. Would love to hear more.",
      timestamp: "Earlier today"
    }
  ];

  smsConversationFeed = [
    {
      id: "sms-1",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: true,
      isLinkedin: false,
      isCall: false,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--outbound",
      from: "Alex Webster",
      to: "Jacob Webster",
      text: "Hi Jacob, this is Alex from Salesforce. Wanted to follow up on our conversation about FP&A automation. Do you have 10 min this week for a quick call?",
      timestamp: "Yesterday 2:30 PM"
    },
    {
      id: "sms-2",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: true,
      isLinkedin: false,
      isCall: false,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--inbound",
      from: "Jacob Webster",
      to: "You",
      text: "Hey! Yes definitely. Send details",
      timestamp: "Yesterday 3:45 PM"
    },
    {
      id: "sms-3",
      isTranscript: false,
      isPregame: false,
      isSuggestion: false,
      isEmail: false,
      isSms: true,
      isLinkedin: false,
      isCall: false,
      wrapperClass: "vd-conv-message-wrapper vd-conv-message-wrapper--outbound",
      from: "Alex Webster",
      to: "Jacob Webster",
      text: "Perfect! Booking link: cal.com/alex-sf. Takes 2 min to schedule. Looking forward to it!",
      timestamp: "Yesterday 3:47 PM"
    }
  ];

  get conversationFeedItems() {
    // Return the appropriate feed based on currentChannel
    switch (this.currentChannel) {
      case "email":
        return this.emailConversationFeed;
      case "linkedin":
        return this.linkedinConversationFeed;
      case "sms":
        return this.smsConversationFeed;
      case "call":
      default:
        return this.callConversationFeed;
    }
  }

  /**
   * Call-lead Conversation panel, gated on call state:
   *  - Before the rep clicks Call (isCallLive false): show only the Opening
   *    Line pregame item — no transcript, no suggestions yet.
   *  - After Call is clicked (isCallLive true): reveal the transcript lines
   *    one at a time (see _startCallTranscriptReveal) so it plays out like a
   *    live call rather than appearing all at once. Suggested replies are
   *    left out for now.
   * Other channels (email/linkedin/sms) are unaffected — they keep showing
   * their full history via conversationFeedItems directly.
   */
  get visibleCallFeedItems() {
    // V10's Conversation panel is a plain live transcript feed — no
    // pregame/"Opening Line" suggestion card and no inline suggestion
    // cards, just transcript lines revealed as the call happens.
    if (!this.isCallLive) {
      return [];
    }
    return this.v10CallTranscript.slice(0, this._revealedCallItemCount);
  }

  /**
   * V10's live-call transcript, keyed by lead name — lets specific leads
   * (e.g. Orion Chiu) get a fuller, scenario-specific back-and-forth instead
   * of the generic 2-line default. Falls back to the shared
   * callConversationFeed transcript lines (minus the pregame/suggestion
   * cards V10 doesn't show) for any lead without a dedicated script, so V7
   * — which reads callConversationFeed directly and unfiltered via
   * conversationFeedItems — is completely unaffected by this.
   */
  get v10CallTranscript() {
    const name = this.selection?.name;
    if (name === "Orion Chiu") {
      return [
        {
          id: "orion-t1",
          wrapperClass: "vd-transcript-wrapper vd-transcript-wrapper_seller",
          speaker: "You",
          text: "Hi Orion, this is Alex from Salesforce — thanks for hopping on. I saw Kenton announced the capex reprioritization yesterday, so I'll keep this quick.",
          time: "0:03"
        },
        {
          id: "orion-t2",
          wrapperClass:
            "vd-transcript-wrapper vd-transcript-wrapper_prospect",
          speaker: "Orion Chiu",
          text: "No problem — yeah, it's been a whirlwind here. Everyone's scrambling to re-run our scenarios with the new numbers.",
          time: "0:11"
        },
        {
          id: "orion-t3",
          wrapperClass: "vd-transcript-wrapper vd-transcript-wrapper_seller",
          speaker: "You",
          text: "That's exactly why I reached out. A few other energy finance teams leaned on real-time scenario modeling during similar shifts — figured the timing might be relevant.",
          time: "0:19"
        },
        {
          id: "orion-t4",
          wrapperClass:
            "vd-transcript-wrapper vd-transcript-wrapper_prospect",
          speaker: "Orion Chiu",
          text: "Definitely relevant. Right now we're stitching together spreadsheets across three teams and it's slow — my CFO wants updated numbers by Friday.",
          time: "0:29"
        },
        {
          id: "orion-t5",
          wrapperClass: "vd-transcript-wrapper vd-transcript-wrapper_seller",
          speaker: "You",
          text: "Friday's tight, but doable. Can I grab 20 minutes next week to walk through how we'd model this, so you're not starting from scratch next time?",
          time: "0:41"
        }
      ];
    }
    return this.callConversationFeed.filter(
      (item) => !item.isSuggestion && !item.isPregame
    );
  }

  // ===== V8/V9 Call-Lead Conversation Panel (mock-matched layout) =====
  // V8 and V9 never wired up the docked dialer — their call-lead
  // Conversation panel keeps its own static AI Brief / Pre-Game Speech /
  // System bubble / chat-transcript design instead of V10's live-call reveal
  // or V7's original feed-based layout.
  get isV8V9CallLead() {
    return (this.isVersion8 || this.isVersion9) && this.isCallAction;
  }

  get callSystemBubbleText() {
    if (!this.selection) return "";
    const name = this.selection.name || "the lead";
    return `Outbound call to ${name} initiated.`;
  }

  get v8v9CallFeedItems() {
    if (!this.selection) return [];
    const name = this.selection.name || "Lead";
    return [
      {
        id: "v8v9-chat-lead-1",
        wrapClass: "vd-transcript__block vd-transcript__block_prospect",
        speaker: name,
        time: "0:02",
        text: "Hello?"
      },
      {
        id: "v8v9-chat-rep-1",
        wrapClass: "vd-transcript__block vd-transcript__block_rep",
        speaker: "You",
        time: "0:04",
        text: this.callOpeningLine
      },
      {
        id: "v8v9-chat-lead-2",
        wrapClass: "vd-transcript__block vd-transcript__block_prospect",
        speaker: name,
        time: "0:12",
        text: this.callProspectReply
      }
    ];
  }

  // The lead's reply once the rep delivers the opening line — matches the
  // scripted Maria Torres demo scenario in voice-dialer-v2 (voice-dialer-v4)
  // that this V9 chat transcript is ported from.
  get callProspectReply() {
    return "Yeah actually — good timing. We're still struggling with this. Our close cycle is running around 8 days right now and my CFO just set a target to get it under 4. Honestly we're not sure if it's a tooling issue or a process issue at this point.";
  }

  /**
   * V8 shows the whole static chat-transcript mock immediately (no live
   * call concept, unchanged from the mock-matched first pass) — the System
   * bubble + chat transcript render right away. V9 pulls in the real docked
   * softphone experience ported from voice-dialer-v2: the System bubble and
   * chat transcript stay hidden until the rep actually presses Call in the
   * softphone widget, then reveal line by line as the call plays out (see
   * _startCallTranscriptReveal / softphonecallconnected listener below) —
   * matching the reference's _startMariaDemoScenario, which only appends
   * the System/transcript blocks once the call connects. The AI Brief and
   * Pre-Game Speech cards are unaffected by this — both versions show them
   * immediately, same as the reference's pre_0 block + its attached
   * pregame suggestion.
   */
  get showV8V9CallTranscript() {
    return this.isVersion8 || this.isCallLive;
  }

  get v8v9VisibleChatItems() {
    if (!this.showV8V9CallTranscript) return [];
    if (this.isVersion9) {
      return this.v8v9CallFeedItems.slice(0, this._revealedCallItemCount);
    }
    return this.v8v9CallFeedItems;
  }

  connectedCallback() {
    this.injectHeaderHideStyle();
    this._outsideClickHandler = this.handleOutsideClick.bind(this);
    document.addEventListener("click", this._outsideClickHandler, true);
    // The docked dialer widgets live outside this component's DOM tree
    // (mounted directly in the app shell), so there's no prop/event path
    // back from their own Call button — listen for the window-level events
    // they fire instead, so pressing Call *inside the dialer* is what flips
    // the Conversation panel into its live/transcript state.
    // V7/V8 use ui-dialer (dialer.js), which fires "vddialercallstart" the
    // instant Call is pressed (call goes straight to "ringing"). V10 uses the
    // ported ui-softphone/ui-inbox-panel instead, backed by callStore — its
    // dial() also fires "vddialercallstart" (see store/callStore.js) so this
    // same bridge works for both.
    this._dialerCallStartHandler = () => {
      console.log("[WorkMode] vddialercallstart fired - isVersion9:", this.isVersion9, "isVersion10Or11:", this.isVersion10);
      // V9 waits for softphonecallconnected, V10/V11/V12/V13/V14 use callStore subscription
      if (this.isVersion9 || this.isVersion10) return;
      console.log("[WorkMode] Setting isCallLive = true, starting transcript reveal");
      this.isCallLive = true;
      this._revealedCallItemCount = 1;
      this._startCallTranscriptReveal();
    };
    window.addEventListener("vddialercallstart", this._dialerCallStartHandler);
    // V9 uses the ported voice-dialer-v2 softphone widget
    // (softphoneWidget.js), which fires "softphonecallconnected" once the
    // simulated ringing delay resolves — matching the reference
    // implementation's _startMariaDemoScenario, which only starts once the
    // call is actually "connected", not merely ringing.
    this._softphoneConnectedHandler = () => {
      if (!this.isVersion9) return;
      this.isCallLive = true;
      this._revealedCallItemCount = 1;
      this._startCallTranscriptReveal();
    };
    window.addEventListener(
      "softphonecallconnected",
      this._softphoneConnectedHandler
    );

    // V10/V11/V12/V13/V14: Subscribe to callStore to detect when outbound call connects
    // (connecting: false) so we can start the transcript reveal at the right
    // moment, after the "Connecting..." animation finishes.
    this._callStoreUnsubscribe = subscribe((callState) => {
      if (!this.isVersion10) return;
      // Only start transcript when an outbound call transitions from connecting to connected
      if (
        callState.phase === 'active' &&
        callState.direction === 'outbound' &&
        callState.connecting === false &&
        !this.isCallLive
      ) {
        console.log("[WorkMode] Call connected, starting transcript reveal");
        this.isCallLive = true;
        this._revealedCallItemCount = 1;
        this._startCallTranscriptReveal();
      }
    });

    // V10 Review Prospects -> Live Priority List bridge.
    // If the priority list isn't mounted yet (e.g. user is on Review
    // Prospects mode), buffer the payload and flush it in
    // renderedCallback when the list becomes available. Without this
    // buffer, enrolls fired while Review mode is showing are silently
    // dropped because .priority-col is hidden.
    this._pendingEnrolls = this._pendingEnrolls || [];
    this._reviewEnrollHandler = (e) => {
      if (!this.isVersion10) return;
      const prospects = e?.detail?.prospects || [];
      if (!prospects.length) return;
      const cadence = e?.detail?.cadence || null;
      const startStep = e?.detail?.startStep || 1;
      const assignTarget = e?.detail?.assignTarget || "me";
      this._pendingEnrolls.push({
        prospects,
        cadence,
        startStep,
        assignTarget
      });
      Promise.resolve().then(() => this._flushPendingEnrolls());
    };
    window.addEventListener("reviewprospects:enroll", this._reviewEnrollHandler);

    this._flushPendingEnrolls = () => {
      if (!this._pendingEnrolls || !this._pendingEnrolls.length) return;
      const list = this.template.querySelector(
        "workmode-figma-priority-list-v2"
      );
      if (!list || typeof list.addLeads !== "function") return;
      const pending = this._pendingEnrolls.slice();
      this._pendingEnrolls = [];
      for (const p of pending) {
        list.addLeads(p.prospects, {
          cadence: p.cadence,
          startStep: p.startStep,
          assignTarget: p.assignTarget
        });
      }
    };

    this._reviewOpenOutreachHandler = () => {
      if (!this.isVersion10) return;
      this.v10Mode = "work";
      // Defer so the priority-list child mounts before we try to select.
      Promise.resolve().then(() => this._maybeAutoSelectFirstLead());
    };
    window.addEventListener(
      "reviewprospects:openoutreach",
      this._reviewOpenOutreachHandler
    );
    // Tell the shell which version is active on first mount too — not just
    // on later dropdown changes — so the footer Phone button starts hidden
    // if V9 is somehow the initial version (e.g. deep link / persisted state).
    this._announceVersionChange();
  }

  disconnectedCallback() {
    if (this._outsideClickHandler) {
      document.removeEventListener("click", this._outsideClickHandler, true);
    }
    if (this._dialerCallStartHandler) {
      window.removeEventListener(
        "vddialercallstart",
        this._dialerCallStartHandler
      );
    }
    if (this._softphoneConnectedHandler) {
      window.removeEventListener(
        "softphonecallconnected",
        this._softphoneConnectedHandler
      );
    }
    if (this._callStoreUnsubscribe) {
      this._callStoreUnsubscribe();
    }
    if (this._reviewEnrollHandler) {
      window.removeEventListener(
        "reviewprospects:enroll",
        this._reviewEnrollHandler
      );
    }
    if (this._reviewOpenOutreachHandler) {
      window.removeEventListener(
        "reviewprospects:openoutreach",
        this._reviewOpenOutreachHandler
      );
    }
    this._clearCallReveal();
    // Clean up auto-submit timer
    this._stopAutoSubmitCountdown();
    // Leaving Work Mode entirely (e.g. nav away) — make sure the shell's
    // footer Phone button reappears rather than staying hidden forever.
    window.dispatchEvent(
      new CustomEvent("workmodeversionchange", {
        detail: { version: null, isVersion9: false, isVersion10: false, isVersion11: false }
      })
    );
  }

  renderedCallback() {
    // V10-ONLY: auto-select the top lead on first render so the outreach
    // panel is populated immediately (no neutral middle-column empty state).
    // Runs at most once; user actions can still change or clear selection
    // after that.
    if (
      this.isVersion10 &&
      !this._v10AutoSelected &&
      !this.hasSelection &&
      (this.v10Mode === "work" || this.isVersion13Or14)
    ) {
      this._v10AutoSelected = true;
      this._maybeAutoSelectFirstLead();
    }

    // Flush any Review Prospects enrolls that arrived while the priority
    // list wasn't yet in the DOM (e.g. user enrolled from Review mode).
    if (this._pendingEnrolls && this._pendingEnrolls.length) {
      this._flushPendingEnrolls();
    }

    // Auto-scroll to Lead Brief in V8 conversation feed
    if (this.isVersion8Or9 && this.hasSelection) {
      const feedContainer = this.template.querySelector(
        ".v8-conversation-feed"
      );
      const briefBubble = this.template.querySelector(".v8-brief-bubble");

      if (feedContainer && briefBubble && !this._hasScrolled) {
        // Use setTimeout to ensure DOM is fully rendered
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
          // Scroll the feed container, not the page
          const briefPosition = briefBubble.offsetTop;
          feedContainer.scrollTop = briefPosition - 20; // 20px padding from top
          this._hasScrolled = true;
        }, 150);
      }
    }

    // Keep the live call transcript pinned to its newest line as each one is
    // gradually revealed (see _startCallTranscriptReveal), same as a real
    // call/chat feed auto-scrolling as messages arrive.
    if (
      this.isCallLive &&
      this._revealedCallItemCount !== this._lastScrolledCallItemCount
    ) {
      const transcriptContainer = this.template.querySelector(
        ".vd-conversation-card__transcript"
      );
      if (transcriptContainer) {
        this._lastScrolledCallItemCount = this._revealedCallItemCount;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
          transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
        }, 50);
      }
    }
  }

  injectHeaderHideStyle() {
    // eslint-disable-next-line @lwc/lwc/no-document-query
    if (document.getElementById(HIDE_HEADER_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = HIDE_HEADER_STYLE_ID;
    // Hide the Lightning App Page header banner and its pink app icon.
    // NOTE: prototype-grade hack — Salesforce may rename these classes.
    style.textContent = `
            app_flexipage-header,
            .flexipageHeader,
            .slds-page-header.flexipageHeader,
            div.slds-page-header.header.flexipageHeader,
            .oneAppPageHeader,
            .one-app-page-header,
            one-app-page-header {
                display: none !important;
                height: 0 !important;
                padding: 0 !important;
                margin: 0 !important;
                border: 0 !important;
                visibility: hidden !important;
            }
            /* Collapse the bottom margin flexipage adds between the header and the first region */
            .lwcAppFlexipage .regions > .region.slds-m-bottom_medium {
                margin-bottom: 0 !important;
            }
        `;
    document.head.appendChild(style);
  }

  get hasSelection() {
    return !!this.selection;
  }

  get isVersion6() {
    return Number(this.version) === 6;
  }

  get isPlistVersion() {
    return Number(this.version) === 5;
  }

  get isVersion7() {
    return Number(this.version) === 7;
  }

  get isVersion8() {
    return Number(this.version) === 8;
  }

  get isVersion9() {
    return Number(this.version) === 9;
  }

  get isVersion10() {
    const v = Number(this.version);
    return v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
  }

  get isVersion12() {
    return Number(this.version) === 12;
  }

  // V13 is a full behavioral clone of V10 (identical rendering) with an
  // independent id so future "only change V13" edits can gate on this.
  get isVersion13() {
    return Number(this.version) === 13;
  }

  get isVersion14() {
    return Number(this.version) === 14;
  }

  get isVersion14AndPanelOpen() {
    return this.isVersion14 && (this.omniRailActive === 'panel' || this.omniRailActive === 'phone');
  }

  get v14InboxActiveTab() {
    // 'panel' = Inbox button clicked -> show Inbox tab
    // 'phone' = Phone button clicked -> show Phone tab
    return this.omniRailActive === 'phone' ? 'phone' : 'inbox';
  }

  get isVersion13Or14() {
    return this.isVersion13 || this.isVersion14;
  }

  // Introduced by the Orion auto-dial commit but never actually defined —
  // downstream getters (isV10Email, isV10LinkedIn, isV10Sms, etc.) rely on
  // this to gate the native-embed composers. Without it, all V10 composer
  // variants silently fell back to the generic LWC Tone version. V12/V13/V14
  // are V10-behavior twins (only chrome / iteration surface differs), so
  // they count here too.
  get isVersion10Or11() {
    const v = Number(this.version);
    return v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
  }

  get isVersion11() {
    return Number(this.version) === 11;
  }

  get isVersion10Only() {
    return Number(this.version) === 10;
  }

  get isVersion8Or9() {
    return this.isVersion8 || this.isVersion9 || this.isVersion10;
  }

  get showBriefSourcesInSharedBubble() {
    return this.isVersion8 || this.isVersion9;
  }

  // V10: home state (no lead selected yet) — the live priority list expands
  // to fill the full width, with the welcome card sitting above it, instead
  // of showing the priority list alongside the "Today's Queue" dashboard.
  get isHomeExpanded() {
    return this.isVersion10Or11 && !this.hasSelection;
  }

  // All versions show the priority column (V1-11)
  get showPriorityColumn() {
    return true;
  }

  get isVersion7Or8() {
    const v = Number(this.version);
    return v === 7 || v === 8 || v === 9 || v === 10 || v === 11 || v === 12 || v === 13 || v === 14;
  }

  // Notes textarea + Call Result disposition/auto-submit UI for call leads.
  // V10 previously hid this panel (the docked dialer auto-pops instead, see
  // requestDial) and showed a bare "Next Lead" button in its place — but the
  // dialer only pre-fills the number, it never logs an outcome, so V10 leads
  // had no way to record a disposition. Restored for all call-lead versions
  // (V7/8/9/10) to match V9.
  get showCallOutcomeUi() {
    return this.isCallAction;
  }

  // "Live Transcription" badge in the Conversation card header. V10 ties
  // this to the docked dialer's live-call state (isCallLive) since that's
  // what actually starts a transcript there. V8/V9 have no dialer
  // integration — their mock always shows the badge alongside the static
  // chat transcript, so it's unconditional for them. V7 never had this
  // badge at all.
  get showLiveTranscriptionBadge() {
    if (this.isVersion10 || this.isVersion9) {
      return this.isCallAction && this.isCallLive;
    }
    return this.isV8V9CallLead;
  }

  // "AI Autofill On" tag in the Conversation card header. V10's Conversation
  // panel is a plain live transcript feed with no AI autofill treatment;
  // V7/V8/V9 keep the badge unchanged.
  get showAiAutofillTag() {
    return this.aiNotesActive && !this.isVersion10;
  }

  // ===== V8: Conversation Feed Data =====

  get v8LatestActivity() {
    if (!this.selection) return "";
    const leadName = this.selection.name || "Lead";
    const channel = this.currentChannel;

    // Create unique activity based on channel
    if (channel === "email") {
      return `${leadName} replied via email · 2 days ago`;
    } else if (channel === "linkedin") {
      return `${leadName} sent LinkedIn message · 3 hours ago`;
    } else if (channel === "sms") {
      return `${leadName} texted back · Yesterday`;
    } else if (channel === "call") {
      return `Maria Santos called ${leadName} · 5 days ago`;
    } else if (channel === "flow") {
      return `${leadName} requested pricing call via email · 2 days ago`;
    }
    return `Last contact · 1 week ago`;
  }

  get v9ActivityData() {
    if (!this.selection) return { linkedText: "", timestamp: "", url: "#" };
    const leadName = this.selection.name || "Lead";
    const leadUrl = this.selection.recordUrl || "#";

    // Prefer the actual last completed outbound touch on this lead —
    // that's the "previous activity" the SDR needs to see before they
    // re-engage. The conversation feed is source of truth for who did
    // what and when.
    const conversation = this.selection.conversation || [];
    const outboundTouches = conversation.filter(
      (c) => c && c.direction === "outbound"
    );
    const last = outboundTouches[outboundTouches.length - 1];
    if (last) {
      const rep = last.from || "A teammate";
      const when = last.timestamp ? `· ${last.timestamp}` : "";
      return {
        linkedText: `${rep} reached out to ${leadName}`,
        timestamp: when,
        url: leadUrl
      };
    }

    // No outbound history exists yet. Fall back to the curated map so
    // demo leads without a conversation array still read as realistic,
    // otherwise show the empty state.
    const entry = V9_ACTIVITY_BY_LEAD[leadName];
    if (entry) return { ...entry, url: leadUrl };
    return {
      linkedText: "No outreach yet. Be the first to engage.",
      timestamp: "",
      url: "#"
    };
  }

  get v9ActivityIsEmail() {
    return this.isVersion8Or9 && this.currentChannel === "email";
  }

  get v9ActivityIsLinkedIn() {
    return this.isVersion8Or9 && this.currentChannel === "linkedin";
  }

  get v9ActivityIsSms() {
    return this.isVersion8Or9 && this.currentChannel === "sms";
  }

  get v9ActivityIsCall() {
    return this.isVersion8Or9 && this.currentChannel === "call";
  }

  // V10/V12 only — read by the Latest Activity card inside the
  // showLatestActivityInRightPanel template (isVersion10 gate, which
  // is true for V10 and V12). Not consumed anywhere else.
  get v10ActivityIconName() {
    const ch = this.currentChannel;
    if (ch === "email") return "utility:email";
    if (ch === "event") return "utility:event";
    return "utility:task";
  }

  // ===== V13 ONLY: expanded Latest Activity card =====
  @track v13ActivityExpanded = false;

  get v13ActivityChannelLabel() {
    const ch = this.currentChannel;
    if (ch === "email") return "Email";
    if (ch === "linkedin") return "LinkedIn";
    if (ch === "sms") return "SMS";
    if (ch === "call") return "Call";
    if (ch === "event") return "Event";
    return "Activity";
  }

  // Human-readable relative time, extracted from v9ActivityData.timestamp
  // (which currently comes prefixed with "· "). V13 renders the dot
  // separately for cleaner alignment.
  get v13ActivityRelativeTime() {
    const raw = this.v9ActivityData?.timestamp || "";
    return raw.replace(/^·\s*/, "").trim();
  }

  // AI-style short summary of the most recent activity — 1–2 sentences,
  // written for at-a-glance context. Falls back to a generic line if the
  // lead has no bespoke summary. Only read by V13.
  get v13ActivitySummary() {
    const leadName = this.selection?.name || "the lead";
    const ch = this.currentChannel;
    if (ch === "email") {
      return `Followed up on the last conversation and asked about integration timelines. ${leadName} hasn't replied yet.`;
    }
    if (ch === "linkedin") {
      return `Sent a connection request with a note referencing ${leadName}'s recent post. Awaiting acceptance.`;
    }
    if (ch === "sms") {
      return `Confirmed availability for a 15-minute intro call this week. Waiting on ${leadName} to pick a slot.`;
    }
    if (ch === "call") {
      return `Left a voicemail introducing the team and offering to send over a short overview by email.`;
    }
    if (ch === "event") {
      return `Scheduled a working session on the calendar. Agenda covers current stack and gaps.`;
    }
    return `Most recent outreach is logged. Open the record to view full details.`;
  }

  // Full body of the activity, split into paragraphs the template can
  // render with a key. Also V13 only.
  get v13ActivityBodyParagraphs() {
    const leadName = this.selection?.name || "there";
    const first = leadName.split(" ")[0];
    const ch = this.currentChannel;
    let text = "";
    if (ch === "email") {
      text = `Hi ${first},\n\nJust following up on our conversation last week about the Q3 pricing conversation. I wanted to check in on your integration timelines — a few teams in similar setups have been consolidating in Q4 and it might be worth a quick sync.\n\nHappy to walk through the deck or share a short overview if that's easier. Let me know what works.\n\nBest,\nSydney`;
    } else if (ch === "linkedin") {
      text = `Hey ${first} — saw your post on treasury tech last week and wanted to connect. We work with Controllers at similar-sized companies on this exact problem. Happy to share what's been working if you'd like to chat.`;
    } else if (ch === "sms") {
      text = `Hi ${first}, this is Sydney from Hunter. Confirming you're still good for a 15-min intro this week? Tue 2pm or Thu 10am both work on my side — happy to send an invite.`;
    } else if (ch === "call") {
      text = `Voicemail transcript:\n"Hi ${first}, this is Sydney from Hunter calling about your team's outbound tooling. I know inbox congestion is real so I'll keep it short — I'd love to send you a two-minute overview of how similar Controllers are consolidating. My number is on the signature. Talk soon."`;
    } else if (ch === "event") {
      text = `Working session scheduled for Thursday, 3:00–3:45pm PT.\n\nAgenda:\n• Current outbound stack (5 min)\n• Consolidation goals for Q4 (10 min)\n• Live walkthrough (15 min)\n• Open questions (10 min)`;
    } else {
      text = `Full activity body isn't available inline. Open the record to view details.`;
    }
    return text
      .split(/\n{2,}/)
      .map((t, i) => ({ id: `body-${i}`, text: t }));
  }

  get v13ActivityToggleLabel() {
    return this.v13ActivityExpanded ? "See less" : "See more";
  }

  handleV13ActivityToggle() {
    this.v13ActivityExpanded = !this.v13ActivityExpanded;
  }

  // ===== V10 / V12 / V13: Cadence overflow-menu modals =====
  // The priority list dispatches `overflowaction` with { id, action } for
  // Mark Complete / Skip Step / Change Target Assignee / Adjust Step
  // Timing / Remove from Cadence. Each action opens a real
  // LightningModal-based SLDS modal (ui/cadence*Modal). Confirm results
  // in either dismissal (complete/skip/remove) or a no-op close
  // (reassign/adjust — placeholder until the flow is wired).
  async handleCadenceOverflowAction(event) {
    const { id, action } = event.detail || {};
    if (!id || !action) return;
    const priorityList = this.template.querySelector(
      "workmode-figma-priority-list-v2"
    );
    let leadName = "";
    if (priorityList && typeof priorityList.getLeadById === "function") {
      const lead = priorityList.getLeadById(id);
      leadName = lead?.name || "";
    }

    const modalFor = {
      complete: CadenceMarkCompleteModal,
      skip: CadenceSkipStepModal,
      reassign: CadenceReassignModal,
      adjust: CadenceAdjustTimingModal,
      remove: CadenceRemoveModal
    };
    const ModalCtor = modalFor[action];
    if (!ModalCtor) return;

    const result = await ModalCtor.open({
      size: "small",
      leadName
    });

    if (!result) return; // Cancel / dismiss.
    if (
      result.action === "complete" ||
      result.action === "skip" ||
      result.action === "remove"
    ) {
      this._completeAndDismissLead(id);
    }
    // reassign / adjust: acknowledge (placeholder — real wiring TBD).
  }

  // Removes the lead from the live priority list via the child's @api,
  // then advances the selection to the next lead so the outreach panel
  // stays on a lead (no snap-back to the home dashboard).
  _completeAndDismissLead(leadId) {
    const priorityList = this.template.querySelector(
      "workmode-figma-priority-list-v2"
    );
    let nextPayload = null;
    if (priorityList && typeof priorityList.nextAfter === "function") {
      nextPayload = priorityList.nextAfter(leadId);
    }
    if (priorityList && typeof priorityList.markCompleted === "function") {
      priorityList.markCompleted(leadId);
    }
    if (nextPayload) {
      this._selection = nextPayload;
      if (priorityList && typeof priorityList.advanceTo === "function") {
        priorityList.advanceTo(nextPayload);
      }
    } else if (this._selection?.id === leadId) {
      this._selection = null;
    }
  }

  get v8WhyPoints() {
    if (!this.selection) return [];
    const channel = this.currentChannel;
    const leadName = this.selection.name || "Lead";

    // FLOW SCENARIO: Task/Event follow-up - pricing discussion scheduled
    if (channel === "flow") {
      return [
        {
          id: "why1",
          text: `${leadName} asked for a pricing call in the last conversation.`
        },
        {
          id: "why2",
          text: "They are comparing three vendors this week."
        },
        {
          id: "why3",
          text: "Budget for Q4 is already approved."
        },
        {
          id: "why4",
          text: "They need to decide by the end of the month."
        }
      ];
    }

    // EMAIL SCENARIO: Warm inbound, budget approved
    if (channel === "email") {
      return [
        {
          id: "why1",
          text: "Budget is set for Q4, so they can move now."
        },
        {
          id: "why2",
          text: `${leadName} called three weeks ago about automating financial close.`
        },
        {
          id: "why3",
          text: "Why this matters: leadership set a goal to cut close time by half this quarter."
        },
        {
          id: "why4",
          text: "They are a finance director at a 200 to 500 person company."
        }
      ];
    }

    // LINKEDIN SCENARIO: Competitor research, recent job change
    if (channel === "linkedin") {
      return [
        {
          id: "why1",
          text: `${leadName} recently changed roles.`
        },
        {
          id: "why2",
          text: "They are comparing multiple solutions."
        },
        {
          id: "why3",
          text: "Their team still uses spreadsheets for the close process."
        },
        {
          id: "why4",
          text: "They replied within hours."
        }
      ];
    }

    // SMS SCENARIO: Scheduling follow-up, timing conflict
    if (channel === "sms") {
      return [
        {
          id: "why1",
          text: "They had a positive discovery call last week."
        },
        {
          id: "why2",
          text: "Why this matters: month-end close is happening now, so the pain is immediate."
        },
        {
          id: "why3",
          text: "They suggested next Tuesday for follow-up."
        },
        {
          id: "why4",
          text: "They respond faster to text messages than email."
        }
      ];
    }

    // CALL SCENARIO: Default
    return [
      {
        id: "why1",
        text: "Budget is set for Q4, so they can move now."
      },
      {
        id: "why2",
        text: `${leadName} called three weeks ago about automating financial close.`
      },
      {
        id: "why3",
        text: "Why this matters: leadership set a goal to cut close time by half this quarter."
      },
      {
        id: "why4",
        text: "They are a finance director at a 200 to 500 person company."
      }
    ];
  }

  get v8HasHistory() {
    // For now, show mock history. Replace with actual data check
    return this.selection && this.isVersion8Or9;
  }

  get v8ShowHistoricalMessages() {
    return this.v8HasHistory && !this.isVersion9 && !this.isVersion10;
  }

  // V8/V9 show the card title/header above the conversation feed. V10 removed
  // the shared card entirely (see v8FeedLayoutClass) — Before You Reach Out
  // and the composer are now their own separate cards, each with its own
  // heading, so there's no single container left for this label to sit atop.
  get showLeadHistoryHeader() {
    return this.isVersion8Or9 && !this.isVersion10;
  }

  get leadHistoryHeaderText() {
    return "Lead History";
  }

  // V10: the outer "Lead History" card wrapper (border/background/shadow)
  // is removed — Before You Reach Out and the composer each get their own
  // card instead (see v8BriefBubbleClass / v8ComposerFixedClass). Keep the
  // flex/scroll mechanics of v8-feed-layout, just strip its card chrome.
  get v8FeedLayoutClass() {
    return this.isVersion10
      ? "v8-feed-layout v10-feed-layout-bare"
      : "v8-feed-layout";
  }

  get v8ConversationFeedClass() {
    return this.isVersion10
      ? "v8-conversation-feed v10-conversation-feed-bare"
      : "v8-conversation-feed";
  }

  // V10: Before You Reach Out becomes its own full-width card (same width as
  // the composer) instead of a bubble floating inside the shared container.
  get v8BriefBubbleClass() {
    return this.isVersion10
      ? "v8-message-bubble v8-brief-bubble v10-brief-standalone-card"
      : "v8-message-bubble v8-brief-bubble";
  }

  // V10: the composer gets its own card border/shadow now that the shared
  // outer container is gone.
  get v8ComposerFixedClass() {
    return this.isVersion10
      ? "v8-composer-fixed v10-composer-standalone-card"
      : "v8-composer-fixed";
  }

  // V10 moves the Latest Activity bubble out of the center-panel feed and
  // into the right panel, directly below the Contact card — V8/V9 keep it
  // in the feed where it's always been.
  get showLatestActivityInFeed() {
    return this.isVersion8Or9 && !this.isVersion10;
  }

  get showLatestActivityInRightPanel() {
    return this.isVersion10 && this.hasSelection;
  }

  get v8HistoricalMessages() {
    if (!this.selection || !this.isVersion8Or9) return [];

    const lead = this.selection;
    const leadInitials = this._getInitials(lead.name || "Lead");
    const channel = this.currentChannel;

    // EMAIL SCENARIO: Warm inbound lead, budget approved, needs demo
    if (channel === "email") {
      return [
        {
          id: "msg1",
          sender: lead.name || "Lead",
          initials: leadInitials,
          avatarClass: "v8-bubble-avatar v8-avatar-lead",
          bubbleClass: "v8-message-bubble",
          isPhone: true,
          isGmail: false,
          isLinkedIn: false,
          timestamp: "5 days ago · 3:45 PM",
          subject: null,
          body: "Hi, I'm interested in learning more about your financial close automation platform. We're currently taking 8 days to close and our CFO wants to cut that in half this quarter."
        },
        {
          id: "msg2",
          sender: "You",
          initials: "ME",
          avatarClass: "v8-bubble-avatar v8-avatar-rep",
          bubbleClass: "v8-message-bubble v8-bubble-rep-msg",
          isPhone: false,
          isGmail: true,
          isLinkedIn: false,
          timestamp: "4 days ago · 10:22 AM",
          subject: "Re: Financial Close Automation",
          body: "Thanks for reaching out! I'd love to show you how we've helped similar companies reduce their close time. Would you be available for a quick call this week?"
        },
        {
          id: "msg3",
          sender: lead.name || "Lead",
          initials: leadInitials,
          avatarClass: "v8-bubble-avatar v8-avatar-lead",
          bubbleClass: "v8-message-bubble",
          isPhone: false,
          isGmail: true,
          isLinkedIn: false,
          timestamp: "2 days ago · 2:15 PM",
          subject: "Re: Financial Close Automation",
          body: "Yes, that sounds great. I need to loop in our CFO Robert Lin before we move forward, but I'd like to understand your approach first."
        }
      ];
    }

    // LINKEDIN SCENARIO: Competitor research, evaluating alternatives
    if (channel === "linkedin") {
      return [
        {
          id: "msg1",
          sender: "You",
          initials: "ME",
          avatarClass: "v8-bubble-avatar v8-avatar-rep",
          bubbleClass: "v8-message-bubble v8-bubble-rep-msg",
          isPhone: false,
          isGmail: false,
          isLinkedIn: true,
          timestamp: "1 week ago · 9:30 AM",
          subject: null,
          body: `Hi ${lead.name || "there"}, I saw you recently joined as ${lead.title || "Director"} at ${lead.company || "the company"}. We help finance teams cut close time in half. Would love to share how we've helped similar companies.`
        },
        {
          id: "msg2",
          sender: lead.name || "Lead",
          initials: leadInitials,
          avatarClass: "v8-bubble-avatar v8-avatar-lead",
          bubbleClass: "v8-message-bubble",
          isPhone: false,
          isGmail: false,
          isLinkedIn: true,
          timestamp: "3 hours ago · 11:15 AM",
          subject: null,
          body: "Thanks for reaching out. We're actually evaluating a few solutions right now. Our team has been using spreadsheets and it's becoming unmanageable. What makes your approach different?"
        }
      ];
    }

    // SMS SCENARIO: Quick follow-up, scheduling conflict
    if (channel === "sms") {
      return [
        {
          id: "msg1",
          sender: "You",
          initials: "ME",
          avatarClass: "v8-bubble-avatar v8-avatar-rep",
          bubbleClass: "v8-message-bubble v8-bubble-rep-msg",
          isPhone: false,
          isGmail: false,
          isLinkedIn: false,
          timestamp: "3 days ago · 2:00 PM",
          subject: null,
          body: `Hi ${lead.name || "there"}, following up on our call last week. Are you still interested in seeing how we can reduce your close time? Let me know if you have 15 min this week.`
        },
        {
          id: "msg2",
          sender: lead.name || "Lead",
          initials: leadInitials,
          avatarClass: "v8-bubble-avatar v8-avatar-lead",
          bubbleClass: "v8-message-bubble",
          isPhone: false,
          isGmail: false,
          isLinkedIn: false,
          timestamp: "Yesterday · 4:30 PM",
          subject: null,
          body: "Hey! Sorry for the delay. This week is crazy with month-end close. Can we do next Tuesday afternoon?"
        }
      ];
    }

    // FLOW SCENARIO: Pricing discussion scheduled after discovery call
    if (channel === "flow") {
      return [
        {
          id: "msg1",
          sender: "You",
          initials: "ME",
          avatarClass: "v8-bubble-avatar v8-avatar-rep",
          bubbleClass: "v8-message-bubble v8-bubble-rep-msg",
          isPhone: false,
          isGmail: true,
          isLinkedIn: false,
          timestamp: "1 week ago · 10:15 AM",
          subject: "Following up from our call",
          body: `Hi ${lead.name ? lead.name.split(" ")[0] : "there"}, great talking through your close process yesterday. Based on what you shared, I think we can help you hit that 4-day close target. Would you like to see a custom pricing breakdown for your team size?`
        },
        {
          id: "msg2",
          sender: lead.name || "Lead",
          initials: leadInitials,
          avatarClass: "v8-bubble-avatar v8-avatar-lead",
          bubbleClass: "v8-message-bubble",
          isPhone: false,
          isGmail: true,
          isLinkedIn: false,
          timestamp: "6 days ago · 2:30 PM",
          subject: "Re: Following up from our call",
          body: "Yes, definitely. We're evaluating a few vendors this week and need to decide by month-end. Can you walk me through pricing on a call? I have budget approved already."
        },
        {
          id: "msg3",
          sender: "You",
          initials: "ME",
          avatarClass: "v8-bubble-avatar v8-avatar-rep",
          bubbleClass: "v8-message-bubble v8-bubble-rep-msg",
          isPhone: false,
          isGmail: true,
          isLinkedIn: false,
          timestamp: "2 days ago · 9:45 AM",
          subject: "Re: Following up from our call",
          body: "Perfect! I'll put together a custom quote and we can review it together. Let me get a call on the calendar for this week."
        }
      ];
    }

    // CALL SCENARIO: Default for phone leads
    return [
      {
        id: "msg1",
        sender: lead.name || "Lead",
        initials: leadInitials,
        avatarClass: "v8-bubble-avatar v8-avatar-lead",
        bubbleClass: "v8-message-bubble",
        isPhone: true,
        isGmail: false,
        isLinkedIn: false,
        timestamp: "5 days ago · 3:45 PM",
        subject: null,
        body: "Hi, I'm interested in learning more about your financial close automation platform. We're currently taking 8 days to close and our CFO wants to cut that in half this quarter."
      }
    ];
  }

  _getInitials(name) {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  // ===== V7: VoiceDialer UI State =====
  v7CurrentTab = "engagement"; // engagement, battlecards
  v7ActiveBattlecardId = null;
  contactMenuOpen = false;

  // V7/V8 Center Panel: Outbound composer (not call transcript)
  get isOutboundView() {
    // Show outbound composer when Version 7/8 + lead selected
    return this.isVersion7Or8 && this.hasSelection;
  }

  get outboundHasMessages() {
    // Show conversation history card if there are previous messages
    return this.isVersion7Or8 && this.hasSelection;
  }

  get outboundLead() {
    if (!this.selection) return {};
    return {
      name: this.selection.name || "",
      title: this.selection.title || "",
      company: this.selection.company || ""
    };
  }

  get outboundLeadFirstName() {
    return this.selection?.name?.split(" ")[0] || "";
  }

  get outboundLinkedInBodyLength() {
    return (this.outboundBody || "").length;
  }

  get showComposerHeader() {
    return !this.isV10LinkedIn;
  }

  get v10ComposerCardClass() {
    return this.isV10LinkedIn
      ? "v8-composer-card v10-composer-card_linkedin"
      : "v8-composer-card";
  }

  get outboundLastMessageSummary() {
    // Return collapsed summary of last engagement
    return {
      channelIcon: "utility:call",
      channelLabel: "Call",
      timestamp: "5 days ago",
      outcome: "Connected",
      snippet: "Ava open to evaluating alternatives; budget set for Q4"
    };
  }

  // V7/V8 Right Panel: Contact + Context
  get showRightCol() {
    // V13/V14: Hide right panel when priority list is empty
    if (this.isPriorityListEmpty) return false;
    // Show right panel when Version 7/8 + lead selected
    return this.isVersion7Or8 && this.hasSelection;
  }

  get viewedContact() {
    if (!this.selection) return null;
    const email = this.viewedContactEmail;
    const phone = this.viewedContactPhone;
    return {
      name: this.selection.name || "",
      title: this.selection.title || "",
      company: this.selection.company || "",
      initials: this.viewedContactInitials,
      avatarStyle: this.viewedContactAvatarStyle,
      stepLabel: this.viewedContactStepLabel,
      stepLabelClass: this.viewedContactStepLabelClass,
      cadenceStep: this.viewedContactCadenceStep || 3,
      cadenceTotal: this.viewedContactCadenceTotal || 4,
      location: this.viewedContactLocation,
      localTime: this.viewedContactLocalTime,
      phone: phone,
      email: email,
      emailHref: `mailto:${email}`,
      phoneHref: `tel:${phone}`,
      mobile: phone, // Reuse phone for mobile
      address: "456 Broadway, New York, NY 10013",
      description: "Primary executive sponsor for the Acme partnership.",
      recordUrl: this.selection.recordUrl || "#"
    };
  }

  get viewedContactSignals() {
    if (!this.selection?.score) return null;
    const score = this.selection.score;

    return {
      score: score,
      signalBadge: score >= 90 ? "High" : score >= 70 ? "Med" : "Low",
      heatClass: `vd-ctx-heat-badge ${score >= 90 ? "vd-ctx-heat-badge_hot" : score >= 70 ? "vd-ctx-heat-badge_warm" : "vd-ctx-heat-badge_neutral"}`,
      signals: [
        {
          id: "s1",
          pointsLabel: "+35",
          pillClass: "vd-signal-pill vd-signal-pill_hot",
          label: "Inbound Call",
          detail: "Called about financial close automation",
          ageLabel: "1w ago"
        },
        {
          id: "s2",
          pointsLabel: "+25",
          pillClass: "vd-signal-pill vd-signal-pill_warm",
          label: "CFO Mandate",
          detail: "Cut close cycle from 8 days to 4",
          ageLabel: "2w ago"
        }
      ]
    };
  }

  get viewedCadence() {
    return {
      name: this.selection?.cadence?.name || "Competitor-Aware Sequence"
    };
  }

  // Sequence Views
  sequencesExpanded = false;
  briefSourcesExpanded = false;

  get sequenceToggleIcon() {
    return this.sequencesExpanded
      ? "utility:chevrondown"
      : "utility:chevronright";
  }

  get briefSourcesToggleIcon() {
    return this.briefSourcesExpanded
      ? "utility:chevrondown"
      : "utility:chevronright";
  }

  get v8BriefSources() {
    if (!this.selection) return [];

    const SOURCE_MAP = {
      "Ava Bennett": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ],
      "Peter Parker": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        },
        {
          id: "s3",
          label: "G",
          title: "G2",
          style: "background: #ff492c; color: #ffffff;"
        }
      ],
      "Orion Chiu": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        },
        {
          id: "s3",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        }
      ],
      "Susan Chang": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        }
      ],
      "Jacob Webster": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ],
      "Marcus Reid": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "G",
          title: "G2",
          style: "background: #ff492c; color: #ffffff;"
        },
        {
          id: "s3",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ],
      "Nina Alvarez": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        }
      ],
      "Elena Torres": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        },
        {
          id: "s3",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        }
      ],
      "David Chen": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        },
        {
          id: "s3",
          label: "G",
          title: "G2",
          style: "background: #ff492c; color: #ffffff;"
        }
      ],
      "Nolan Ward": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ],
      "Priya Sundar": [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "L",
          title: "LinkedIn",
          style: "background: #0a66c2; color: #ffffff;"
        },
        {
          id: "s3",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ]
    };

    return (
      SOURCE_MAP[this.selection.name] || [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        }
      ]
    );
  }

  get v8BriefSourceCount() {
    return this.v8BriefSources.length;
  }

  get hasActiveSequences() {
    return true; // TODO: Check if contact has active sequences
  }

  get activeSequenceCount() {
    return this.allSequences.length;
  }

  buildSequence(name, currentStep, totalSteps, actionChannel, windowed = false) {
    const CHANNEL_ICON = {
      Email: "utility:email",
      Call: "utility:call",
      LinkedIn: "utility:socialshare",
      SMS: "utility:sms",
      Flow: "utility:flow",
      WhatsApp: "utility:chat"
    };
    const ICON_ACTION = {
      "utility:email": "Send Email",
      "utility:call": "Make a Call",
      "utility:socialshare": "Send LinkedIn Message",
      "utility:sms": "Send SMS",
      "utility:flow": "Complete Flow",
      "utility:chat": "Send WhatsApp"
    };
    const STEP_PATTERN = [
      "utility:email",
      "utility:call",
      "utility:email",
      "utility:linkedin",
      "utility:email"
    ];

    const currentIcon = CHANNEL_ICON[actionChannel] || "utility:email";

    const WINDOW_BEFORE = 1;
    const WINDOW_AFTER = 2;

    // V13/V14: Cap display at 10 steps max, show overflow for remainder
    const isV13V14 = Number(this.version) === 13 || Number(this.version) === 14;
    const MAX_DISPLAY = 10;
    const capDisplay = isV13V14 && totalSteps > MAX_DISPLAY;

    const needsWindow =
      windowed && totalSteps > WINDOW_BEFORE + WINDOW_AFTER + 1 && !isV13V14;

    const windowStart = needsWindow
      ? Math.max(1, currentStep - WINDOW_BEFORE)
      : 1;
    const windowEnd = capDisplay
      ? Math.min(totalSteps, MAX_DISPLAY)
      : needsWindow
        ? Math.min(totalSteps, currentStep + WINDOW_AFTER)
        : totalSteps;

    const steps = [];
    for (let i = windowStart; i <= windowEnd; i++) {
      const isCurrent = i === currentStep;
      const isComplete = i < currentStep;
      const icon = isCurrent
        ? currentIcon
        : STEP_PATTERN[(i - 1) % STEP_PATTERN.length];
      steps.push({
        id: `${name}-step${i}`,
        stepNum: i,
        icon,
        isCurrent,
        isComplete,
        stepClass: isComplete
          ? "vd-ctx-seq-step vd-ctx-seq-step_complete"
          : isCurrent
            ? "vd-ctx-seq-step vd-ctx-seq-step_current"
            : "vd-ctx-seq-step"
      });
    }

    const remaining = totalSteps - windowEnd;
    if ((needsWindow || capDisplay) && remaining > 0) {
      steps.push({
        id: `${name}-overflow`,
        stepNum: "overflow",
        isOverflow: true,
        overflowLabel: `+${remaining}`
      });
    }

    const currentAction = ICON_ACTION[currentIcon] || actionChannel;
    return {
      id: name,
      name,
      cadenceUrl: "#",
      steps,
      tooltipText: `Step ${currentStep}: ${currentAction}`
    };
  }

  get allSequences() {
    if (!this.selection?.cadence) return [];

    const SECONDARY = {
      "Ava Bennett": {
        name: "Enterprise Outreach",
        step: 10,
        totalSteps: 14,
        actionChannel: "Call"
      },
      "Marcus Reid": {
        name: "Re-engagement Touchpoint",
        step: 1,
        totalSteps: 3,
        actionChannel: "Email"
      },
      "David Chen": {
        name: "Executive Sponsor Play",
        step: 2,
        totalSteps: 4,
        actionChannel: "LinkedIn"
      }
    };

    const windowed = this.isVersion10;
    const primary = this.buildSequence(
      this.selection.cadence.name,
      this.selection.cadence.step,
      this.selection.cadence.totalSteps,
      this.selection.actionChannel || "Email",
      windowed
    );

    const secondaryData = SECONDARY[this.selection.name];
    const sequences = [primary];
    if (secondaryData) {
      sequences.push(
        this.buildSequence(
          secondaryData.name,
          secondaryData.step,
          secondaryData.totalSteps,
          secondaryData.actionChannel,
          windowed
        )
      );
    }

    const showCurrentBadge = this.isVersion10 && sequences.length > 1;
    return sequences.map((seq, idx) => ({
      ...seq,
      isCurrentCadence: showCurrentBadge && idx === 0
    }));
  }

  handleBriefSourcesToggle() {
    this.briefSourcesExpanded = !this.briefSourcesExpanded;
  }

  handleSequenceToggle() {
    this.sequencesExpanded = !this.sequencesExpanded;
  }

  // V7 Propensity to Act Card
  get hasPropensityCard() {
    return false;
  }

  propensityExpanded = false;

  get propensityToggleIcon() {
    return this.propensityExpanded
      ? "utility:chevrondown"
      : "utility:chevronright";
  }

  get propensityData() {
    if (!this.hasPropensityCard) return null;
    return {
      score: 95,
      total: 100,
      signals: [
        {
          id: "p1",
          points: "+35",
          label: "Reply on LinkedIn",
          detail: "Replied to outreach",
          time: "2 weeks ago",
          pillClass: "vd-propensity-pill_hot"
        },
        {
          id: "p2",
          points: "+25",
          label: "Competitor signal",
          detail: "Mentioned competitor on Q3 call",
          time: "3 weeks ago",
          pillClass: "vd-propensity-pill_warm"
        },
        {
          id: "p3",
          points: "+20",
          label: "Call connected",
          detail: "18 min call, budget confirmed",
          time: "5 days ago",
          pillClass: "vd-propensity-pill_warm"
        }
      ],
      hasMore: true,
      moreCount: 1,
      disclaimer:
        "Signals decay over time. Score refreshes as new activity lands."
    };
  }

  handleTogglePropensity() {
    this.propensityExpanded = !this.propensityExpanded;
  }

  // V7/V8 Relationship Map (replaces Battle Cards)
  get hasRelationshipMap() {
    return Number(this.version) === 7 && this.hasSelection;
  }

  // V10: Eng requested the Relationship Map card be removed entirely.
  get showRelationshipMapCard() {
    return !this.isVersion10 && this.hasSelection;
  }

  get v9RelMapData() {
    if (!this.isVersion8Or9 || !this.selection) return null;
    const graph = V9_GRAPHS[this.selection.name];
    if (!graph) return null;
    return {
      centerContact: graph.center,
      stakeholders: graph.stakeholders.map((s) => ({
        ...s,
        displayTitle: s.badge ? `${s.title} · ${s.badge}` : s.title,
        avatarClass: s.known
          ? "vd-rel-map__avatar vd-rel-map__avatar_known"
          : "vd-rel-map__avatar vd-rel-map__avatar_outline"
      })),
      footer: graph.footer
    };
  }

  get hasV9RelMap() {
    return !!this.v9RelMapData;
  }

  get relationshipMapData() {
    if (!this.hasRelationshipMap) return null;
    return {
      centerContact: {
        initials: "AB",
        name: "Ava Bennett",
        title: "Financial Director"
      },
      stakeholders: [
        {
          id: "rl",
          initials: "RL",
          name: "Robert Lin",
          title: "CFO · Economic Buyer (inferred)"
        },
        {
          id: "ps",
          initials: "PS",
          name: "Priya Shah",
          title: "Head of Dev Ops · Blocker risk"
        },
        {
          id: "me",
          initials: "ME",
          name: "Mark Ellis",
          title: "VP Finance Ops"
        },
        {
          id: "jp",
          initials: "JP",
          name: "Jenna Park",
          title: "Treasury Analyst · Champion (likely)"
        },
        {
          id: "sc",
          initials: "SC",
          name: "Sam Cortez",
          title: "Controller"
        }
      ],
      footer: "Based on 4 similar closed-won deals in FinServ"
    };
  }

  get viewedCadenceSteps() {
    const currentStep = this.viewedContactCadenceStep || 3;
    return [
      {
        num: 1,
        icon: "utility:email",
        label: "Intro Email",
        isCurrent: currentStep === 1,
        stepClass:
          currentStep >= 1
            ? "vd-cadence-step vd-cadence-step_completed"
            : "vd-cadence-step",
        iconStyle:
          currentStep >= 1 ? "background: #0176d3;" : "background: #c9c9c9;"
      },
      {
        num: 2,
        icon: "utility:call",
        label: "Follow-up Call",
        isCurrent: currentStep === 2,
        stepClass:
          currentStep >= 2
            ? "vd-cadence-step vd-cadence-step_completed"
            : "vd-cadence-step",
        iconStyle:
          currentStep >= 2 ? "background: #0176d3;" : "background: #c9c9c9;"
      },
      {
        num: 3,
        icon: "utility:call",
        label: "Warm Call",
        isCurrent: currentStep === 3,
        stepClass:
          currentStep >= 3
            ? "vd-cadence-step vd-cadence-step_completed vd-cadence-step_current"
            : "vd-cadence-step",
        iconStyle:
          currentStep >= 3 ? "background: #0176d3;" : "background: #c9c9c9;"
      },
      {
        num: 4,
        icon: "utility:email",
        label: "Closing Email",
        isCurrent: currentStep === 4,
        stepClass:
          currentStep >= 4
            ? "vd-cadence-step vd-cadence-step_completed"
            : "vd-cadence-step",
        iconStyle:
          currentStep >= 4 ? "background: #0176d3;" : "background: #c9c9c9;"
      }
    ];
  }

  // V7 Right Panel: Context Tabs
  get ctxTabBriefClass() {
    return this.v7CurrentTab === "brief"
      ? "vd-rp-tab vd-rp-tab_active"
      : "vd-rp-tab";
  }

  get ctxTabEngageClass() {
    return this.v7CurrentTab === "engagement"
      ? "vd-rp-tab vd-rp-tab_active"
      : "vd-rp-tab";
  }

  get ctxTabBcClass() {
    return this.v7CurrentTab === "battlecards"
      ? "vd-rp-tab vd-rp-tab_active"
      : "vd-rp-tab";
  }

  get isCtxTabBrief() {
    return this.v7CurrentTab === "brief";
  }

  get isCtxTabEngagement() {
    return this.v7CurrentTab === "engagement";
  }

  get isCtxTabBattlecards() {
    return this.v7CurrentTab === "battlecards";
  }

  handleCtxTabSelect(event) {
    const tab = event.currentTarget.dataset.tab;
    this.v7CurrentTab = tab;
    this.v7ActiveBattlecardId = null; // Reset battlecard detail view when switching tabs
  }

  handleContactMenuToggle() {
    this.contactMenuOpen = !this.contactMenuOpen;
  }

  handleFollowContact() {
    console.log("Follow contact");
    this.contactMenuOpen = false;
  }

  handleEditContact() {
    console.log("Edit contact");
    this.contactMenuOpen = false;
  }

  // V7/V8 Signal Brief Tab
  get hasViewedLeadBrief() {
    return this.isVersion7Or8 && this.hasSelection;
  }

  get viewedLeadBrief() {
    if (!this.hasViewedLeadBrief) return null;

    return {
      hasThemes: true,
      themes: ["Warm Callback", "CFO Mandate", "ICP fit"],
      hasPoints: true,
      whyNowPoints: [
        "Called in 3 weeks ago about financial close automation – warm callback",
        "CFO mandated 50% reduction in close time this quarter – urgency is real",
        "Finance Director at 200–500 headcount mid-market company – strong ICP fit"
      ],
      hasSources: true,
      sources: [
        {
          id: "s1",
          label: "S",
          title: "Salesforce",
          style: "background: #0070d2; color: #ffffff;"
        },
        {
          id: "s2",
          label: "Z",
          title: "ZoomInfo",
          style: "background: #ea4335; color: #ffffff;"
        }
      ]
    };
  }

  // V7/V8 Engagement History Tab
  get hasViewedLeadEngagements() {
    return this.isVersion7Or8 && this.hasSelection;
  }

  get viewedLeadEngagements() {
    if (!this.hasViewedLeadEngagements) return [];

    return [
      {
        id: "eng1",
        channel: "call",
        channelIcon: "utility:call",
        channelLabel: "Call",
        duration: "18 min",
        timestamp: "5 days ago",
        outcome: "Connected",
        hasSummary: true,
        from: "Maria Santos → Ava Bennett",
        isCall: true,
        summary: [
          "Open to evaluating alternatives — budget set for Q4, CFO Robert Lin needs to be looped in before short-list"
        ]
      },
      {
        id: "eng2",
        channel: "email",
        channelIcon: "utility:email",
        channelLabel: "Email",
        timestamp: "2 weeks ago",
        outcome: null,
        hasSummary: false,
        from: "Ava Bennett → You",
        subject: "Re: Thought on your Q3 earnings call",
        body: "Thanks for the note — timely. I'll take a look.",
        isCall: false
      },
      {
        id: "eng3",
        channel: "email",
        channelIcon: "utility:email",
        channelLabel: "Email",
        timestamp: "3 weeks ago",
        outcome: null,
        hasSummary: false,
        from: "You → Ava Bennett",
        subject: "Thought on your Q3 earnings call",
        body: "Hi Ava, caught the competitor mention during the Q3 earnings call. If you're evaluating options, I'd be happy to share a two-page comparison...",
        isCall: false
      }
    ];
  }

  // V7 Battle Cards Tab
  get ctxBattlecards() {
    return [
      {
        id: "bc1",
        title: "vs. BlackLine",
        icon: "utility:shield",
        iconClass: "vd-bc-row__icon",
        trapsWithId: [
          { id: "t1", text: "How long does a typical close cycle take?" },
          { id: "t2", text: "Do you have audit trail requirements?" }
        ],
        diffsWithId: [
          { id: "d1", text: "Real-time close vs. batch processing" },
          { id: "d2", text: "Native Salesforce integration" }
        ],
        script:
          "I know BlackLine is a strong player, but one thing we're hearing is that their batch processing adds delays. Our real-time close helps teams cut cycle time by 40% on average."
      },
      {
        id: "bc2",
        title: "vs. FloQast",
        icon: "utility:shield",
        iconClass: "vd-bc-row__icon",
        trapsWithId: [
          { id: "t3", text: "How many systems feed into your close process?" },
          {
            id: "t4",
            text: "Are you planning to expand beyond close management?"
          }
        ],
        diffsWithId: [
          { id: "d3", text: "Enterprise-grade scalability" },
          { id: "d4", text: "Multi-entity support out-of-the-box" }
        ],
        script:
          "FloQast is great for small teams, but as you scale, you'll hit limits. We're built for enterprise complexity — multi-entity, multi-currency, and multi-GAAP support from day one."
      }
    ];
  }

  get ctxActiveBattlecard() {
    if (!this.v7ActiveBattlecardId) return null;
    return this.ctxBattlecards.find(
      (bc) => bc.id === this.v7ActiveBattlecardId
    );
  }

  handleCtxBcSelect(event) {
    const id = event.currentTarget.dataset.id;
    this.v7ActiveBattlecardId = id;
  }

  handleCtxBcBack() {
    this.v7ActiveBattlecardId = null;
  }

  // iOS-style Latest Activity Summary (All Channels)
  get latestActivityForBrief() {
    if (!this.hasConversationHistory) return null;
    const eng = this.lastEngagement;
    const verbMap = {
      call: "called",
      email: "emailed",
      linkedin: "messaged",
      sms: "texted",
      whatsapp: "texted"
    };
    const verb = verbMap[eng.channel] || "contacted";
    const parts = (eng.from || "").split(" → ");
    const sender = parts[0] || "";
    const recipient = parts[1] || "";
    const fromLine =
      sender && recipient
        ? `${sender} ${verb} ${recipient} · ${eng.timestamp || ""}`
        : eng.from || "";
    return {
      timestamp: eng.timestamp || "",
      channelIcon: eng.channelIcon || "utility:comments",
      channelLabel: eng.channelLabel || "",
      from: eng.from || "",
      fromLine,
      points: this.historyPoints.slice(0, 1)
    };
  }

  get hasConversationHistory() {
    if (!this.isVersion7Or8) return false;
    const engagements = this.viewedLeadEngagements;
    return engagements && engagements.length > 0;
  }

  get lastEngagement() {
    if (!this.hasConversationHistory) return null;
    return this.viewedLeadEngagements[0];
  }

  get historyTimestamp() {
    return this.lastEngagement?.timestamp || "";
  }

  get historyChannelIcon() {
    return this.lastEngagement?.channelIcon || "utility:comments";
  }

  get historyChevronIcon() {
    return this.showHistoryExpanded
      ? "utility:chevronup"
      : "utility:chevrondown";
  }

  get historySummary() {
    const engagement = this.lastEngagement;
    if (!engagement) return "No activity available";

    // For calls, show first summary point
    if (
      engagement.isCall &&
      engagement.summary &&
      engagement.summary.length > 0
    ) {
      return engagement.summary[0];
    }

    // For emails, show subject or body preview
    if (!engagement.isCall && engagement.subject) {
      return engagement.subject;
    }

    return "View activity details";
  }

  get historyFrom() {
    return this.lastEngagement?.from || "";
  }

  get historyCadence() {
    return "Step 3 of 5 in Discovery Sequence";
  }

  get historyPoints() {
    const engagement = this.lastEngagement;
    if (!engagement) return [];

    // For calls, show summary points
    if (engagement.isCall && engagement.summary) {
      return engagement.summary.map((text, index) => ({
        id: `hp${index}`,
        text
      }));
    }

    // For emails, show body as a single point
    if (!engagement.isCall && engagement.body) {
      return [
        {
          id: "hp0",
          text: engagement.body
        }
      ];
    }

    return [];
  }

  handleHistoryToggle() {
    this.showHistoryExpanded = !this.showHistoryExpanded;
  }

  get noDispositionSelected() {
    return !this.selectedDisposition;
  }

  get v13SubmitButtonVariant() {
    return this.selectedDisposition ? "brand" : "neutral";
  }

  get autoSubmitButtonLabel() {
    return `Submit in ${this.autoSubmitCountdown}s`;
  }

  get priorityListSelector() {
    return this.isVersion6
      ? "workmode-figma-priority-list-v6"
      : "workmode-figma-priority-list-v2";
  }

  get showQueueStrip() {
    // Hide queue strip for CDX Version 4 and PList Version 5/6/7/8/9/10/11/12/13/14
    return (
      this.hasSelection &&
      this.version !== 4 &&
      this.version !== 5 &&
      this.version !== 6 &&
      this.version !== 7 &&
      this.version !== 8 &&
      this.version !== 9 &&
      this.version !== 10 &&
      this.version !== 11 &&
      this.version !== 12 &&
      this.version !== 13 &&
      this.version !== 14
    );
  }

  get versionLabel() {
    const v = VERSIONS.find((x) => x.id === this.version);
    return v ? v.label : "Version 1";
  }

  get versionOptions() {
    return VERSIONS.map((v) => ({
      ...v,
      className:
        v.id === this.version
          ? "version-menu-item version-menu-item-active"
          : "version-menu-item",
      ariaSelected: v.id === this.version ? "true" : "false"
    }));
  }

  toggleVersionMenu(event) {
    // Only toggle when the click was on the button itself, not a menu item
    if (event && event.target && event.target.closest(".version-menu")) return;
    this.versionMenuOpen = !this.versionMenuOpen;
  }

  handleVersionSelect(event) {
    const id = Number(event.currentTarget.dataset.version);
    console.log("Version selected:", id, "current:", this.version);
    if (id && id !== this.version) {
      this.version = id;
      console.log("Version changed to:", this.version);
      this._announceVersionChange();
    }
    this.versionMenuOpen = false;
  }

  handleOmniRailSelect(event) {
    const item = event.detail.item;
    console.log('[V14] Omni Rail selected:', item);

    if (item === 'simulate') {
      // Simulate incoming call button - for demo purposes
      // Could trigger callStore simulate function here
      console.log('[V14] Simulate incoming call clicked');
      return;
    }

    // Toggle panel: clicking the same item closes it
    if (this.omniRailActive === item) {
      this.omniRailActive = '';
    } else {
      this.omniRailActive = item;
    }
  }

  handleV14PanelClose() {
    console.log('[V14] Inbox panel closed');
    this.omniRailActive = '';
  }

  /**
   * This component lives several layers below the app shell (routed via
   * <lwc:component>, with page-work-mode as a plain pass-through wrapper),
   * so there's no prop/event path upward for something as simple as "which
   * version is active". Reuse the same window-CustomEvent pattern already
   * used for the dialer/softphone cross-tree signals (see connectedCallback)
   * so app.js can hide its white footer Phone button while V9's black
   * shell-softphone-widget is the active call surface — showing both at
   * once puts two competing dialer entry points on screen simultaneously.
   */
  _announceVersionChange() {
    console.log('[WorkMode] _announceVersionChange - version:', this.version,
                'isV9:', this.isVersion9,
                'isV10Only:', this.isVersion10Only,
                'isV11:', this.isVersion11,
                'isV13:', this.isVersion13,
                'isV14:', this.isVersion14);
    window.dispatchEvent(
      new CustomEvent("workmodeversionchange", {
        detail: {
          version: this.version,
          isVersion9: this.isVersion9,
          isVersion10: this.isVersion10Only,
          isVersion11: this.isVersion11,
          isVersion13: this.isVersion13,
          isVersion14: this.isVersion14
        }
      })
    );
  }

  handleOutsideClick(event) {
    const path = event.composedPath ? event.composedPath() : [];

    // Handle version dropdown
    if (this.versionMenuOpen) {
      const versionRoot = this.template.querySelector(".version-dropdown");
      if (versionRoot && !path.includes(versionRoot)) {
        this.versionMenuOpen = false;
      }
    }

    // Handle disposition dropdown
    if (this.isDispositionDropdownOpen) {
      const dispositionRoot = this.template.querySelector(".v13-custom-dropdown");
      if (dispositionRoot && !path.includes(dispositionRoot)) {
        this.isDispositionDropdownOpen = false;
      }
    }
  }

  handlePrioritySelect(event) {
    this.selection = event.detail;
    console.log("=== PRIORITY SELECT DEBUG ===");
    console.log("Selected lead:", this.selection?.name);
    console.log("Action Channel:", this.selection?.actionChannel);
    console.log("Action Icon:", this.selection?.actionIcon);
    console.log("Current Channel (computed):", this.currentChannel);
    console.log("Is Call Action:", this.isCallAction);
    console.log("============================");
    // Re-publish queue stats so the freshly-mounted queue strip picks them up
    // (LMS does not replay past messages).
    this.republishStatsSoon();

    // For Version 7/8: Trigger AI generation when lead is selected
    if (this.isVersion7Or8) {
      // eslint-disable-next-line @lwc/lwc/no-async-operation
      setTimeout(() => {
        this._triggerAiGenerationDemo();
      }, 500);
    }

    // V5/V7/V8: Set outbound channel based on lead's action channel
    if (
      (this.isPlistVersion || this.isVersion7Or8) &&
      this.selection?.actionChannel
    ) {
      const channel = this.selection.actionChannel.toLowerCase();
      // Map WhatsApp to "whatsapp", SMS to "sms", keep others as-is
      this.outboundChannel = channel;
      console.log("[WorkMode] Set outboundChannel to:", this.outboundChannel);
    }

    // V5/V7/V8: Initialize composer content when lead selected
    if ((this.isPlistVersion || this.isVersion7Or8) && this.selection) {
      this.prefillAiContent();
    }

    // V9/V10/V11: Auto-pop the docked dialer for phone/call leads, pre-filled
    // with the lead's real number/name, and automatically start the call.
    // V9 pops the ported voice-dialer-v2 softphone widget; V10/V11 use the
    // Omni Channel panel (ui-inbox-panel + ui-softphone backed by callStore).
    if ((this.isVersion9 || this.isVersion10) && this.isCallAction) {
      this.requestDial(this.viewedContactPhone, this.selection?.name);
      // V10/V11: Auto-dial after a short delay to let the Omni panel open
      if (this.isVersion10) {
        console.log("[WorkMode] Scheduling auto-dial for:", this.selection?.name, this.viewedContactPhone);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
          console.log("[WorkMode] Executing auto-dial via callStore.dial()");
          // End any existing call first (in case of stale state from previous test)
          const existingCall = getCall();
          if (existingCall && existingCall.phase) {
            console.log("[WorkMode] Ending existing call in phase:", existingCall.phase);
            end();
          }
          // Trigger the call via callStore's dial() function, which will
          // fire vddialercallstart and start the transcript reveal
          dial(this.viewedContactPhone, this.selection?.name);
        }, 300);
      }
    }
  }

  handleActionClose() {
    this.selection = null;
    // Same reason as above, for the re-mounted empty-state dashboard.
    this.republishStatsSoon();
  }

  handleAdvanceNext(event) {
    const list = this.template.querySelector(this.priorityListSelector);
    if (!list) return;
    const currentId = event.detail?.currentId;
    const next = list.nextAfter(currentId);
    if (currentId) list.markCompleted(currentId);
    if (next) list.advanceTo(next);
  }

  republishStatsSoon() {
    Promise.resolve().then(() => {
      const list = this.template.querySelector(this.priorityListSelector);
      if (list) list.republishStats();
    });
  }

  handlePriorityCollapse() {
    this.priorityListCollapsed = true;
  }

  handlePriorityExpand() {
    this.priorityListCollapsed = false;
  }

  get workModeClass() {
    const classes = ["work-mode"];
    if (this.priorityListCollapsed) classes.push("priority-collapsed");
    if (this.isHomeExpanded) classes.push("home-expanded");
    if (this.isVersion13Or14) {
      // V13/V14 have no toggle bar — no extra top padding needed.
    } else if (this.isVersion12) {
      classes.push("v12-with-tabs");
    } else if (this.isVersion10) {
      classes.push("v10-with-toggle");
    }
    if (this.showReviewProspects) classes.push("v10-review-mode");
    // V14: Add v14 class for omni rail layout
    if (this.isVersion14) {
      classes.push("v14");
      if (this.omniRailActive === 'panel' || this.omniRailActive === 'phone') {
        classes.push("panel-open");
      }
    }
    return classes.join(" ");
  }

  get conversationCardClass() {
    const classes = ["vd-conversation-card"];
    if (this.isVersion14) {
      classes.push("v14-conversation-card");
    }
    return classes.join(" ");
  }

  get isPriorityListEmpty() {
    // For V13/V14, check if the selection is null (list burned through)
    return this.isVersion13Or14 && !this.selection;
  }

  // ===== V10-ONLY: Review Prospects toggle =====
  get showReviewProspects() {
    // V13/V14 are Engage-only — no toggle, no Prospects view.
    if (this.isVersion13Or14) return false;
    return this.isVersion10 && this.v10Mode === "review";
  }

  get showWorkModePanels() {
    // V1-9 always show work-mode panels. V10/V12 show them only when the
    // toggle is on "work". V13/V14 are Engage-only — always show them, exactly
    // as V10 would render when its toggle is on Engage.
    return !this.isVersion10 || this.v10Mode === "work" || this.isVersion13Or14;
  }

  get v10ReviewPillClass() {
    return this.showReviewProspects
      ? "v10-mode-pill v10-mode-pill_active"
      : "v10-mode-pill";
  }

  get v10WorkPillClass() {
    return this.showReviewProspects
      ? "v10-mode-pill"
      : "v10-mode-pill v10-mode-pill_active";
  }

  get v12ReviewTabClass() {
    return this.showReviewProspects
      ? "v12-tab v12-tab_active"
      : "v12-tab";
  }

  get v12WorkTabClass() {
    return this.showReviewProspects
      ? "v12-tab"
      : "v12-tab v12-tab_active";
  }

  // ===== V10/V12: "Before You Reach Out" AI brief refresh =====
  get beforeReachOutTimestamp() {
    const diffMs = Date.now() - this._beforeReachOutRefreshedAt;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Refreshed just now";
    if (diffMin === 1) return "Refreshed 1 min ago";
    if (diffMin < 60) return `Refreshed ${diffMin} min ago`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH === 1) return "Refreshed 1 hour ago";
    if (diffH < 24) return `Refreshed ${diffH} hours ago`;
    return "Refreshed today";
  }

  get showContactOverflowMenu() {
    // V10/V12: hide the contact card's Follow/Edit overflow menu.
    return !this.isVersion10;
  }

  get beforeReachOutErrored() {
    const name = this.selection?.name;
    if (!name) return false;
    if (this.beforeReachOutLoading) return false;
    return name === "Peter Parker" && !this._beforeReachOutRefreshedLeads.has(name);
  }

  get beforeReachOutEmpty() {
    const name = this.selection?.name;
    if (!name) return false;
    if (this.beforeReachOutLoading) return false;
    if (this.beforeReachOutErrored) return false;
    // Show empty state for leads with no activity/context yet
    // For demo purposes, Susan Chang shows empty state
    return name === "Susan Chang" || name.toLowerCase().includes("new") || name === "Empty State Demo";
  }

  handleBeforeReachOutRegen() {
    if (this.beforeReachOutLoading) return;
    this.beforeReachOutLoading = true;
    setTimeout(() => {
      const name = this.selection?.name;
      if (name) {
        const next = new Set(this._beforeReachOutRefreshedLeads);
        next.add(name);
        this._beforeReachOutRefreshedLeads = next;
      }
      this.beforeReachOutLoading = false;
      this._beforeReachOutRefreshedAt = Date.now();
    }, 2000);
  }

  handleV10SelectReview() {
    this.v10Mode = "review";
  }

  handleV10SelectWork() {
    this.v10Mode = "work";
    this._maybeAutoSelectFirstLead();
  }

  _maybeAutoSelectFirstLead() {
    if (!this.isVersion10) return;
    if (this.hasSelection) return;
    // Defer to next microtask so the priority list child is definitely
    // mounted and its @api methods are available.
    Promise.resolve().then(() => {
      const list = this.template.querySelector(
        "workmode-figma-priority-list-v2"
      );
      if (!list || typeof list.nextAfter !== "function") return;
      // nextAfter(null) returns the first visible lead's payload.
      const payload = list.nextAfter(null);
      if (payload && typeof list.advanceTo === "function") {
        list.advanceTo(payload);
      }
    });
  }

  // ===== V5 Center Console Handlers =====
  handleToggleAiAutofill() {
    this.aiNotesActive = !this.aiNotesActive;
    console.log("AI Autofill:", this.aiNotesActive ? "ON" : "OFF");
  }

  handleToggleConvHistory() {
    this.convCollapsed = !this.convCollapsed;
    console.log(
      "Conversation history:",
      this.convCollapsed ? "COLLAPSED" : "EXPANDED"
    );
  }

  handleOutboundChannelChange(event) {
    this.outboundChannel = event.target.value;
    console.log("Channel changed to:", this.outboundChannel);

    // Pre-fill AI-generated content based on channel
    this.prefillAiContent();
  }

  handleFromEmailChange(event) {
    this.outboundFromEmail = event.detail.value;
  }

  handleOutboundSubjectInput(event) {
    this.outboundSubject = event.target.value;
  }

  handleOutboundBodyInput(event) {
    this.outboundBody = event.target.value;
  }

  // Flow field handlers
  handleFlowDescriptionInput(event) {
    this.flowDescription = event.target.value;
  }

  handleFlowStartDateInput(event) {
    this.flowStartDate = event.target.value;
  }

  handleFlowStartTimeInput(event) {
    this.flowStartTime = event.target.value;
  }

  handleFlowEndDateInput(event) {
    this.flowEndDate = event.target.value;
  }

  handleFlowEndTimeInput(event) {
    this.flowEndTime = event.target.value;
  }

  handleFlowContactNameInput(event) {
    this.flowContactName = event.target.value;
  }

  handleFlowAccountNameInput(event) {
    this.flowAccountName = event.target.value;
  }

  handleFlowStatusChange(event) {
    this.flowStatus = event.target.value;
  }

  handleToneShorter() {
    console.log("Tone: Shorter");
    // In real app, this would call AI to shorten the message
  }

  handleToneCasual() {
    console.log("Tone: Casual");
    // In real app, this would call AI to make message more casual
  }

  handleToneProofPoint() {
    console.log("Tone: Add Proof Point");
    // In real app, this would call AI to add proof points
  }

  handleOutboundSchedule() {
    console.log("Schedule message");
    // In real app, open scheduler
  }

  handleOutboundReprompt() {
    console.log("[Regenerate] Regenerating AI content");
    // Trigger AI generation again
    this.prefillAiContent();
  }

  handleOutboundSend() {
    console.log("Send message via", this.outboundChannel);

    // The composer view (Email/LinkedIn/SMS/Flow) has no auto-submit
    // countdown banner — that UI only exists in the call-lead Notes/Call
    // Result panel (see isAutoSubmitActive, which requires isCallAction).
    // Starting that countdown here previously ran silently with nothing on
    // screen, and once it elapsed it looped back into itself forever instead
    // of ever advancing. Send should just remove this lead from the
    // priority list and move on to the next one immediately.
    this._advanceToNextLead();
  }

  handleUseCallSuggestion(event) {
    const id = event.currentTarget.dataset.id;
    console.log("Use suggestion:", id);
  }

  handleDismissCallSuggestion(event) {
    const id = event.currentTarget.dataset.id;
    console.log("Dismiss suggestion:", id);
  }

  handleDisposition(event) {
    const value = event.currentTarget.dataset.value;
    this.selectedDisposition = value;
    console.log("Disposition selected:", value);

    // If user manually selects a different disposition, cancel auto-submit
    if (value !== "meeting") {
      this._autoSubmitCancelled = true;
      this._stopAutoSubmitCountdown();
    } else if (this.isCallAction && this._autoSubmitCancelled) {
      // If they select the AI-recommended one again, restart countdown
      this._startAutoSubmitCountdown();
    }
  }

  handleV13DispositionChange(event) {
    const value = event.detail.value;
    this.selectedDisposition = value;
    console.log("Disposition selected:", value);

    // If user manually selects a different disposition, cancel auto-submit
    if (value !== "meeting") {
      this._autoSubmitCancelled = true;
      this._stopAutoSubmitCountdown();
    } else if (this.isCallAction && this._autoSubmitCancelled) {
      // If they select the AI-recommended one again, restart countdown
      this._startAutoSubmitCountdown();
    }
  }

  handleToggleDispositionDropdown(event) {
    this.isDispositionDropdownOpen = !this.isDispositionDropdownOpen;

    if (this.isDispositionDropdownOpen) {
      // Position the dropdown menu based on the button's position
      // eslint-disable-next-line @lwc/lwc/no-async-operation
      setTimeout(() => {
        const button = event.currentTarget;
        const menu = this.template.querySelector(".v13-dropdown-menu");
        if (button && menu) {
          const rect = button.getBoundingClientRect();
          menu.style.left = `${rect.left}px`;
          menu.style.top = `${rect.top}px`;
        }
      }, 0);
    }
  }

  handleSelectDisposition(event) {
    const value = event.currentTarget.dataset.value;
    this.selectedDisposition = value;
    this.isDispositionDropdownOpen = false;
    console.log("Disposition selected:", value);

    // If user manually selects a different disposition, cancel auto-submit
    if (value !== "meeting") {
      this._autoSubmitCancelled = true;
      this._stopAutoSubmitCountdown();
    } else if (this.isCallAction && this._autoSubmitCancelled) {
      // If they select the AI-recommended one again, restart countdown
      this._startAutoSubmitCountdown();
    }
  }

  handleOpenContactModal() {
    this.isContactModalOpen = true;
  }

  handleCloseContactModal() {
    this.isContactModalOpen = false;
  }

  get contactActivities() {
    return [
      {
        id: "act-1",
        icon: "standard:call",
        title: "Follow-up call",
        description: "Discussed renewal timeline and next steps.",
        time: "3 days ago"
      },
      {
        id: "act-2",
        icon: "standard:email",
        title: "Proposal sent",
        description: "Sent updated pricing proposal via email.",
        time: "1 week ago"
      },
      {
        id: "act-3",
        icon: "standard:event",
        title: "Quarterly review meeting",
        description: "Reviewed Q4 results and Q1 goals.",
        time: "2 weeks ago"
      },
      {
        id: "act-4",
        icon: "standard:call",
        title: "Introductory call",
        description: "Initial discovery call to understand requirements.",
        time: "1 month ago"
      }
    ];
  }

  handleSubmitToCRM() {
    console.log("Submit to CRM with disposition:", this.selectedDisposition);

    // For non-call leads: Start countdown when clicking Submit
    if (!this.isCallAction && !this._showAutoSubmitBanner) {
      this._startAutoSubmitCountdown();
      return; // Let countdown complete or user cancel
    }

    // Stop any active countdown
    this._stopAutoSubmitCountdown();

    // Submit logic here - then advance to next lead
    this._advanceToNextLead();
  }

  handleNextLead() {
    console.log("Next lead");

    // For CALL leads (V7-10): Start countdown when clicking Next (after logging disposition)
    if (this.isCallAction && !this._showAutoSubmitBanner) {
      this._startAutoSubmitCountdown();
      return; // Let countdown complete or user cancel
    }

    // Stop any active countdown
    this._stopAutoSubmitCountdown();

    this._advanceToNextLead();
  }

  // ===== V7 Call View Handlers =====
  handleNoteChange(event) {
    this.manualNote = event.target.value;
  }

  handleCancelAutoSubmit() {
    this._autoSubmitCancelled = true;
    this._stopAutoSubmitCountdown();
    console.log("Auto-submit cancelled");
  }

  handleAddProspects() {
    console.log("Navigate to prospecting page");
    // In a real app, this would navigate to the prospecting/cadence management page
    // For prototype purposes, this is just a console log
  }

  _advanceToNextLead() {
    const list = this.template.querySelector(this.priorityListSelector);
    if (!list) return;
    const currentId = this.selection?.id;
    const next = list.nextAfter(currentId);
    if (currentId) list.markCompleted(currentId);
    if (next) {
      list.advanceTo(next);
    } else {
      this.selection = null;
    }
  }

  // ── V5 Contact Card Getters ──
  get viewedContactName() {
    return this.selection?.name || "";
  }

  get viewedContactTitle() {
    return this.selection?.title || "";
  }

  get viewedContactCompany() {
    return this.selection?.company || "";
  }

  get viewedContactInitials() {
    if (!this.selection?.name) return "";
    return this.selection.name
      .split(" ")
      .map((n) => n[0])
      .join("");
  }

  get viewedContactAvatarStyle() {
    // Use a purple background for now; can be dynamic based on lead data
    return "background: #5a1cd2;";
  }

  get viewedContactHasSignals() {
    return this.selection?.score && this.selection.score > 0;
  }

  get viewedContactSignalBadge() {
    const score = this.selection?.score || 0;
    if (score >= 90) return "High";
    if (score >= 70) return "Med";
    return "Low";
  }

  get viewedContactSignalClass() {
    const score = this.selection?.score || 0;
    if (score >= 90) return "vd-ctx-heat-badge_hot";
    if (score >= 70) return "vd-ctx-heat-badge_warm";
    return "vd-ctx-heat-badge_neutral";
  }

  get viewedContactIsFirstTouch() {
    // First touch if no cadence step or step 1 with no conversation history
    const step = this.selection?.cadence?.step;
    const hasConversation = this.selection?.conversation?.length > 0;
    return !step || (step === 1 && !hasConversation);
  }

  get viewedContactStepLabel() {
    if (this.viewedContactIsFirstTouch) {
      return "First Touch";
    }
    return this.selection?.source === "inbound" ? "Inbound" : "Outbound";
  }

  get viewedContactStepLabelClass() {
    if (this.viewedContactIsFirstTouch) {
      return "vd-ctx-contact__direction-pill vd-ctx-contact__direction-pill_first-touch";
    }
    return this.selection?.source === "inbound"
      ? "vd-ctx-contact__direction-pill vd-ctx-contact__direction-pill_inbound"
      : "vd-ctx-contact__direction-pill vd-ctx-contact__direction-pill_outbound";
  }

  get viewedContactCadenceStep() {
    // Don't show step if it's first touch
    if (this.viewedContactIsFirstTouch) {
      return null;
    }
    return this.selection?.cadence?.step || null;
  }

  get viewedContactCadenceTotal() {
    return this.selection?.cadence?.totalSteps || null;
  }

  get viewedContactLocation() {
    // Mock location data; can be added to selection object
    return this.selection?.location || "San Francisco, CA";
  }

  get viewedContactLocalTime() {
    // Mock local time; can be computed from timezone
    return this.selection?.localTime || "2:30 PM";
  }

  get viewedContactTimeString() {
    const loc = this.viewedContactLocation;
    const time = this.viewedContactLocalTime;
    if (this.isVersion8Or9) return `${loc} · ${time} local time`;
    return `${time} in ${loc}`;
  }

  get viewedContactPhone() {
    // Real per-lead phone lives on selection.meta.phone (see
    // figmaPriorityListV2's toSelectionPayload); fall back to a mock number
    // for leads without one so the row still renders in older versions.
    return this.selection?.meta?.phone || this.selection?.phone || "(415) 555-0198";
  }

  get viewedContactEmail() {
    // Generate email from name and company
    if (!this.selection?.name || !this.selection?.company) return null;
    const firstName = this.selection.name.split(" ")[0].toLowerCase();
    const lastName = this.selection.name.split(" ")[1]?.toLowerCase() || "";
    const companyDomain = this.selection.company
      .toLowerCase()
      .replace(/\s+/g, "");
    return `${firstName}.${lastName}@${companyDomain}.com`;
  }

  handleCallContact() {
    // Handler for clicking phone number — just pops the docked dialer,
    // pre-filled. This is NOT "the call starting" — the rep still has to
    // press Call inside the dialer widget itself (see the
    // vdDialerCallStart/vdDialerCallEnd listeners wired up in
    // connectedCallback), which is what actually flips the Conversation
    // panel into its live/transcript state.
    this.requestDial(this.viewedContactPhone, this.selection?.name);
  }

  /**
   * Bubble a "dial" request up to the app shell, which owns the docked
   * dialer widgets. Pre-fills the number/name — does not auto-start the
   * call, matching the click-to-dial pattern used elsewhere in the shell.
   * V9 and V11 use softphone widgets (V9: shell-softphone-widget, V11: explorations softphone);
   * every other version keeps the existing lighter ui-dialer widget — the
   * `widget` field tells app.js which one to pop.
   */
  requestDial(phone, name) {
    if (!phone) return;
    this.dispatchEvent(
      new CustomEvent("dial", {
        detail: {
          phone,
          name: name || "",
          widget: (this.isVersion9 || this.isVersion11) ? "softphone" : "dialer"
        },
        bubbles: true,
        composed: true
      })
    );
  }

  prefillAiContent() {
    console.log(
      "[prefillAiContent] Called - isCallAction:",
      this.isCallAction,
      "channel:",
      this.outboundChannel
    );
    console.log("[prefillAiContent] isVersion7Or8:", this.isVersion7Or8);
    console.log("[prefillAiContent] selection:", this.selection?.name);

    // Only prefill for non-call leads
    if (this.isCallAction) {
      console.log("[prefillAiContent] Skipping - is call action");
      return;
    }

    const firstName = this.selection?.name?.split(" ")[0] || "there";

    if (this.outboundChannel === "email") {
      this.outboundSubject = "Re: the competitor mention on your Q3 call";
      this.outboundBody = `Hi ${firstName},

I wanted to follow up on our conversation from last week. You mentioned evaluating alternatives for Q4, and I think our platform could be a great fit given your requirements.

Would you be open to a quick demo this week to show you how we compare to what you're currently considering?

Best regards,
Alex`;
    } else if (this.outboundChannel === "linkedin") {
      this.outboundBody = `Hi ${firstName} — saw your recent post about treasury tech. We work with Controllers at similar-sized companies on this exact problem. Happy to share what's been working if you want to connect.`;
    } else if (this.outboundChannel === "flow") {
      // Flow fields are manual — no pre-population
      this.outboundSubject = "";
      this.flowDescription = "";
      this.flowStartDate = "";
      this.flowStartTime = "";
      this.flowEndDate = "";
      this.flowEndTime = "";
      this.flowContactName = "";
      this.flowAccountName = "";
      this.flowStatus = "";
    } else {
      this.outboundBody = `Hi ${firstName}, this is Alex from Salesforce. Wanted to follow up on our conversation. Do you have 10 min this week for a quick call?`;
    }
  }

  _triggerAiGenerationDemo() {
    // Trigger AI generation animation on Version 7 load
    console.log("[V7] Triggering AI generation demo");
    this.prefillAiContent();
  }
}
