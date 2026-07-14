import { LightningElement, api, wire } from "lwc";
import {
  subscribe,
  unsubscribe,
  MessageContext
} from "lightning/messageService";
import { PRIORITY_SELECTION_CHANNEL, QUEUE_STATS_CHANNEL, PRIORITY_FILTER_CHANNEL } from "lightning/messageService";

// Tailored drafts keyed by lead id — lifted verbatim from figmaActionExperience.
const CONTENT = {
  i1: {
    subject: "Got your demo request — locking time today",
    paragraphs: [
      "Thanks for requesting a demo — I saw it come through a few minutes ago. Given the timing, I want to make sure we respect your speed and get something on the calendar today.",
      "In 20 minutes I can walk you through how finance leaders at Northwind and Aegis use our platform to collapse close-cycle work. I'll tailor the walkthrough to the ROI calculator you spent time with earlier."
    ]
  },
  i2: {
    subject: "Re: quick intro — happy to keep going",
    paragraphs: [
      "Thanks for the quick reply. Since you're already looking at pricing this week, let me send over the one-page pricing summary we use with public-company CFOs.",
      "If a live conversation is easier, I can do a 15-minute call tomorrow morning — I'll come prepared with the Northwind comparables so we can use your time well."
    ]
  },
  i3: {
    subject: "Following up on your LinkedIn note",
    paragraphs: [
      "Appreciate the DM. Since you spent time in our integration and security docs yesterday, I'll skip the generic pitch and cut to the specifics your team is likely evaluating.",
      "I'll send the SOC 2 Type II report and the integration architecture doc shortly. Happy to jump on a 20-minute call whenever works — let me know."
    ]
  },
  o1: {
    subject: "Re: the competitor mention on your Q3 call",
    paragraphs: [
      "I caught the mention of our biggest competitor on your Q3 earnings call — evaluating them is understandable given their marketing spend, but there are three places where finance leaders consistently prefer our approach.",
      "Since you've opened our last few emails and spent time on the competitor comparison page yesterday, I'll send the battlecard rather than a generic overview. It covers close-cycle time, audit trail, and ERP integration cost."
    ]
  },
  o2: {
    subject: "Re: your LinkedIn ask on treasury tech",
    paragraphs: [
      "Saw your public note last week asking peers for treasury-tech recommendations — congrats on the promotion, and the timing tracks with AeroGrid's Series D.",
      "Rather than drop a generic pitch, I'll share a short note on how two peer CFOs are handling treasury after their growth round. If it's useful, happy to make a warm intro."
    ]
  },
  o3: {
    subject: "Kenton's capex shift — 15 min?",
    paragraphs: [
      "The capex reprioritization announcement yesterday stood out to me — the shift from long-cycle infrastructure to faster-moving operational spend usually changes the finance stack your team needs.",
      "Curious how you're planning to adapt reporting and scenario modeling under the new priorities. I can walk you through what similar energy teams did in 15 minutes."
    ]
  },
  o4: {
    subject: "Congrats on the finance ops role",
    paragraphs: [
      "Congrats on the new VP role — saw you're now owning the finance-ops budget. That usually comes with a real question on whether the current tooling is going to scale as you hire into the group.",
      "Since Connected Innovations is in a big hiring push, I'll send over how two similar teams sequenced their tooling decisions in the first 90 days of a new leader. Worth a short scan."
    ]
  },
  o5: {
    subject: "Forest Trail's Texas expansion — quick call?",
    paragraphs: [
      "Saw the Texas-expansion news and the regional finance leads you're hiring. The standard playbook most mid-market teams follow here is to hardcode headcount spend in the first quarter — and then spend the next six months trying to unwind it.",
      "I'd like to share a quick call about how to set up regional reporting before the team grows past 10. 15 minutes, and I'll send a one-page summary afterward."
    ]
  },
  o6: {
    subject: "You've been back to pricing — happy to help",
    paragraphs: [
      "Noticed you've visited our pricing page a few times in the last two weeks. Usually means the team is shortlisting, and it's a good moment for me to get out of the way and send what's actually useful.",
      "I'll send the pricing tiers and a short breakdown of the two packages that fit mid-market banks. No meeting required — just reply if it's missing anything."
    ]
  },
  c1: {
    subject: "Your 401K options — 23 new hires are eligible",
    paragraphs: [
      "Your latest HR roster update shows 23 new hires are now eligible to enroll in the 401K plan. This is the highest-open-rate week of the quarter for enrollment emails.",
      "We've tailored the outreach to each new hire with role-specific language. Review the preview and approve to send in one click."
    ]
  },
  c2: {
    subject: "Thanks for joining the seminar yesterday",
    paragraphs: [
      "Thank you for attending the Investment Seminar yesterday. Replay is available for the next 48 hours — this window has historically driven the highest engagement.",
      "We've paired the replay with a short personalized follow-up based on the topics you spent the most time on. Review and approve to send within the engagement window."
    ]
  },
  c3: {
    subject: "Your Weekly Market Recap — scheduled 8am tomorrow",
    paragraphs: [
      "The weekly recap is scheduled to send to 2k members tomorrow at 8am local. Open-rate is trending 31% and click-through at 6.2% against this audience.",
      "Preview is final; a few tokens are pending market-close numbers and will lock at 6am. Hit approve if the content looks good."
    ]
  }
};

