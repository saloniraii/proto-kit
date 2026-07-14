import { LightningElement, track } from "lwc";

const HIDE_HEADER_STYLE_ID = "figma-work-mode-v8-hide-header";

const VERSIONS = [
  { id: 1, label: "Version 1" },
  { id: 2, label: "Version 2" },
  { id: 3, label: "Version 3" },
  { id: 4, label: "CDX Version 4" },
  { id: 5, label: "PList Version 5" },
  { id: 6, label: "Version 6" },
  { id: 7, label: "Version 7" },
  { id: 8, label: "Version 8" }
];

export default class FigmaWorkModeV8 extends LightningElement {
  selection = null;
  version = 1;
  versionMenuOpen = false;
  priorityListCollapsed = false;

  // ===== V5 Center Console State =====
  aiNotesActive = true;
  convCollapsed = true;
  outboundChannel = "email";
  @track outboundSubject = "";
  @track outboundBody = "";
  outboundCadenceMeta = "Step 2 of 4 - Competitor-Aware Sequence";
  outboundShowAgentBadge = true;
  @track aiBadgePopoverOpen = false;
  @track aiBadgePopoverStyle = "";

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

    // Default to call for voice/phone/call
    return "call";
  }

  get isCallAction() {
    // Version 7: Check if outbound channel is phone/call
    if (this.isVersion7) {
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

  _getDispositionPillClass(value, aiRecommended) {
    const isSelected = value === this.selectedDisposition;
    const classes = ["vd-disposition-pill"];

    if (isSelected) {
      classes.push("vd-disposition-pill_selected");
    }
    if (aiRecommended && !isSelected) {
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
      call: "Call"
    };
    return map[this.outboundChannel] || "Email";
  }

  get isObEmail() {
    return this.outboundChannel === "email";
  }

  get isObLinkedIn() {
    return this.outboundChannel === "linkedin";
  }

  get isObSms() {
    return this.outboundChannel === "sms";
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

  connectedCallback() {
    this.injectHeaderHideStyle();
    this._outsideClickHandler = this.handleOutsideClick.bind(this);
    document.addEventListener("click", this._outsideClickHandler, true);
  }

  disconnectedCallback() {
    if (this._outsideClickHandler) {
      document.removeEventListener("click", this._outsideClickHandler, true);
    }
    // Clean up auto-submit timer
    this._stopAutoSubmitCountdown();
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

  // ===== V7: VoiceDialer UI State =====
  v7CurrentTab = "engagement"; // engagement, battlecards
  v7ActiveBattlecardId = null;
  contactMenuOpen = false;

  // V7 Center Panel: Outbound composer (not call transcript)
  get isOutboundView() {
    // Show outbound composer when Version 7 + lead selected
    return this.isVersion7 && this.hasSelection;
  }

  get outboundHasMessages() {
    // Show conversation history card if there are previous messages
    return this.isVersion7 && this.hasSelection;
  }

  get outboundLead() {
    if (!this.selection) return {};
    return {
      name: this.selection.name || "",
      title: this.selection.title || "",
      company: this.selection.company || ""
    };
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

  // V7 Right Panel: Contact + Context
  get showRightCol() {
    // Show right panel when Version 7 + lead selected
    return this.isVersion7 && this.hasSelection;
  }

  get viewedContact() {
    if (!this.selection) return null;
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
      phone: this.viewedContactPhone,
      email: this.viewedContactEmail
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

  // V7 Relationship Map (replaces Battle Cards)
  get hasRelationshipMap() {
    return this.isVersion7 && this.hasSelection;
  }

  get relationshipMapData() {
    if (!this.hasRelationshipMap) return null;
    return {
      centerContact: {
        initials: "AB",
        name: "Ava Bennett",
        title: "Financial Director · selected prospect"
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

  // V7 Signal Brief Tab
  get hasViewedLeadBrief() {
    return this.isVersion7 && this.hasSelection;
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

  // V7 Engagement History Tab
  get hasViewedLeadEngagements() {
    return this.isVersion7 && this.hasSelection;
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
    const verbMap = { call: "called", email: "emailed", linkedin: "messaged", sms: "texted", whatsapp: "texted" };
    const verb = verbMap[eng.channel] || "contacted";
    const parts = (eng.from || "").split(" → ");
    const sender = parts[0] || "";
    const recipient = parts[1] || "";
    const fromLine = sender && recipient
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
    if (!this.isVersion7) return false;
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

  get autoSubmitButtonLabel() {
    return `Submit in ${this.autoSubmitCountdown}s`;
  }

  get priorityListSelector() {
    return this.isVersion6
      ? "c-figma-priority-list-v6"
      : "c-figma-priority-list-v2";
  }

  get showQueueStrip() {
    // Hide queue strip for CDX Version 4 and PList Version 5/6/7
    return (
      this.hasSelection &&
      this.version !== 4 &&
      this.version !== 5 &&
      this.version !== 6 &&
      this.version !== 7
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
    }
    this.versionMenuOpen = false;
  }

  handleOutsideClick(event) {
    if (!this.versionMenuOpen) return;
    const root = this.template.querySelector(".version-dropdown");
    if (!root) return;
    const path = event.composedPath ? event.composedPath() : [];
    if (!path.includes(root)) {
      this.versionMenuOpen = false;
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

    // For Version 7: Trigger AI generation when lead is selected
    if (this.isVersion7) {
      // eslint-disable-next-line @lwc/lwc/no-async-operation
      setTimeout(() => {
        this._triggerAiGenerationDemo();
      }, 500);
    }

    // V5/V7: Set outbound channel based on lead's action channel
    if (
      (this.isPlistVersion || this.isVersion7) &&
      this.selection?.actionChannel
    ) {
      const channel = this.selection.actionChannel.toLowerCase();
      // Map WhatsApp to "whatsapp", SMS to "sms", keep others as-is
      this.outboundChannel = channel;
      console.log("[WorkMode] Set outboundChannel to:", this.outboundChannel);
    }

    // V5/V7: Initialize composer content when lead selected
    if ((this.isPlistVersion || this.isVersion7) && this.selection) {
      this.prefillAiContent();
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
    return this.priorityListCollapsed
      ? "work-mode priority-collapsed"
      : "work-mode";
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

  handleOutboundSubjectInput(event) {
    this.outboundSubject = event.target.value;
  }

  handleOutboundBodyInput(event) {
    this.outboundBody = event.target.value;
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

    // For non-call leads: Start countdown when clicking Send
    if (!this.isCallAction && !this._showAutoSubmitBanner) {
      this._startAutoSubmitCountdown();
      return; // Let countdown complete or user cancel
    }

    // If already showing banner or is a call (shouldn't happen), advance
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

    // For CALL leads: Start countdown when clicking Next (after logging disposition)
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

  get viewedContactPhone() {
    // Mock phone; can be added to selection object
    return this.selection?.phone || "(415) 555-0198";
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
    // Handler for clicking phone number
    console.log("Call contact:", this.viewedContactPhone);
  }

  prefillAiContent() {
    console.log(
      "[prefillAiContent] Called - isCallAction:",
      this.isCallAction,
      "channel:",
      this.outboundChannel
    );
    console.log("[prefillAiContent] isVersion7:", this.isVersion7);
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