export type SlackVariant = 'engagement' | 'july-september' | 'vision';

export type NotificationUseCaseId =
  | 'live_handoff'
  | 'single_email_escalation'
  | 'async_batch'
  | 'batched_escalations'
  | 'broadcast_escalation'
  | 'nearing_sla'
  | 'meeting_booked'
  | 'hot_qualified_lead'
  | 'new_customer_reply'
  | 'call_cadence_step';

export type PayloadDesignId =
  | 'escalation_primary'
  | 'escalation_handled'
  | 'approval_review'
  | 'summary_signal';

export type EscalationState = 'active' | 'passed' | 'claimed' | 'expired';
export type EscalationAction = 'pass' | 'claim' | 'expire';

interface SecretMenuItemDefinition {
  id: NotificationUseCaseId;
  labelKey: string;
  labelFallback: string;
}

interface SecretMenuSectionDefinition {
  id: 'buyer' | 'hunter';
  titleKey: string;
  titleFallback: string;
  itemIds: NotificationUseCaseId[];
}

interface UseCaseMapping {
  id: NotificationUseCaseId;
  designId: PayloadDesignId;
  notification: {
    titleKey: string;
    titleFallback: string;
    bodyKey: string;
    bodyFallback: string;
    defaultTargetChannelId: string;
    targetByVariant?: Partial<Record<SlackVariant, string>>;
  };
}

interface EscalationPrimaryContent {
  headline: string;
  session: string;
  topic: string;
  sentiment: string;
  summaryBody: string;
  summaryBullets: [string, string, string];
  claimLabel: string;
  passLabel: string;
  expireLabel: string;
}

export const SECRET_MENU_ITEMS: Record<NotificationUseCaseId, SecretMenuItemDefinition> = {
  live_handoff: { id: 'live_handoff', labelKey: 'website.secret.buyer.live', labelFallback: 'Live Escalation' },
  single_email_escalation: { id: 'single_email_escalation', labelKey: 'website.secret.buyer.singleEmail', labelFallback: 'Email Escalation' },
  async_batch: { id: 'async_batch', labelKey: 'website.secret.buyer.async', labelFallback: 'Batched Email Escalation' },
  batched_escalations: { id: 'batched_escalations', labelKey: 'website.secret.buyer.batched', labelFallback: 'Batched Escalations' },
  broadcast_escalation: { id: 'broadcast_escalation', labelKey: 'website.secret.buyer.broadcast', labelFallback: 'Broadcast Escalation' },
  nearing_sla: { id: 'nearing_sla', labelKey: 'website.secret.buyer.sla', labelFallback: 'Nearing SLA' },
  meeting_booked: { id: 'meeting_booked', labelKey: 'website.secret.buyer.meetingBooked', labelFallback: 'Meeting Booked' },
  hot_qualified_lead: { id: 'hot_qualified_lead', labelKey: 'website.secret.buyer.hotLead', labelFallback: 'Hot Qualified Lead' },
  new_customer_reply: { id: 'new_customer_reply', labelKey: 'website.secret.hunter.newReply', labelFallback: 'New customer reply' },
  call_cadence_step: { id: 'call_cadence_step', labelKey: 'website.secret.hunter.callCadence', labelFallback: 'Call Cadence Step' },
};

export const SECRET_MENU_SECTIONS: SecretMenuSectionDefinition[] = [
  {
    id: 'buyer',
    titleKey: 'website.secret.header.buyer',
    titleFallback: 'Buyer Engagement Agent',
    itemIds: ['live_handoff', 'single_email_escalation', 'async_batch', 'broadcast_escalation', 'nearing_sla', 'meeting_booked', 'hot_qualified_lead'],
  },
  {
    id: 'hunter',
    titleKey: 'website.secret.header.hunter',
    titleFallback: 'Hunter Agent',
    itemIds: ['new_customer_reply', 'call_cadence_step'],
  },
];