const GENERIC_CONTENT = {
  subject: "Quick note",
  paragraphs: [
    "I wanted to reach out with a short note tailored to what's happening at your company this week.",
    "If it's useful, happy to share more on how similar teams are handling this. Let me know what works."
  ]
};

const CHANNEL_META = {
  email: { label: "Email", icon: "utility:email" },
  call: { label: "Call", icon: "utility:call" },
  linkedin: { label: "LinkedIn", icon: "utility:socialshare" },
  sms: { label: "SMS", icon: "utility:sms" },
  messages: { label: "Messages", icon: "utility:chat" },
  whatsapp: { label: "WhatsApp", icon: "utility:share_post" },
  voice: { label: "Voice", icon: "utility:call" }
};

function toEmail(name) {
  if (!name) return "";
  const slug = name.trim().toLowerCase().replace(/\s+/g, ".");
  return `${slug}@cirrus.com`;
}

export default class FigmaConversationThreadV2 extends LightningElement {
  @wire(MessageContext) messageContext;
  @api version = 1;
  _subscription = null;
  _selection = null;

  get isVersion2() {
    const v = Number(this.version);
    return v === 2 || v === 3 || v === 4;
  }

  get isPlistVersion() {
    return Number(this.version) === 5;
  }

  get ctCardClass() {
    if (this.isPlistVersion) return "ct-card ct-card-v5";
    return this.isVersion2 ? "ct-card ct-card-v2" : "ct-card";
  }

  // V5: History expansion state
  historyExpanded = false;

  // Composer state
  activeChannel = "email"; // 'email' | 'call' | 'linkedin'
  _userOverrodeChannel = false;
  expandedMessageIds = {}; // id -> true

  // Sent + auto-advance state
  sentConfirmation = false;
  countdownProgress = 100;
  _countdownInterval = null;
  _countdownStart = 0;
  _pendingSentMessage = null;
  callOutcome = null;

  // Live voice escalation state
  chatEnded = false;
  revealedStagedCount = 0;
  _stagedTimeouts = [];

  // AI-generated provenance popover
  aiPopoverOpen = false;

  @api
  get selection() {
    return this._selection;
  }
  set selection(value) {
    this._selection = value;
    this._userOverrodeChannel = false;
    this.activeChannel = this._suggestedChannel(value);
    this.expandedMessageIds = {};
    this.cancelCountdown();
    this.sentConfirmation = false;
    this._pendingSentMessage = null;
    this.callOutcome = null;
    this.chatEnded = false;
    this.aiPopoverOpen = false;
    this._resetStagedReveal(value);
  }

