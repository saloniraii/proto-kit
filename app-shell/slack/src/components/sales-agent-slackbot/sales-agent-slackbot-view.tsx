/**
 * SalesAgentSlackbotView
 *
 * Conversational interface for Sales Agent via Slackbot.
 * Supports: finding prospects, assigning agents, reviewing drafts, bulk approvals.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { ViewHeader } from '../view-header/view-header';
import { MessageInput } from '../message-input/message-input';
import { TypingIndicator } from '../typing-indicator/typing-indicator';
import { AgentProgressCard, BotMessage, UserMessage } from '../slackbot-blocks/slackbot-blocks';
import { ProspectList, DraftReviewCard, BulkDraftReview, DraftedEmailPreviewCard, ProspectTable, EmailReviewTable } from '../slackbot-blocks/sales-agent-blocks';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import { useContentEditor } from '../../contexts/ContentEditorContext';
import { findProspects, generateOutreachEmail, parseApprovalIntent, type GeneratedProspect } from '../../services/sales-agent-ai';
import type { ChatMessage } from '../../services/slackbot-api';
import styles from './sales-agent-slackbot-view.module.css';

interface Message {
  id: string;
  type: 'user' | 'bot' | 'prospect-list' | 'draft-review' | 'bulk-draft-review' | 'draft-email-preview' | 'prospect-table' | 'email-review-table';
  text?: string;
  timestamp: string;
  data?: any;
}

// ─── Headless flow data (mirrors the ChatGPT / Teams prototype) ──────────────

const HEADLESS_PROSPECTS = [
  { name: 'Mark Jameson', company: 'Fastsigns', industry: 'Signage & Printing' },
  { name: 'Priya Raman', company: 'Northwind Logistics', industry: 'Freight & Supply Chain' },
  { name: 'Diego Alvarez', company: 'Brightline Health', industry: 'Healthcare Technology' },
  { name: 'Sara Whitfield', company: 'Cobalt Financial', industry: 'Financial Services' },
  { name: 'Tomas Becker', company: 'Greenfield Robotics', industry: 'Industrial Automation' },
];

const HEADLESS_EMAIL_ROWS = [
  {
    id: 'e1',
    prospect: 'Mark Jameson',
    email:
      'Hi Mark, thanks again for your interest in streamlining the signage workflow at Fastsigns. I pulled together a quick recap of the pricing and implementation plan we discussed, plus a couple of rollout options that could fit your timeline. Would a short call next week work to walk through the details and answer any questions from your team?',
  },
  {
    id: 'e2',
    prospect: 'Priya Raman',
    email:
      'Hi Priya, following up on the supply-chain automation deck you shared internally at Northwind Logistics. I put together multi-site rollout pricing and a phased plan so you can see how it scales across locations. Happy to grab 20 minutes to align on next steps and bring in anyone else who should weigh in.',
  },
  {
    id: 'e3',
    prospect: 'Diego Alvarez',
    email:
      "Hi Diego, as requested, here's a short HIPAA and security overview for Brightline Health, along with how we handle compliance during onboarding. I also included a summary you can forward to your IT director. Let me know if a quick technical review before procurement would be helpful.",
  },
];

const HEADLESS_FIRST_PREFILL = 'Find me prospects based on website pricing requests this week';

type HeadlessStep = 'idle' | 'awaiting_action' | 'awaiting_series' | 'awaiting_cadence' | 'done';

interface PendingDraft {
  id: string;
  leadId: string;
  leadName: string;
  leadCompany: string;
  subject: string;
  body: string;
}

interface AgentProgressState {
  phase: 'thinking' | 'reasoning' | 'planning';
  title: string;
  detail: string;
}

type AgentType = 'customer_engagement' | 'hunter';

interface PendingCadenceIntent {
  agentType: AgentType;
  scope: 'all' | 'single';
  prospect?: GeneratedProspect;
}

interface DraftReplyTrigger {
  id: string;
}

interface MeetingPrepTrigger {
  id: string;
  useCaseId: 'meeting_booked' | 'hot_qualified_lead';
}

interface SalesAgentSlackbotViewProps {
  draftReplyTrigger?: DraftReplyTrigger | null;
  meetingPrepTrigger?: MeetingPrepTrigger | null;
  slackVariant?: 'engagement' | 'july-september' | 'vision';
}

const CADENCE_OPTIONS = [
  'Daily at 9:00 AM',
  'Every weekday at 10:00 AM',
  'Mon/Wed/Fri at 2:00 PM',
] as const;

function detectAgentType(text: string): AgentType | null {
  if (text.includes('customer engagement') || text.includes('engagement agent')) {
    return 'customer_engagement';
  }
  if (text.includes('hunter')) {
    return 'hunter';
  }
  return null;
}

function includesCadence(text: string) {
  return text.includes('cadence') || text.includes('schedule') || text.includes('recurring');
}

export function SalesAgentSlackbotView({ draftReplyTrigger, meetingPrepTrigger, slackVariant = 'engagement' }: SalesAgentSlackbotViewProps) {
  const isHeadless = slackVariant === 'engagement';
  const { content } = useContentEditor();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [pendingProspects, setPendingProspects] = useState<GeneratedProspect[]>([]);
  const [pendingDrafts, setPendingDrafts] = useState<PendingDraft[]>([]);
  const [approvedDraftIds, setApprovedDraftIds] = useState<string[]>([]);
  const [agentProgress, setAgentProgress] = useState<AgentProgressState | null>(null);
  const [pendingCadenceIntent, setPendingCadenceIntent] = useState<PendingCadenceIntent | null>(null);
  const [headlessStep, setHeadlessStep] = useState<HeadlessStep>('idle');
  const [approvedEmailIds, setApprovedEmailIds] = useState<string[]>([]);
  const [composerPrefill, setComposerPrefill] = useState<{ value: string; key: number }>({ value: '', key: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const consumedDraftTriggerRef = useRef<string | null>(null);
  const consumedMeetingPrepTriggerRef = useRef<string | null>(null);

  const { addLead, assignAgentToLead } = useSalesAgent();
  const assignmentGuidanceMessage = content(
    'salesAgent.assign.guidance',
    "In Slackbot, you can assign prospects to one of two agent types:\n" +
      "• Customer Engagement Agent: autonomously engages the prospect, qualifies intent, and tries to book a meeting on your behalf.\n" +
      "• Hunter Agent: drafts outreach emails for your review and approval before send.\n\n" +
      "Hunter can also run on a cadence, so Slackbot will regularly ask you to review and approve queued drafts.\n\n" +
      "You can assign individually, or say 'assign all to customer engagement' or 'assign all to hunter'."
  );
  const assignmentAmbiguousMessage = content(
    'salesAgent.assign.ambiguous',
    "I can assign these prospects in two ways:\n" +
      "• Customer Engagement Agent: autonomously qualifies and tries to book meetings for you.\n" +
      "• Hunter Agent: drafts outreach emails for your review and approval before send.\n\n" +
      'Which one should I use?'
  );
  const runProgressSequence = useCallback(async (steps: AgentProgressState[]) => {
    for (const step of steps) {
      setAgentProgress(step);
      await new Promise((resolve) => {
        setTimeout(resolve, 1000);
      });
    }
  }, []);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const prefillComposer = useCallback((value: string) => {
    setComposerPrefill((prev) => ({ value, key: prev.key + 1 }));
  }, []);

  // Initial greeting - only add once
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      addBotMessage("How can I help you?");
      if (isHeadless) {
        // Prime the composer with the opening request — the user just hits send.
        prefillComposer(HEADLESS_FIRST_PREFILL);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function formatTime(date: Date) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function addUserMessage(text: string) {
    const msg: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      text,
      timestamp: formatTime(new Date()),
    };
    setMessages(prev => [...prev, msg]);
    setChatHistory(prev => [...prev, { role: 'user', content: text }]);
  }

  const addBotMessage = useCallback((text: string, data?: any) => {
    const msg: Message = {
      id: `bot-${Date.now()}`,
      type: 'bot',
      text,
      timestamp: formatTime(new Date()),
      data,
    };
    setMessages(prev => [...prev, msg]);
    setChatHistory(prev => [...prev, { role: 'assistant', content: text }]);
  }, []);

  function addProspectList(prospects: GeneratedProspect[]) {
    const msg: Message = {
      id: `prospects-${Date.now()}`,
      type: 'prospect-list',
      timestamp: formatTime(new Date()),
      data: { prospects },
    };
    setMessages(prev => [...prev, msg]);
  }

  function addProspectTable() {
    const msg: Message = {
      id: `prospect-table-${Date.now()}`,
      type: 'prospect-table',
      timestamp: formatTime(new Date()),
    };
    setMessages((prev) => [...prev, msg]);
  }

  function addEmailReviewTable() {
    const msg: Message = {
      id: `email-review-${Date.now()}`,
      type: 'email-review-table',
      timestamp: formatTime(new Date()),
    };
    setMessages((prev) => [...prev, msg]);
  }

  function addDraftReviews(drafts: PendingDraft[]) {
    const msg: Message = {
      id: `drafts-${Date.now()}`,
      type: 'bulk-draft-review',
      timestamp: formatTime(new Date()),
      data: { drafts },
    };
    setMessages(prev => [...prev, msg]);
  }

  function addDraftEmailPreview() {
    const msg: Message = {
      id: `draft-email-${Date.now()}`,
      type: 'draft-email-preview',
      timestamp: formatTime(new Date()),
      data: {
        subject: 'Luna Labs follow-up',
        senderName: 'Zoe Maxwell',
        message:
          "Hi Carmen, I noticed you were looking at our Luna product pages today. I'd love to know what specific challenges you're trying to solve right now so I can share the most relevant resources.\nBest,\nZoe Maxwell",
        footer: `Details as of today at ${formatTime(new Date())}`,
      },
    };
    setMessages((prev) => [...prev, msg]);
  }

  const runDraftReplyFlow = useCallback(async () => {
    setIsTyping(true);
    await runProgressSequence([
      {
        phase: 'thinking',
        title: 'Gathering lead context from feed',
        detail: 'Reviewing recent escalation activity, page intent signals, and prior outreach history.',
      },
      {
        phase: 'reasoning',
        title: 'Reasoning over message personalization',
        detail: 'Tailoring tone and content based on recent buyer behavior and likely objections.',
      },
      {
        phase: 'planning',
        title: 'Planning draft response payload',
        detail: 'Preparing a seller-ready draft email card for quick review in Slackbot.',
      },
    ]);
    setIsTyping(false);
    setAgentProgress(null);
    addBotMessage(
      "I can! I’ll use data stored in your Salesforce org plus your Slack activity to determine who’s showing buying intent.\n\nHere’s a drafted email I can send to this prospect. I customized it for this lead."
    );
    addDraftEmailPreview();
  }, [addBotMessage, runProgressSequence]);

  const runMeetingPrepFlow = useCallback(async (useCaseId: 'meeting_booked' | 'hot_qualified_lead') => {
    setIsTyping(true);
    await runProgressSequence([
      {
        phase: 'thinking',
        title: 'Collecting account and conversation context',
        detail: 'Compiling meeting signals, prior interactions, and buyer notes from the Salesforce app thread.',
      },
      {
        phase: 'reasoning',
        title: 'Reasoning through stakeholder priorities',
        detail: 'Identifying likely objections, decision criteria, and conversation pivots to improve call control.',
      },
      {
        phase: 'planning',
        title: 'Planning a structured meeting narrative',
        detail: 'Generating a concise prep summary with opening talk track, risks, and a close plan.',
      },
    ]);
    setIsTyping(false);
    setAgentProgress(null);

    if (useCaseId === 'meeting_booked') {
      addBotMessage(
        "Meeting prep summary ready.\n\n" +
        "1) Recommended opener\n" +
        "Start by confirming Jordan's business objective in their own language (consistency across seller workflows), then anchor the call around outcomes and implementation confidence.\n\n" +
        "2) What matters most to this buyer\n" +
        "Jordan is asking for packaging clarity, rollout timing realism, and confidence in onboarding/support. Keep answers concrete and avoid generic platform overviews.\n\n" +
        "3) Risks to handle early\n" +
        "Potential hesitation around cross-team adoption and change management. Address this with a phased activation model and explicit enablement milestones.\n\n" +
        "4) Suggested agenda flow\n" +
        "Outcome alignment (3 min) -> current-state constraints (5 min) -> recommended package path (7 min) -> implementation and success plan (8 min) -> commercial next steps (5 min).\n\n" +
        "5) Strong close\n" +
        "Propose a decision-ready follow-up: send tailored package recommendation + timeline assumptions + onboarding owners within 24 hours."
      );
      return;
    }

    addBotMessage(
      "Meeting prep summary ready.\n\n" +
      "1) Recommended opener\n" +
      "Acknowledge Jordan's urgency and frame the conversation around reducing decision risk while accelerating time to value.\n\n" +
      "2) What matters most to this buyer\n" +
      "They want clear next steps, practical rollout expectations, and confidence that internal stakeholders can align quickly on the recommended path.\n\n" +
      "3) Risks to handle early\n" +
      "Risk of momentum loss if proposal is too broad. Keep the recommendation narrow, sequenced, and tied to measurable outcomes.\n\n" +
      "4) Suggested agenda flow\n" +
      "Urgency + goals (3 min) -> qualification recap (4 min) -> option comparison with tradeoffs (8 min) -> implementation and ownership plan (7 min) -> commitment and timeline (5 min).\n\n" +
      "5) Strong close\n" +
      "End with a single-path recommendation, confirm buying committee participants, and secure the next working session on calendar before ending."
    );
  }, [addBotMessage, runProgressSequence]);

  useEffect(() => {
    if (!draftReplyTrigger?.id) return;
    if (consumedDraftTriggerRef.current === draftReplyTrigger.id) return;
    consumedDraftTriggerRef.current = draftReplyTrigger.id;
    void runDraftReplyFlow();
  }, [draftReplyTrigger, runDraftReplyFlow]);

  useEffect(() => {
    if (!meetingPrepTrigger?.id) return;
    if (consumedMeetingPrepTriggerRef.current === meetingPrepTrigger.id) return;
    consumedMeetingPrepTriggerRef.current = meetingPrepTrigger.id;

    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.type === 'bot' && prev[0]?.text === 'How can I help you?') {
        return [
          {
            ...prev[0],
            text: 'Prep for meeting with Jordan Miller.',
          },
        ];
      }
      return prev;
    });
    setChatHistory((prev) => {
      if (prev.length === 1 && prev[0]?.role === 'assistant' && prev[0]?.content === 'How can I help you?') {
        return [{ role: 'assistant', content: 'Prep for meeting with Jordan Miller.' }];
      }
      return prev;
    });

    void runMeetingPrepFlow(meetingPrepTrigger.useCaseId);
  }, [meetingPrepTrigger, runMeetingPrepFlow]);

  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // Scripted headless flow — mirrors the ChatGPT / Teams prototype, rendered
  // with native Slack message + table components.
  async function handleHeadlessSend(text: string) {
    addUserMessage(text);

    if (headlessStep === 'idle') {
      setIsTyping(true);
      await runProgressSequence([
        {
          phase: 'thinking',
          title: 'Researching ideal prospects via ZoomInfo',
          detail: 'Scanning recent website pricing requests and matching them against your ICP and firmographic filters.',
        },
        {
          phase: 'reasoning',
          title: 'Looking at demographic and ICP data',
          detail: 'Comparing intent, company fit, and recency to rank the highest-fit prospects from ZoomInfo and Salesforce.',
        },
        {
          phase: 'planning',
          title: 'Assembling your prospect list',
          detail: 'Preparing a prioritized list so you can decide how to take action next.',
        },
      ]);
      setIsTyping(false);
      setAgentProgress(null);
      addBotMessage(`I found ${HEADLESS_PROSPECTS.length} prospects based on your criteria. Data provided by ZoomInfo and Salesforce.`);
      addProspectTable();
      addBotMessage('How would you like to take action on these prospects?');
      setHeadlessStep('awaiting_action');
      prefillComposer('reach out to them');
      return;
    }

    if (headlessStep === 'awaiting_action') {
      setIsTyping(true);
      await pause(800);
      setIsTyping(false);
      addBotMessage(
        'No problem. Would you like me to do it for you and pass off the prospect once I book a meeting with them, or set a series of touchpoints and have you review them each time?'
      );
      setHeadlessStep('awaiting_series');
      prefillComposer("let's set a series so I can test how well you can create emails first");
      return;
    }

    if (headlessStep === 'awaiting_series') {
      setIsTyping(true);
      await pause(800);
      setIsTyping(false);
      addBotMessage(
        "You got it. I'll start with a common series of emails and nudges if they don't reply. Let me know if you have a specific cadence in mind."
      );
      setHeadlessStep('awaiting_cadence');
      prefillComposer('sounds good');
      return;
    }

    if (headlessStep === 'awaiting_cadence') {
      setIsTyping(true);
      await runProgressSequence([
        {
          phase: 'reasoning',
          title: 'Drafting the first email for each prospect',
          detail: 'Personalizing the opener using their intent signals, company context, and recent activity.',
        },
        {
          phase: 'planning',
          title: 'Preparing your review queue',
          detail: 'Assembling drafts so you can approve, regenerate, or send them all at once.',
        },
      ]);
      setIsTyping(false);
      setAgentProgress(null);
      addBotMessage("You got it. Here's pre-drafted messages for you to review.");
      addEmailReviewTable();
      setHeadlessStep('done');
      return;
    }

    // done — light conversational fallback
    setIsTyping(true);
    await pause(700);
    setIsTyping(false);
    addBotMessage(
      "You're all set — I'll send the approved emails and nudge anyone who doesn't reply. Let me know if you'd like to adjust the sequence or add more prospects."
    );
  }

  async function handleSend(text: string) {
    if (isHeadless) {
      await handleHeadlessSend(text);
      return;
    }

    addUserMessage(text);
    setIsTyping(true);

    const lowerText = text.toLowerCase();

    try {
      if (pendingCadenceIntent) {
        const selectedCadence = CADENCE_OPTIONS.find((option) => lowerText.includes(option.toLowerCase()));
        const cadenceLabel = selectedCadence ?? text.trim();

        if (pendingCadenceIntent.scope === 'all') {
          await handleAssignAll(pendingCadenceIntent.agentType, cadenceLabel);
        } else if (pendingCadenceIntent.prospect) {
          await handleAssignProspect(pendingCadenceIntent.prospect, pendingCadenceIntent.agentType, cadenceLabel);
        }

        setPendingCadenceIntent(null);
        return;
      }

      // Pattern 1: Find prospects
      if (lowerText.includes('find') || lowerText.includes('search') || lowerText.includes('prospect')) {
        await runProgressSequence([
          {
            phase: 'thinking',
            title: 'Searching Slack files and messages',
            detail:
              "Checking recent mentions, engagement signals, and follow-ups across your sales channels to build a high-fit prospect list.",
          },
          {
            phase: 'reasoning',
            title: 'Reasoning over qualification signals',
            detail:
              'Comparing intent, recency, and fit to identify which prospects are most likely to convert right now.',
          },
          {
            phase: 'planning',
            title: 'Planning recommended actions',
            detail:
              'Preparing the next best actions in Slackbot so you can assign the right prospects to the right agent workflow.',
          },
        ]);
        const { prospects } = await findProspects(text, chatHistory);
        setPendingProspects(prospects);
        setIsTyping(false);
        setAgentProgress(null);

        addBotMessage(`I found ${prospects.length} prospects matching your criteria:`);
        addProspectList(prospects);
        addBotMessage(assignmentGuidanceMessage);
        return;
      }

      // Pattern 2: Assign agent (to specific or all)
      if (lowerText.includes('assign')) {
        await runProgressSequence([
          {
            phase: 'thinking',
            title: 'Reviewing assignment request',
            detail:
              'Confirming target prospects, assignment scope, and the requested Slackbot workflow.',
          },
          {
            phase: 'reasoning',
            title: 'Reasoning through agent fit',
            detail:
              'Evaluating whether Customer Engagement or Hunter is the better fit for each prospect and approval path.',
          },
          {
            phase: 'planning',
            title: 'Planning assignment workflow',
            detail:
              'Selecting the right agent path for each prospect and preparing the next actions Slackbot will run on your behalf.',
          },
        ]);
        if (pendingProspects.length === 0) {
          setIsTyping(false);
          setAgentProgress(null);
          addBotMessage("I don't have any prospects loaded. Try asking me to find prospects first!");
          return;
        }

        const requestedAgentType = detectAgentType(lowerText);

        if (!requestedAgentType) {
          setIsTyping(false);
          setAgentProgress(null);
          addBotMessage(assignmentAmbiguousMessage);
          return;
        }

        // Check if they want to assign all
        if (lowerText.includes('all')) {
          if (includesCadence(lowerText)) {
            setPendingCadenceIntent({ agentType: requestedAgentType, scope: 'all' });
            setIsTyping(false);
            setAgentProgress(null);
            addBotMessage(
              `Got it — assign all to ${requestedAgentType === 'hunter' ? 'Hunter Agent' : 'Customer Engagement Agent'} on a cadence.\n` +
              `Pick one of these or type your own cadence:\n` +
              `• ${CADENCE_OPTIONS[0]}\n` +
              `• ${CADENCE_OPTIONS[1]}\n` +
              `• ${CADENCE_OPTIONS[2]}`
            );
            return;
          }
          await handleAssignAll(requestedAgentType);
          return;
        }

        // Check if they mentioned a specific name
        const matchedProspect = pendingProspects.find(p =>
          lowerText.includes(p.name.toLowerCase())
        );

        if (matchedProspect) {
          if (includesCadence(lowerText)) {
            setPendingCadenceIntent({
              agentType: requestedAgentType,
              scope: 'single',
              prospect: matchedProspect,
            });
            setIsTyping(false);
            setAgentProgress(null);
            addBotMessage(
              `Got it — assign ${matchedProspect.name} to ${requestedAgentType === 'hunter' ? 'Hunter Agent' : 'Customer Engagement Agent'} on a cadence.\n` +
              `Pick one of these or type your own cadence:\n` +
              `• ${CADENCE_OPTIONS[0]}\n` +
              `• ${CADENCE_OPTIONS[1]}\n` +
              `• ${CADENCE_OPTIONS[2]}`
            );
            return;
          }
          await handleAssignProspect(matchedProspect, requestedAgentType);
        } else {
          setIsTyping(false);
          setAgentProgress(null);
          addBotMessage("Which prospect would you like to assign? You can say 'assign all' or mention a specific name.");
        }
        return;
      }

      // Pattern 3: Approval handling
      if ((lowerText.includes('approve') || lowerText.includes('send') || lowerText.includes('looks good')) && pendingDrafts.length > 0) {
        await runProgressSequence([
          {
            phase: 'thinking',
            title: 'Reviewing approval request',
            detail:
              'Reading your latest Slackbot instruction and gathering the pending drafts in scope.',
          },
          {
            phase: 'reasoning',
            title: 'Reasoning through approvals',
            detail:
              'Reviewing your approval intent and matching it to pending drafts before anything is queued to send.',
          },
          {
            phase: 'planning',
            title: 'Planning send queue changes',
            detail:
              'Preparing approval updates and sequencing which messages should be sent now versus held for review.',
          },
        ]);
        const intent = await parseApprovalIntent(text, pendingDrafts.map(d => ({ id: d.id, leadName: d.leadName })), chatHistory);

        if (intent.action === 'approve_all') {
          handleApproveAll();
          return;
        }

        if (intent.action === 'approve_one' && intent.draftId) {
          handleApproveDraft(intent.draftId);
          return;
        }

        setIsTyping(false);
        setAgentProgress(null);
        addBotMessage("Which draft would you like to approve? You can say 'approve all' or mention a specific lead name.");
        return;
      }

      // Pattern 4: Show drafts
      if ((lowerText.includes('show') || lowerText.includes('see')) && lowerText.includes('draft')) {
        setIsTyping(false);
        setAgentProgress(null);
        if (pendingDrafts.length > 0) {
          addBotMessage("Here are the pending drafts:");
          addDraftReviews(pendingDrafts);
        } else {
          addBotMessage("There are no pending drafts right now. Assign some prospects to the agent first!");
        }
        return;
      }

      // Default: conversational response
      setIsTyping(false);
      setAgentProgress(null);
      addBotMessage(
        "I can help you in Slackbot:\n" +
        "• Find prospects (e.g., 'find VPs in SaaS companies')\n" +
        "• Assign prospects to agent workflows\n" +
        "• Review and approve drafts (e.g., 'show me the drafts' or 'approve all')\n\n" +
        `${assignmentGuidanceMessage}`
      );

    } catch (error) {
      console.error('Error handling message:', error);
      setIsTyping(false);
      setAgentProgress(null);
      addBotMessage("Sorry, I encountered an error. Please try again.");
    }
  }

  async function handleAssignProspect(prospect: GeneratedProspect, agentType: AgentType, cadence?: string) {
    // Add lead to state
    const lead = addLead({
      name: prospect.name,
      company: prospect.company,
      title: prospect.title,
      email: prospect.email,
      status: 'unassigned',
      owner: 'You',
    });

    // Assign to agent workflow
    assignAgentToLead(lead.id, agentType === 'hunter' ? 'wf-hunter' : 'wf-customer-engagement');

    if (agentType === 'customer_engagement') {
      setIsTyping(false);
      setAgentProgress(null);
      addBotMessage(
        `Done — ${prospect.name} is now assigned to Customer Engagement Agent${cadence ? ` on cadence (${cadence})` : ''}. ` +
        `I’ll autonomously qualify intent and try to book a meeting on your behalf.`
      );
      return;
    }

    addBotMessage(
      `Got it! I’m assigning ${prospect.name} to Hunter Agent${cadence ? ` on cadence (${cadence})` : ''}. ` +
      `I’ll draft outreach and ask you to review/approve before send.`
    );

    // Generate draft email
    const email = await generateOutreachEmail(
      prospect.name,
      prospect.company,
      prospect.title || 'Decision Maker',
      undefined,
      chatHistory
    );

    const draft: PendingDraft = {
      id: `draft-${Date.now()}`,
      leadId: lead.id,
      leadName: prospect.name,
      leadCompany: prospect.company,
      subject: email.subject,
      body: email.body,
    };

    setPendingDrafts(prev => [...prev, draft]);
    setIsTyping(false);
    setAgentProgress(null);

    addBotMessage(`I've drafted an outreach email for ${prospect.name}. Here it is:`);
    addDraftReview(draft);
  }

  async function handleAssignAll(agentType: AgentType, cadence?: string) {
    addBotMessage(
      `Assigning all ${pendingProspects.length} prospects to ` +
      `${agentType === 'hunter' ? 'Hunter Agent' : 'Customer Engagement Agent'}` +
      `${cadence ? ` on cadence (${cadence})` : ''}...`
    );

    const newDrafts: PendingDraft[] = [];

    for (const prospect of pendingProspects) {
      const lead = addLead({
        name: prospect.name,
        company: prospect.company,
        title: prospect.title,
        email: prospect.email,
        status: 'unassigned',
        owner: 'You',
      });

      assignAgentToLead(lead.id, agentType === 'hunter' ? 'wf-hunter' : 'wf-customer-engagement');

      if (agentType === 'customer_engagement') {
        continue;
      }

      const email = await generateOutreachEmail(
        prospect.name,
        prospect.company,
        prospect.title || 'Decision Maker'
      );

      newDrafts.push({
        id: `draft-${Date.now()}-${lead.id}`,
        leadId: lead.id,
        leadName: prospect.name,
        leadCompany: prospect.company,
        subject: email.subject,
        body: email.body,
      });
    }

    setPendingDrafts(prev => [...prev, ...newDrafts]);
    setPendingProspects([]);
    setIsTyping(false);
    setAgentProgress(null);

    if (agentType === 'customer_engagement') {
      addBotMessage(
        `Done — all prospects are assigned to Customer Engagement Agent${cadence ? ` on cadence (${cadence})` : ''}. ` +
        `I’ll autonomously qualify and work to book meetings on your behalf.`
      );
      return;
    }

    addBotMessage(`Done! I've created ${newDrafts.length} outreach drafts. Here they are:`);
    addDraftReviews(newDrafts);
    addBotMessage(
      `You can review them individually, or say 'approve all' to send them out.` +
      (cadence ? ` I’ll keep queuing new drafts on ${cadence} and ask for approval each cycle.` : '')
    );
  }

  function addDraftReview(draft: PendingDraft) {
    const msg: Message = {
      id: `draft-${Date.now()}`,
      type: 'draft-review',
      timestamp: formatTime(new Date()),
      data: { draft },
    };
    setMessages(prev => [...prev, msg]);
  }

  function handleApproveDraft(draftId: string) {
    setApprovedDraftIds(prev => [...prev, draftId]);
    const draft = pendingDrafts.find(d => d.id === draftId);
    setIsTyping(false);
    setAgentProgress(null);
    if (draft) {
      addBotMessage(`✓ Approved and queued to send to ${draft.leadName}!`);
    }
  }

  function handleApproveAll() {
    const unapprovedDrafts = pendingDrafts.filter(d => !approvedDraftIds.includes(d.id));
    setApprovedDraftIds(prev => [...prev, ...unapprovedDrafts.map(d => d.id)]);
    setIsTyping(false);
    setAgentProgress(null);
    addBotMessage(`✓ Approved all ${unapprovedDrafts.length} drafts! They're queued to send.`);
  }

  function handleApproveEmail(id: string) {
    setApprovedEmailIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function handleApproveAllEmails() {
    setApprovedEmailIds(HEADLESS_EMAIL_ROWS.map((r) => r.id));
    addBotMessage(`✓ Approved all ${HEADLESS_EMAIL_ROWS.length} emails — they're queued to send. I'll let you know as prospects reply.`);
  }

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Slackbot" avatarSrc="images/avatar-apps/Slackbot.png" />

      <div className={styles.contentArea}>
        <div ref={scrollRef} className={styles.scrollArea}>
          <div className={styles.feedSpacer} />

          {messages.map(msg => {
            if (msg.type === 'user') {
              return (
                <UserMessage
                  key={msg.id}
                  name="Carmen Vega"
                  avatarSrc="images/avatar-photo/Carmen Vega.png"
                  text={msg.text!}
                  timestamp={msg.timestamp}
                />
              );
            }

            if (msg.type === 'bot') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp}>
                  <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{msg.text}</p>
                </BotMessage>
              );
            }

            if (msg.type === 'prospect-list') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <ProspectList
                    prospects={msg.data.prospects}
                    onAssign={(index) => {
                      void handleAssignProspect(msg.data.prospects[index], 'hunter');
                    }}
                    onAssignAll={() => {
                      void handleAssignAll('hunter');
                    }}
                  />
                </BotMessage>
              );
            }

            if (msg.type === 'draft-review') {
              const draft = msg.data.draft;
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <DraftReviewCard
                    leadName={draft.leadName}
                    leadCompany={draft.leadCompany}
                    subject={draft.subject}
                    body={draft.body}
                    status={approvedDraftIds.includes(draft.id) ? 'approved' : 'pending'}
                    onApprove={() => handleApproveDraft(draft.id)}
                  />
                </BotMessage>
              );
            }

            if (msg.type === 'bulk-draft-review') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <BulkDraftReview
                    drafts={msg.data.drafts}
                    approvedIds={approvedDraftIds}
                    onApproveAll={handleApproveAll}
                    onApproveIndividual={handleApproveDraft}
                  />
                </BotMessage>
              );
            }

            if (msg.type === 'prospect-table') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <ProspectTable rows={HEADLESS_PROSPECTS} />
                </BotMessage>
              );
            }

            if (msg.type === 'email-review-table') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <EmailReviewTable
                    rows={HEADLESS_EMAIL_ROWS}
                    approvedIds={approvedEmailIds}
                    onApprove={handleApproveEmail}
                    onRegenerate={() => { /* demo: regenerate is a no-op */ }}
                    onApproveAll={handleApproveAllEmails}
                  />
                </BotMessage>
              );
            }

            if (msg.type === 'draft-email-preview') {
              return (
                <BotMessage key={msg.id} timestamp={msg.timestamp} showAuthor={false}>
                  <DraftedEmailPreviewCard
                    subject={msg.data.subject}
                    senderName={msg.data.senderName}
                    message={msg.data.message}
                    footer={msg.data.footer}
                  />
                </BotMessage>
              );
            }

            return null;
          })}

          {isTyping && (
            <BotMessage timestamp={formatTime(new Date())}>
              {agentProgress ? (
                <AgentProgressCard
                  phase={agentProgress.phase}
                  title={agentProgress.title}
                  detail={agentProgress.detail}
                />
              ) : (
                <TypingIndicator />
              )}
            </BotMessage>
          )}
        </div>

        <div className={styles.composer}>
          <MessageInput
            placeholder="Message Slackbot"
            onSend={handleSend}
            prefillValue={composerPrefill.value}
            prefillKey={composerPrefill.key}
          />
        </div>
      </div>
    </div>
  );
}