export const USE_CASE_MAPPINGS: Record<NotificationUseCaseId, UseCaseMapping> = {
  live_handoff: {
    id: 'live_handoff',
    designId: 'escalation_primary',
    notification: {
      titleKey: 'website.notification.live.title',
      titleFallback: 'Lead escalated to human handoff',
      bodyKey: 'website.notification.live.body',
      bodyFallback: 'Jordan Miller requested a human quote. Open my-lead-escalations.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  single_email_escalation: {
    id: 'single_email_escalation',
    designId: 'escalation_primary',
    notification: {
      titleKey: 'website.notification.singleEmail.title',
      titleFallback: 'Single email escalation requires response',
      bodyKey: 'website.notification.singleEmail.body',
      bodyFallback: 'One high-intent email reply needs seller action. Open my-lead-escalations.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  async_batch: {
    id: 'async_batch',
    designId: 'escalation_primary',
    notification: {
      titleKey: 'website.notification.async.title',
      titleFallback: 'Async notification batch ready',
      bodyKey: 'website.notification.async.body',
      bodyFallback: 'There are 2 new campaign replies escalated for seller review.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  batched_escalations: {
    id: 'batched_escalations',
    designId: 'summary_signal',
    notification: {
      titleKey: 'website.notification.batched.title',
      titleFallback: 'Batched escalations ready for review',
      bodyKey: 'website.notification.batched.body',
      bodyFallback: '2 escalated email replies were grouped into a single approval batch for faster triage.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  broadcast_escalation: {
    id: 'broadcast_escalation',
    designId: 'escalation_primary',
    notification: {
      titleKey: 'website.notification.broadcast.title',
      titleFallback: 'Breakglass broadcast escalation triggered',
      bodyKey: 'website.notification.broadcast.body',
      bodyFallback: '@here A high-priority escalation was broadcast to available reps for immediate pickup.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  nearing_sla: {
    id: 'nearing_sla',
    designId: 'escalation_handled',
    notification: {
      titleKey: 'website.notification.sla.title',
      titleFallback: 'Escalation nearing SLA breach',
      bodyKey: 'website.notification.sla.body',
      bodyFallback: 'A high-priority escalation is approaching SLA and needs seller action now.',
      defaultTargetChannelId: 'sf-lead-escalations',
    },
  },
  meeting_booked: {
    id: 'meeting_booked',
    designId: 'escalation_handled',
    notification: {
      titleKey: 'website.notification.meeting.title',
      titleFallback: 'New meeting booked',
      bodyKey: 'website.notification.meeting.body',
      bodyFallback: 'A qualified buyer booked a meeting from your latest campaign.',
      defaultTargetChannelId: 'app-salesforce',
    },
  },
  hot_qualified_lead: {
    id: 'hot_qualified_lead',
    designId: 'escalation_handled',
    notification: {
      titleKey: 'website.notification.hotLead.title',
      titleFallback: 'Hot qualified lead',
      bodyKey: 'website.notification.hotLead.body',
      bodyFallback: 'A high-intent lead crossed qualification threshold and needs seller follow-up.',
      defaultTargetChannelId: 'app-salesforce',
    },
  },
  new_customer_reply: {
    id: 'new_customer_reply',
    designId: 'approval_review',
    notification: {
      titleKey: 'website.notification.hunterReply.title',
      titleFallback: 'Hunter Agent: new customer reply',
      bodyKey: 'website.notification.hunterReply.body',
      bodyFallback: 'A target account replied and is requesting next-step details.',
      defaultTargetChannelId: 'sf-lead-feed',
      targetByVariant: {
        'july-september': 'app-salesforce',
      },
    },
  },
  call_cadence_step: {
    id: 'call_cadence_step',
    designId: 'approval_review',
    notification: {
      titleKey: 'website.notification.callCadence.title',
      titleFallback: 'Call cadence step due',
      bodyKey: 'website.notification.callCadence.body',
      bodyFallback: 'Hunter Agent is ready for the next call step — review and approve the outreach.',
      defaultTargetChannelId: 'app-salesforce',
    },
  },
};

export function resolveUseCaseNotification(
  useCaseId: NotificationUseCaseId,
  slackVariant: SlackVariant,
  content: (key: string, fallback: string) => string
) {
  const mapping = USE_CASE_MAPPINGS[useCaseId];
  return {
    useCaseId,
    designId: mapping.designId,
    title: content(mapping.notification.titleKey, mapping.notification.titleFallback),
    body: content(mapping.notification.bodyKey, mapping.notification.bodyFallback),
    targetChannelId:
      mapping.notification.targetByVariant?.[slackVariant] ?? mapping.notification.defaultTargetChannelId,
  };
}

export function resolveEscalationPrimaryContent(
  useCaseId: NotificationUseCaseId | null | undefined,
  content: (key: string, fallback: string) => string
): EscalationPrimaryContent {
  const sourceUseCase =
    useCaseId && ['live_handoff', 'single_email_escalation', 'async_batch', 'batched_escalations', 'broadcast_escalation', 'nearing_sla'].includes(useCaseId)
      ? useCaseId
      : 'live_handoff';

  const base = `useCase.${sourceUseCase}.escalation`;
  return {
    headline: content(`${base}.headline`, 'Accept Web Chat in 60 Seconds'),
    session: content(`${base}.session`, '7m'),
    topic: content(`${base}.topic`, 'Pricing'),
    sentiment: content(`${base}.sentiment`, 'Frustrated [1]'),
    summaryBody: content(
      `${base}.summary.body`,
      'Jordan (VP) is evaluating a team of 50 at a non-profit. Interested in discounts for December.'
    ),
    summaryBullets: [
      content(`${base}.summary.b1`, 'Clicked Security 2.0 3x today'),
      content(`${base}.summary.b2`, 'Explicitly asked for a "human quote." [2]'),
      content(`${base}.summary.b3`, 'Agent last mentioned they will check for support'),
    ],
    claimLabel: content(`${base}.actions.claim`, 'Claim'),
    passLabel: content(`${base}.actions.pass`, 'Pass'),
    expireLabel: content(`${base}.actions.expire`, '40 secs'),
  };
}

export const ESCALATION_ACTION_TRANSITIONS: Record<EscalationAction, EscalationState> = {
  pass: 'passed',
  claim: 'claimed',
  expire: 'expired',
};

export const ESCALATION_STATE_TO_DESIGN: Record<EscalationState, PayloadDesignId> = {
  active: 'escalation_primary',
  passed: 'escalation_handled',
  claimed: 'escalation_handled',
  expired: 'escalation_handled',
};

export const ESCALATION_HANDLED_COPY: Record<Exclude<EscalationState, 'active'>, { title: string; blurb: string; status: string }> = {
  passed: {
    title: 'Passed Webchat Escalation',
    blurb: 'This conversation was passed to another queue. See thread for details.',
    status: 'Passed',
  },
  claimed: {
    title: 'Claimed Webchat Escalation',
    blurb: 'This conversation was claimed by Tanya and routed to Salesforce. See thread for details.',
    status: 'Claimed',
  },
  expired: {
    title: 'Lead Canceled Before Acceptance',
    blurb: 'The lead triggered escalation but left the conversation before a rep could accept.',
    status: 'Lead Canceled',
  },
};

export const SALESFORCE_APP_USE_CASES: NotificationUseCaseId[] = ['meeting_booked', 'hot_qualified_lead'];