  renderedCallback() {
    this._scrollThreadToBottom();
    if (!this._subscription && this.messageContext) {
      this._subscription = subscribe(
        this.messageContext,
        PRIORITY_SELECTION_CHANNEL,
        (msg) => {
          this._selection = msg;
          this._userOverrodeChannel = false;
          this.activeChannel = this._suggestedChannel(msg);
          this.expandedMessageIds = {};
          this.cancelCountdown();
          this.sentConfirmation = false;
          this._pendingSentMessage = null;
          this.callOutcome = null;
          this.chatEnded = false;
          this._resetStagedReveal(msg);
        }
      );
    }
  }

  disconnectedCallback() {
    if (this._subscription) {
      unsubscribe(this._subscription);
      this._subscription = null;
    }
    this.cancelCountdown();
    this._clearStagedTimeouts();
  }

  _scrollThreadToBottom() {
    const thread = this.template.querySelector(".ct-thread");
    if (thread) {
      thread.scrollTop = thread.scrollHeight;
    }
  }

  _clearStagedTimeouts() {
    this._stagedTimeouts.forEach((id) => clearTimeout(id));
    this._stagedTimeouts = [];
  }

  _resetStagedReveal(selection) {
    this._clearStagedTimeouts();
    this.revealedStagedCount = 0;
    const staged = (selection?.conversation || []).filter((m) => m.staged);
    if (!staged.length) return;
    staged.forEach((_, idx) => {
      const delayMs = 2000 + idx * 1000;
      // eslint-disable-next-line @lwc/lwc/no-async-operation
      const tid = setTimeout(() => {
        this.revealedStagedCount = idx + 1;
      }, delayMs);
      this._stagedTimeouts.push(tid);
    });
  }

  _suggestedChannel(selection) {
    const c = selection?.actionChannel;
    if (c === "Call") return "call";
    if (c === "LinkedIn") return "linkedin";
    if (c === "SMS") return "sms";
    if (c === "Messages") return "messages";
    if (c === "WhatsApp") return "whatsapp";
    return "email";
  }

  get hasSelection() {
    return !!(this._selection && this._selection.name);
  }

  get leadName() {
    return this._selection?.name || "";
  }

  get recipientEmail() {
    return toEmail(this.leadName);
  }

  get recipientInitials() {
    const n = this.leadName;
    if (!n) return "";
    const parts = n.trim().split(/\s+/);
    return (
      (parts[0]?.[0] || "") +
      (parts.length > 1 ? parts[parts.length - 1][0] : "")
    ).toUpperCase();
  }

  get suggestedChannel() {
    return this._suggestedChannel(this._selection);
  }

  get suggestedLabel() {
    const c = this._selection?.cadence;
    if (c?.recurring) return "Suggested · recurring send";
    if (c?.step && c?.totalSteps)
      return `Suggested · Step ${c.step} of ${c.totalSteps}`;
    return "Suggested";
  }

  get channelOptions() {
    const list = ["email", "call", "linkedin"];
    return list.map((key) => {
      const meta = CHANNEL_META[key];
      const isActive = this.activeChannel === key;
      const isSuggested = this.suggestedChannel === key;
      return {
        key,
        label: meta.label,
        icon: meta.icon,
        isSuggested,
        className: isActive
          ? "ct-channel-chip ct-channel-chip-active"
          : "ct-channel-chip",
        ariaSelected: isActive ? "true" : "false"
      };
    });
  }

  get channelSelectOptions() {
    const list = ["email", "call", "linkedin", "sms", "messages", "whatsapp"];
    const suggested = this.suggestedChannel;
    return list.map((key) => {
      const meta = CHANNEL_META[key];
      const isSuggested = suggested === key;
      return {
        value: key,
        label: isSuggested ? `${meta.label} (suggested)` : meta.label
      };
    });
  }

  handleChannelChange(event) {
    const key = event.detail?.value ?? event.target?.value;
    if (!key || key === this.activeChannel) return;
    this.activeChannel = key;
    this._userOverrodeChannel = key !== this.suggestedChannel;
  }

  get decoratedMessages() {
    const all = this._selection?.conversation || [];
    let stagedSeen = 0;
    const raw = all.filter((m) => {
      if (!m.staged) return true;
      stagedSeen += 1;
      return stagedSeen <= this.revealedStagedCount;
    });
    if (this._pendingSentMessage) raw.push(this._pendingSentMessage);
    return raw.map((m) => {
      const meta = CHANNEL_META[m.channel] || CHANNEL_META.email;
      const isCall = m.channel === "call";
      const isInbound = m.direction === "inbound";
      const isAgent = !!m.agentAuthor;
      const expanded = !!this.expandedMessageIds[m.id];
      const bodyText = m.body || "";
      const collapsible = bodyText.length > 260 && !isCall;
      const preview =
        collapsible && !expanded ? bodyText.slice(0, 240) + "…" : bodyText;
      const summaryItems = Array.isArray(m.summary)
        ? m.summary.map((t, i) => ({ id: `${m.id}-s${i}`, text: t }))
        : [];
      const bubbleBase = isInbound
        ? "ct-bubble ct-bubble-inbound"
        : "ct-bubble ct-bubble-outbound";
      return {
        ...m,
        channelLabel: meta.label,
        channelIcon: meta.icon,
        isCall,
        isInbound,
        isAgent,
        rowClass: [
          "ct-message",
          isCall
            ? "ct-message-event"
            : isInbound
              ? "ct-message-inbound"
              : "ct-message-outbound"
        ].join(" "),
        bubbleClass: isAgent ? `${bubbleBase} ct-bubble-agent` : bubbleBase,
        previewText: preview,
        collapsible,
        isExpanded: expanded,
        toggleLabel: expanded ? "Show less" : "Show more",
        summaryItems,
        hasSummary: summaryItems.length > 0,
        outcomeClass:
          m.outcome === "Voicemail"
            ? "ct-event-outcome ct-event-outcome-muted"
            : "ct-event-outcome"
      };
    });
  }

  get isLiveEscalation() {
    return !!this._selection?.escalation;
  }

  get escalationBadgeLabel() {
    return this.chatEnded ? "Call Ended" : "Active";
  }

  get escalationBadgeClass() {
    return this.chatEnded
      ? "ct-live-badge ct-live-badge-ended"
      : "ct-live-badge";
  }

  get escalationBadgeIcon() {
    return this.chatEnded ? "utility:end_call" : "utility:record";
  }

  handleEndChat() {
    this.chatEnded = true;
  }

  get hasMessages() {
    return (
      (this._selection?.conversation || []).length > 0 ||
      !!this._pendingSentMessage
    );
  }

  get draft() {
    const id = this._selection?.id;
    return (id && CONTENT[id]) || GENERIC_CONTENT;
  }

  get draftSubject() {
    return this.draft.subject;
  }

  get draftParagraphs() {
    const first = this.leadName.split(/\s+/)[0] || "";
    return (this.draft.paragraphs || []).map((text, idx) => ({
      id: `p${idx}`,
      text: text.replace(/\{\{FirstName\}\}/g, first)
    }));
  }

  get draftBodyText() {
    const first = this.leadName.split(/\s+/)[0] || "";
    const greeting = first ? `Hi ${first},\n\n` : "";
    const body = (this.draft.paragraphs || [])
      .map((t) => t.replace(/\{\{FirstName\}\}/g, first))
      .join("\n\n");
    return greeting + body;
  }

  get composerBodyText() {
    return this.sentConfirmation ? "" : this.draftBodyText;
  }

  get composerSubject() {
    return this.sentConfirmation ? "" : this.draftSubject;
  }

  get composerCallSubject() {
    return this.sentConfirmation ? "" : this.callSubjectValue;
  }

  get cadenceMeta() {
    const c = this._selection?.cadence;
    if (!c) return "";
    if (c.recurring) return `Recurring send · ${c.name}`;
    if (c.step && c.totalSteps)
      return `Step ${c.step} of ${c.totalSteps} · ${c.name}`;
    return c.name || "";
  }

  get isComposerEmail() {
    return this.activeChannel === "email";
  }
  get isComposerCall() {
    return this.activeChannel === "call";
  }
  get isComposerLinkedIn() {
    return this.activeChannel === "linkedin";
  }
  get isComposerShortMessage() {
    return ["sms", "messages", "whatsapp"].includes(this.activeChannel);
  }

  get shortMessageLabel() {
    return CHANNEL_META[this.activeChannel]?.label || "";
  }

  get composerPlaceholder() {
    if (this.isComposerLinkedIn) return `Message ${this.leadName} on LinkedIn…`;
    if (this.isComposerShortMessage)
      return `Message ${this.leadName} on ${this.shortMessageLabel}…`;
    return "";
  }

  get callSubjectValue() {
    return `Called ${this.leadName}`;
  }

  get hasAgentDrafted() {
    return !!this._selection?.agentDrafted;
  }

  get showAgenticBadge() {
    return this.isComposerEmail && !!this._selection?.agentDrafted;
  }

  handleChannel(event) {
    const key = event.currentTarget.dataset.channel;
    if (!key || key === this.activeChannel) return;
    this.activeChannel = key;
    this._userOverrodeChannel = key !== this.suggestedChannel;
  }

  handleToggleMessage(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    this.expandedMessageIds = {
      ...this.expandedMessageIds,
      [id]: !this.expandedMessageIds[id]
    };
  }

  handleToggleHistory() {
    this.historyExpanded = !this.historyExpanded;
  }

  get conversationSummary() {
    if (!this.isPlistVersion) return "";
    const messages = this._selection?.conversation || [];
    if (messages.length === 0)
      return "No prior messages — this will be the first touch";

    const emailCount = messages.filter((m) => m.channel === "email").length;
    const callCount = messages.filter((m) => m.channel === "call").length;
    const linkedinCount = messages.filter(
      (m) => m.channel === "linkedin"
    ).length;

    const parts = [];
    if (emailCount > 0)
      parts.push(`${emailCount} email${emailCount > 1 ? "s" : ""}`);
    if (callCount > 0)
      parts.push(`${callCount} call${callCount > 1 ? "s" : ""}`);
    if (linkedinCount > 0)
      parts.push(
        `${linkedinCount} LinkedIn message${linkedinCount > 1 ? "s" : ""}`
      );

    const channelSummary = parts.join(" • ");
    const lastMessage = messages[messages.length - 1];
    const lastTouchText = lastMessage
      ? ` • Last: ${lastMessage.timestamp}`
      : "";

    return channelSummary + lastTouchText;
  }

  get lastMessageChannel() {
    const messages = this._selection?.conversation || [];
    if (messages.length === 0) return "email";
    const last = messages[messages.length - 1];
    return last?.channel || "email";
  }

  get lastMessageIcon() {
    const meta = CHANNEL_META[this.lastMessageChannel] || CHANNEL_META.email;
    return meta.icon;
  }

  handleReprompt() {
    this.aiPopoverOpen = false;
    this.dispatchEvent(
      new CustomEvent("reprompt", {
        detail: { channel: this.activeChannel }
      })
    );
  }

  handleToggleAiPopover() {
    this.aiPopoverOpen = !this.aiPopoverOpen;
  }

  handleCloseAiPopover() {
    this.aiPopoverOpen = false;
  }

  get aiPopoverExpanded() {
    return this.aiPopoverOpen ? "true" : "false";
  }

  get aiPopoverTitle() {
    const ch = this.activeChannel;
    if (ch === "linkedin") return "LinkedIn message based on";
    if (ch === "sms" || ch === "whatsapp") return "Message based on";
    if (ch === "call") return "Call prep based on";
    return "Email based on";
  }

  get aiReasons() {
    const sel = this._selection || {};
    const company = sel.company || "the company";
    // const title = sel.title || 'their role';
    const signal =
      Array.isArray(sel.signals) && sel.signals.length
        ? sel.signals[0].label || sel.signals[0].kind || "Recent engagement"
        : sel.whyNow?.text || sel.whyNow || "Recent engagement activity";
    const signalDetail =
      Array.isArray(sel.signals) && sel.signals.length
        ? sel.signals[0].detail || sel.signals[0].ageLabel || ""
        : "";
    const signalValue = signalDetail ? `${signal} (${signalDetail})` : signal;

    return [
      { id: "r1", label: "Lead record fields", value: `Name, Title, Company` },
      { id: "r2", label: "Signal", value: signalValue },
      {
        id: "r3",
        label: "External data",
        value: `${company} recent news, LinkedIn`
      }
    ];
  }

  handleSeeMore() {
    this.dispatchEvent(
      new CustomEvent("aiprovenance", {
        detail: { selection: this._selection }
      })
    );
  }

  handleSend() {
    this.dispatchEvent(
      new CustomEvent("send", {
        detail: {
          mode: this.activeChannel,
          recipient: this.leadName,
          callOutcome: this.isComposerCall ? this.callOutcome : undefined
        }
      })
    );
    this._pendingSentMessage = this.buildPendingSentMessage();
    this.startSentCountdown();
  }

  buildPendingSentMessage() {
    const channel = this.activeChannel;
    const isEmail = channel === "email";
    const isCall = channel === "call";
    const subject = isEmail
      ? this.draftSubject
      : isCall
        ? this.callSubjectValue
        : undefined;
    const body = isCall ? "Outbound call logged." : this.draftBodyText;
    return {
      id: `pending-${Date.now()}`,
      channel,
      direction: "outbound",
      from: "You",
      timestamp: "Just now",
      subject,
      body
    };
  }

  get countdownStyle() {
    return `width: ${this.countdownProgress}%`;
  }

  get sentChannelLabel() {
    return CHANNEL_META[this.activeChannel]?.label || "message";
  }

  startSentCountdown() {
    this.cancelCountdown();
    this.sentConfirmation = true;
    this.countdownProgress = 100;
    this._countdownStart = Date.now();
    const DURATION_MS = 5000;
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this._countdownInterval = setInterval(() => {
      const elapsed = Date.now() - this._countdownStart;
      const remaining = Math.max(0, DURATION_MS - elapsed);
      this.countdownProgress = (remaining / DURATION_MS) * 100;
      if (remaining <= 0) {
        this.advanceToNext();
      }
    }, 50);
  }

  cancelCountdown() {
    if (this._countdownInterval) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }
  }

  handleUndo() {
    this.cancelCountdown();
    this.sentConfirmation = false;
    this._pendingSentMessage = null;
    this.callOutcome = null;
  }

  handleCallOutcome(event) {
    this.callOutcome = event.currentTarget.dataset.outcome;
  }

  get callOutcomeOptions() {
    const selected = this.callOutcome;
    return [
      { key: "connected", label: "Connected" },
      { key: "voicemail", label: "Left Voicemail" },
      { key: "no-answer", label: "No Answer" }
    ].map((o) => ({
      ...o,
      variant: selected === o.key ? "brand" : "neutral",
      className:
        selected === o.key
          ? "ct-result-btn ct-result-btn-selected"
          : "ct-result-btn"
    }));
  }

  get primaryCtaLabel() {
    return this.isComposerCall ? "Save" : "Send";
  }

  get showScheduleButton() {
    return !this.isComposerCall;
  }

  handleNextTask() {
    this.advanceToNext();
  }

  advanceToNext() {
    this.cancelCountdown();
    this.sentConfirmation = false;
    this.dispatchEvent(
      new CustomEvent("advancenext", {
        detail: { currentId: this._selection?.id }
      })
    );
  }
}
