/**
 * SlackbotConversationView Organism
 *
 * Drives the Steel Thread v2 onboarding flow:
 *  - Welcome screen (centered) with Lead preview + 3 path CTAs
 *  - Once any path is picked, transitions to a conversation feed where
 *    bot turns are appended one at a time. Each turn may render text, quick
 *    replies, action buttons, and rich blocks (Sales Tracker, Account
 *    Brief, Email Draft, etc.).
 *
 * This is purely a clickable demo — all responses are scripted and stored
 * in TURNS below. State is the array of turns the user has unlocked plus
 * the answers they've chosen. No backend, no real CRM.
 */

import { useState, useEffect, useRef, type ReactNode, type ChangeEvent } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import ChannelTabBar from '@slack/components/channel-tab-bar/channel-tab-bar';
import { AppAvatarHeader } from '@slack/components/app-avatar-header/app-avatar-header';
import { PromptWell } from '@slack/components/prompt-well/prompt-well';
import { MessageInput } from '@slack/components/message-input/message-input';
import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';
import { IconButton } from '@lib/slack-kit/icon-button/icon-button';
import styles from './slackbot-conversation-view.module.css';
import { LeadEntity, WorkObjectEntity } from '@slack/components/work-object-entity/work-object-entity';
import {
  BotMessage,
  UserMessage,
  QuickReplies,
  ActionButtons,
  SalesTracker,
  AccountList,
  AccountBrief,
  EmailDraft,
  type PipelineLead,
  type AccountSummary,
} from '@slack/components/slackbot-blocks/slackbot-blocks';
import {
  askSlackbotAgent,
  isAgentConfigured,
  type SlackbotMessage,
} from '../../lib/slackbot-agent/slackbot-agent';

// ─── Types ──────────────────────────────────────────────────────────────────

interface SlackbotConversationViewProps {
  onLeadClick?: () => void; // retained for callers; lead card removed from greeting
}

type Choice = { id: string; label: string };

/**
 * A "turn" is one bot message in the feed. It can carry text, an inline
 * block (like Sales Tracker), and optional interactive controls. Once the
 * user picks a control, we record their selection and advance the script.
 */
interface BotTurn {
  id: string;
  /** Render the body of the message — text + any rich blocks. */
  body: (ctx: TurnContext) => ReactNode;
  /** Quick reply chips (rounded pills). */
  quickReplies?: Choice[];
  /** Action buttons (filled rectangle CTAs). Variant defaults to primary. */
  actions?: (Choice & { variant?: 'primary' | 'secondary' })[];
  /** Optional input prompt — when set, the next user composer message
   *  becomes the answer rather than free chat. */
  input?: { placeholder: string; field: string };
  /** Branch logic — given the user's answer, return the next turn id(s). */
  next?: (answer: AnswerEvent, ctx: TurnContext) => string[] | undefined;
  /** If set, automatically advance after `autoAdvanceMs` to these turns. */
  autoAdvanceTo?: string[];
  autoAdvanceMs?: number;
  /** Hide the author header (chains the message visually with the prior). */
  chained?: boolean;
}

type AnswerEvent =
  | { type: 'choice'; id: string; label: string }
  | { type: 'input'; field: string; value: string };

interface TurnContext {
  answers: Record<string, string>;
  goTo: (ids: string[]) => void;
  /** Add the user's typed-in lead/account data into the user-created list. */
  addUserLead: (lead: PipelineLead) => void;
  addUserAccount: (account: AccountSummary) => void;
  userLeads: PipelineLead[];
  userAccounts: AccountSummary[];
  /** Set of every bot turn id rendered so far — powers the Progress canvas. */
  visitedTurns: Set<string>;
  /** Switch the Slackbot header to the Progress/canvas tab. */
  openCanvas: () => void;
  /** Mutate a single answer live (used by interactive turn bodies like the branding picker). */
  setAnswer: (key: string, value: string) => void;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const SAMPLE_PIPELINE: PipelineLead[] = [
  { name: 'Carmen Vega', company: 'Acme Inc', stage: 'New', nextStep: 'Send intro email' },
  { name: 'Alex Rivera', company: 'Acme Corp', stage: 'Contacted', nextStep: 'Send proposal' },
  { name: 'Priya Nair', company: 'Globex Inc', stage: 'New', nextStep: 'Intro call' },
  { name: 'James Wu', company: 'Initech', stage: 'Qualified', nextStep: 'Demo scheduled' },
  { name: 'Maria Santos', company: 'Umbrella Ltd', stage: 'Contacted', nextStep: 'Follow up' },
  { name: 'David Kim', company: 'Cyberdyne', stage: 'New', nextStep: 'Research' },
];

const SAMPLE_ACCOUNTS: AccountSummary[] = [
  { name: 'Acme Corp', industry: 'FinTech', arrPotential: '$2M', contacts: 3 },
  { name: 'Globex Inc', industry: 'SaaS', arrPotential: '$1.5M', contacts: 2 },
  { name: 'Initech', industry: 'Healthcare', arrPotential: '$800K', contacts: 5 },
];

const INDUSTRY_RECOMMENDATIONS: Record<string, string[]> = {
  FinTech: [
    'Compliance-friendly sales stages',
    'Mid-Market focused Lead scoring',
    'AI email templates for regulated outreach',
  ],
  SaaS: [
    'Trial-to-paid conversion pipeline',
    'PLG signal-driven Lead scoring',
    'Self-serve onboarding email templates',
  ],
  Healthcare: [
    'HIPAA-aware sales stages',
    'Provider/payer Lead scoring split',
    'Clinical-friendly email templates',
  ],
  Retail: [
    'Seasonal pipeline cadence',
    'Buyer persona Lead scoring',
    'Promotional outreach templates',
  ],
  Other: [
    'Standard B2B sales stages',
    'Generic ICP scoring model',
    'AI-powered email templates',
  ],
};

// ─── Welcome screen prompts ─────────────────────────────────────────────────

const PATH_PROMPTS = [
  {
    id: 'path:business',
    icon: 'sf-account' as const,
    iconColor: 'rgb(var(--dt_color-plt-flamingo-60))',
    title: 'Tell me about your business',
    subtitle: 'Personalize your setup',
  },
  {
    id: 'path:pipeline',
    icon: 'sf-lead' as const,
    iconColor: 'rgb(var(--dt_color-plt-ocean-60))',
    title: 'Build your pipeline',
    subtitle: 'Add leads & start tracking',
  },
  {
    id: 'path:accounts',
    icon: 'sf-opportunity' as const,
    iconColor: 'rgb(var(--dt_color-plt-sunflower-60))',
    title: 'Research your accounts',
    subtitle: 'Generate an Account Brief',
  },
  {
    id: 'path:fs-setup',
    icon: 'sf-record-list' as const,
    iconColor: 'rgb(var(--dt_color-plt-jade-60))',
    title: 'Set up Field Service',
    subtitle: 'Design Work Types & Territories',
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// ─── Turn Script ────────────────────────────────────────────────────────────
//
// Each entry is a turn keyed by id. The flow is:
//   path:* -> intro turn for that path
//   business:* -> Q&A flow
//   pipeline:* -> LoE branches + guided tour
//   accounts:* -> LoE branches + Account Brief + Email Draft

const TURNS: Record<string, BotTurn> = {
  // ─── PATH 1: Tell me about your business ──────────────────────────────────
  'business:intro': {
    id: 'business:intro',
    body: () => (
      <p style={{ margin: 0 }}>
        Awesome — let's get to know your business so I can tailor your CRM. A few quick questions.
      </p>
    ),
    autoAdvanceTo: ['business:industry'],
    autoAdvanceMs: 600,
  },
  'business:industry': {
    id: 'business:industry',
    body: () => <p style={{ margin: 0 }}>What industry are you in?</p>,
    quickReplies: [
      { id: 'FinTech', label: 'FinTech' },
      { id: 'SaaS', label: 'SaaS' },
      { id: 'Healthcare', label: 'Healthcare' },
      { id: 'Retail', label: 'Retail' },
      { id: 'Other', label: 'Other' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers.industry = a.label;
      return ['business:size'];
    },
  },
  'business:size': {
    id: 'business:size',
    body: () => <p style={{ margin: 0 }}>How many employees does your company have?</p>,
    quickReplies: [
      { id: '1-10', label: '1–10' },
      { id: '11-50', label: '11–50' },
      { id: '51-200', label: '51–200' },
      { id: '200+', label: '200+' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers.size = a.label;
      return ['business:icp'];
    },
  },
  'business:icp': {
    id: 'business:icp',
    body: () => <p style={{ margin: 0 }}>Who is your ideal customer?</p>,
    quickReplies: [
      { id: 'SMB', label: 'SMB' },
      { id: 'Mid-Market', label: 'Mid-Market' },
      { id: 'Enterprise', label: 'Enterprise' },
      { id: 'Consumers', label: 'Consumers' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers.icp = a.label;
      return ['business:summary'];
    },
  },
  'business:summary': {
    id: 'business:summary',
    body: ({ answers }) => {
      const recs =
        INDUSTRY_RECOMMENDATIONS[answers.industry || 'Other'] ||
        INDUSTRY_RECOMMENDATIONS.Other;
      return (
        <>
          <p style={{ margin: 0 }}>Here's what I learned about your business:</p>
          <div
            style={{
              backgroundColor: 'var(--dt_color-constants-white)',
              border: '1px solid var(--dt_color-otl-ter)',
              borderRadius: '10px',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              maxWidth: '420px',
            }}
          >
            <SummaryRow label="Industry" value={answers.industry || '—'} />
            <SummaryRow label="Team size" value={answers.size || '—'} />
            <SummaryRow label="ICP" value={answers.icp || '—'} />
          </div>
          <p style={{ margin: 0 }}>
            Based on this, I recommend:
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {recs.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p style={{ margin: 0 }}>Ready to build your pipeline?</p>
        </>
      );
    },
    actions: [
      { id: 'go-pipeline', label: '→ Build my pipeline', variant: 'primary' },
      { id: 'go-accounts', label: 'Research accounts instead', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'go-pipeline') return ['pipeline:intro'];
      if (a.id === 'go-accounts') return ['accounts:intro'];
      return undefined;
    },
  },

  // ─── PATH 2: Build your pipeline ──────────────────────────────────────────
  'pipeline:intro': {
    id: 'pipeline:intro',
    body: () => (
      <p style={{ margin: 0 }}>
        One of the core benefits of Slack CRM is having all your leads in one place. How would you
        like to get started?
      </p>
    ),
    actions: [
      { id: 'use-sample', label: 'Use the sample lead', variant: 'primary' },
      { id: 'create-manual', label: 'Create a new lead', variant: 'secondary' },
      { id: 'csv', label: 'Upload a CSV', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'use-sample') return ['pipeline:sample'];
      if (a.id === 'create-manual') return ['pipeline:manual-name'];
      if (a.id === 'csv') return ['pipeline:csv'];
      return undefined;
    },
  },
  'pipeline:sample': {
    id: 'pipeline:sample',
    body: ({ userLeads }) => {
      const leads = [...userLeads.length ? userLeads : [], ...SAMPLE_PIPELINE].slice(0, 5);
      return (
        <>
          <p style={{ margin: 0 }}>
            Perfect — your sample lead is already in your <strong>Sales Tracker</strong>. Here's
            your pipeline so far:
          </p>
          <SalesTracker leads={leads} />
          <p style={{ margin: 0 }}>
            This is your home base for managing deals — move leads through stages, log activities,
            and get AI suggestions right here. Want a quick guided tour?
          </p>
        </>
      );
    },
    actions: [
      { id: 'tour-yes', label: 'Yes, show me around', variant: 'primary' },
      { id: 'tour-no', label: "No, I'm good", variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'tour-yes') return ['pipeline:tour-1'];
      return ['pipeline:done'];
    },
  },
  'pipeline:manual-name': {
    id: 'pipeline:manual-name',
    body: () => (
      <p style={{ margin: 0 }}>Let's create your first lead. What's their full name?</p>
    ),
    input: { placeholder: 'e.g. Jane Smith', field: 'lead.name' },
    next: () => ['pipeline:manual-company'],
  },
  'pipeline:manual-company': {
    id: 'pipeline:manual-company',
    body: () => <p style={{ margin: 0 }}>Got it. What company are they at?</p>,
    input: { placeholder: 'e.g. Acme Corp', field: 'lead.company' },
    next: () => ['pipeline:manual-email'],
  },
  'pipeline:manual-email': {
    id: 'pipeline:manual-email',
    body: () => <p style={{ margin: 0 }}>What's their email?</p>,
    input: { placeholder: 'e.g. jane@acme.com', field: 'lead.email' },
    next: () => ['pipeline:manual-stage'],
  },
  'pipeline:manual-stage': {
    id: 'pipeline:manual-stage',
    body: () => <p style={{ margin: 0 }}>And what stage are they in?</p>,
    quickReplies: [
      { id: 'New', label: 'New' },
      { id: 'Contacted', label: 'Contacted' },
      { id: 'Qualified', label: 'Qualified' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') {
        ctx.answers['lead.stage'] = a.label;
        const stage = a.label as PipelineLead['stage'];
        ctx.addUserLead({
          name: ctx.answers['lead.name'] || 'New Lead',
          company: ctx.answers['lead.company'] || 'Unknown',
          stage,
          nextStep: stage === 'Qualified' ? 'Schedule demo' : 'Intro call',
        });
      }
      return ['pipeline:manual-confirm'];
    },
  },
  'pipeline:manual-confirm': {
    id: 'pipeline:manual-confirm',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>Lead created — nice work.</p>
        <LeadEntity
          name={answers['lead.name'] || 'New Lead'}
          company={answers['lead.company'] || 'Unknown'}
          status={answers['lead.stage'] || 'New'}
          statusColor="rgb(var(--dt_color-plt-ocean-50))"
          fields={[
            { label: 'Email', value: answers['lead.email'] || '—' },
            { label: 'Company', value: answers['lead.company'] || '—' },
            { label: 'Owner', value: 'You' },
          ]}
        />
      </>
    ),
    autoAdvanceTo: ['pipeline:sample'],
    autoAdvanceMs: 800,
  },
  'pipeline:csv': {
    id: 'pipeline:csv',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          Drag and drop your CSV here in Slack and I'll import it automatically.
        </p>
        <div
          style={{
            border: '2px dashed var(--dt_color-otl-sec)',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'var(--dt_color-surf-hgl-1)',
            color: 'var(--dt_color-content-sec)',
            fontSize: '13px',
            maxWidth: '420px',
          }}
        >
          📄 leads.csv — drag & drop or click to browse
        </div>
      </>
    ),
    actions: [{ id: 'simulate', label: 'Simulate upload', variant: 'primary' }],
    next: () => ['pipeline:csv-success'],
  },
  'pipeline:csv-success': {
    id: 'pipeline:csv-success',
    body: () => (
      <>
        <p style={{ margin: 0 }}>✅ 12 leads imported successfully. Here's a preview:</p>
        <SalesTracker leads={SAMPLE_PIPELINE.slice(0, 5)} />
        <p style={{ margin: 0 }}>Want a quick guided tour of your Sales Tracker?</p>
      </>
    ),
    actions: [
      { id: 'tour-yes', label: 'Yes, show me around', variant: 'primary' },
      { id: 'tour-no', label: "No, I'm good", variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'tour-yes') return ['pipeline:tour-1'];
      return ['pipeline:done'];
    },
  },
  'pipeline:tour-1': {
    id: 'pipeline:tour-1',
    body: () => (
      <p style={{ margin: 0 }}>
        <strong>1 / 3 — Pipeline view.</strong> Each column represents a stage in your sales
        process. Drag leads between stages to move them along.
      </p>
    ),
    actions: [{ id: 'next', label: 'Next →', variant: 'primary' }],
    next: () => ['pipeline:tour-2'],
  },
  'pipeline:tour-2': {
    id: 'pipeline:tour-2',
    body: () => (
      <p style={{ margin: 0 }}>
        <strong>2 / 3 — Lead detail.</strong> Click any lead to see details, log a call, or send an
        email — all without leaving Slack.
      </p>
    ),
    actions: [{ id: 'next', label: 'Next →', variant: 'primary' }],
    next: () => ['pipeline:tour-3'],
  },
  'pipeline:tour-3': {
    id: 'pipeline:tour-3',
    body: () => (
      <p style={{ margin: 0 }}>
        <strong>3 / 3 — AI suggestions.</strong> I'll surface recommended next actions
        automatically. You're all set! 🎉
      </p>
    ),
    actions: [
      { id: 'go-accounts', label: 'Research accounts next', variant: 'primary' },
      { id: 'done', label: 'Done', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'go-accounts') return ['accounts:intro'];
      return ['pipeline:done'];
    },
  },
  'pipeline:done': {
    id: 'pipeline:done',
    body: () => (
      <p style={{ margin: 0 }}>
        Sounds good — your pipeline is ready whenever you are. Let me know if you'd like to research
        an account or build a meeting brief next.
      </p>
    ),
  },

  // ─── PATH 3: Research your accounts ───────────────────────────────────────
  'accounts:intro': {
    id: 'accounts:intro',
    body: () => (
      <p style={{ margin: 0 }}>Let's get your target accounts set up. How would you like to start?</p>
    ),
    actions: [
      { id: 'sample', label: 'Create a sample account', variant: 'primary' },
      { id: 'manual', label: 'Tell me about an account', variant: 'secondary' },
      { id: 'csv', label: 'Upload a CSV', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'sample') return ['accounts:sample'];
      if (a.id === 'manual') return ['accounts:manual-name'];
      if (a.id === 'csv') return ['accounts:csv'];
      return undefined;
    },
  },
  'accounts:sample': {
    id: 'accounts:sample',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          Done — I've created an account for your company. Here are your top target accounts based
          on your profile:
        </p>
        <AccountList accounts={SAMPLE_ACCOUNTS} />
        <p style={{ margin: 0 }}>
          Want me to generate a full <strong>Account Brief</strong> for Acme Corp? I'll research
          their business, identify decision-makers, and surface talking points for your first
          meeting.
        </p>
      </>
    ),
    actions: [{ id: 'brief', label: 'Yes, generate Account Brief', variant: 'primary' }],
    next: () => ['accounts:researching'],
  },
  'accounts:manual-name': {
    id: 'accounts:manual-name',
    body: () => <p style={{ margin: 0 }}>Got it. What's the company name?</p>,
    input: { placeholder: 'e.g. Acme Corp', field: 'account.name' },
    next: () => ['accounts:manual-industry'],
  },
  'accounts:manual-industry': {
    id: 'accounts:manual-industry',
    body: () => <p style={{ margin: 0 }}>What industry are they in?</p>,
    quickReplies: [
      { id: 'FinTech', label: 'FinTech' },
      { id: 'SaaS', label: 'SaaS' },
      { id: 'Healthcare', label: 'Healthcare' },
      { id: 'Retail', label: 'Retail' },
      { id: 'Other', label: 'Other' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') {
        ctx.answers['account.industry'] = a.label;
        ctx.addUserAccount({
          name: ctx.answers['account.name'] || 'New Account',
          industry: a.label,
          arrPotential: '$1M',
          contacts: 2,
        });
      }
      return ['accounts:sample'];
    },
  },
  'accounts:csv': {
    id: 'accounts:csv',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          Drag and drop your CSV of accounts and I'll import it automatically.
        </p>
        <div
          style={{
            border: '2px dashed var(--dt_color-otl-sec)',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'var(--dt_color-surf-hgl-1)',
            color: 'var(--dt_color-content-sec)',
            fontSize: '13px',
            maxWidth: '420px',
          }}
        >
          📄 accounts.csv — drag & drop or click to browse
        </div>
      </>
    ),
    actions: [{ id: 'simulate', label: 'Simulate upload', variant: 'primary' }],
    next: () => ['accounts:csv-success'],
  },
  'accounts:csv-success': {
    id: 'accounts:csv-success',
    body: () => (
      <>
        <p style={{ margin: 0 }}>✅ 8 accounts imported successfully.</p>
        <AccountList accounts={SAMPLE_ACCOUNTS} />
      </>
    ),
    autoAdvanceTo: ['accounts:offer-brief'],
    autoAdvanceMs: 700,
  },
  'accounts:offer-brief': {
    id: 'accounts:offer-brief',
    body: () => (
      <p style={{ margin: 0 }}>
        Want me to generate a full <strong>Account Brief</strong> for Acme Corp?
      </p>
    ),
    actions: [{ id: 'brief', label: 'Yes, generate Account Brief', variant: 'primary' }],
    next: () => ['accounts:researching'],
  },
  'accounts:researching': {
    id: 'accounts:researching',
    body: () => (
      <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--dt_color-content-sec)' }}>
        Researching Acme Corp… 🔍
      </p>
    ),
    autoAdvanceTo: ['accounts:brief'],
    autoAdvanceMs: 1500,
  },
  'accounts:brief': {
    id: 'accounts:brief',
    body: ({ answers }) => {
      const industry = answers.industry || 'FinTech';
      return (
        <>
          <AccountBrief
            accountName="Acme Corp"
            sections={[
              {
                heading: 'Company overview',
                body: 'Series B FinTech company with ~200 employees focused on B2B payments infrastructure. HQ: San Francisco, CA.',
              },
              {
                heading: "Why they're a good fit",
                body: (
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>Matches your ICP ({industry}, Mid-Market)</li>
                    <li>Currently using a competitor CRM (HubSpot)</li>
                    <li>Recent funding round suggests growth investment ahead</li>
                  </ul>
                ),
              },
              {
                heading: 'Key decision makers',
                body: (
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>Jane Smith — VP of Sales</li>
                    <li>Marcus Lee — CTO</li>
                  </ul>
                ),
              },
              {
                heading: 'Recommended talking points',
                body: (
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>"We can migrate your HubSpot data in under 48 hours"</li>
                    <li>"Our {industry} sales stage templates are built for compliance-heavy deals"</li>
                  </ul>
                ),
              },
            ]}
          />
          <p style={{ margin: 0 }}>
            I found key contacts at Acme Corp. Want me to draft an outreach email for Jane Smith?
          </p>
        </>
      );
    },
    actions: [
      { id: 'draft', label: 'Yes, draft the email', variant: 'primary' },
      { id: 'later', label: 'Not yet', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'draft') return ['accounts:email'];
      return ['accounts:done'];
    },
  },
  'accounts:email': {
    id: 'accounts:email',
    body: ({ goTo }) => (
      <>
        <p style={{ margin: 0 }}>Here's a draft outreach email:</p>
        <EmailDraftWrapper onSent={() => goTo(['accounts:email-sent'])} />
      </>
    ),
  },
  'accounts:email-sent': {
    id: 'accounts:email-sent',
    body: () => (
      <p style={{ margin: 0 }}>
        ✅ Email sent to Jane Smith. I'll let you know when she replies.
      </p>
    ),
    actions: [
      { id: 'pipeline', label: 'Build my pipeline', variant: 'primary' },
      { id: 'done', label: "I'm done for now", variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'pipeline') return ['pipeline:intro'];
      return ['accounts:done'];
    },
  },
  'accounts:done': {
    id: 'accounts:done',
    body: () => (
      <p style={{ margin: 0 }}>
        Sounds good — your accounts are ready whenever you are.
      </p>
    ),
  },

  // ─── PATH 4: Field Service Setup Agent ────────────────────────────────────
  // Implements slack-skill.md — a conversational Salesforce Field Service
  // Solution Engineer that interviews the customer and designs Work Types +
  // Service Territories, then presents tables + JSON. Nothing is deployed.
  'fs:greeting': {
    id: 'fs:greeting',
    body: ({ visitedTurns, openCanvas }) => (
      <>
        <p style={{ margin: 0 }}>
          👋 <strong>Welcome! I'm your Field Service setup partner.</strong> Tell me about your
          business and I'll design your Work Types and Service Territories for you — and explain
          every choice.
        </p>
        <FsRoadmap onOpenCanvas={openCanvas} visited={visitedTurns} />
        <p style={{ margin: 0 }}>
          First: do you have a <strong>website link or a doc</strong> (service catalog, SOPs,
          goals) to share so I can study your business? Or we can just talk it through.
        </p>
      </>
    ),
    actions: [
      { id: 'share-link', label: "I'll share a link/doc", variant: 'primary' },
      { id: 'just-talk', label: "Let's just talk", variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'share-link') return ['fs:link-prompt'];
      return ['fs:open-question'];
    },
  },
  'fs:link-prompt': {
    id: 'fs:link-prompt',
    body: () => (
      <p style={{ margin: 0 }}>
        Great — drop the URL or paste a snippet from the doc and I'll study it. What can you share?
      </p>
    ),
    input: { placeholder: 'https://cascadecomfort.example.com', field: 'fs.link' },
    next: () => ['fs:link-reflect'],
  },
  'fs:link-reflect': {
    id: 'fs:link-reflect',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          Studied {answers['fs.link'] ? <strong>{answers['fs.link']}</strong> : 'that'} — here's
          what I picked up:
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li><strong>Industry:</strong> HVAC / mechanical services (residential + light commercial)</li>
          <li><strong>Service lines:</strong> installs, tune-ups, emergency repairs, maintenance contracts</li>
          <li><strong>Footprint:</strong> a metro region with multiple crews</li>
        </ul>
        <p style={{ margin: 0 }}>
          Did I read that right? A quick "yes" or a correction is all I need — I'll skip the
          industry question either way.
        </p>
      </>
    ),
    quickReplies: [
      { id: 'yes', label: 'Yes, that fits' },
      { id: 'close', label: 'Close enough' },
      { id: 'no', label: 'Not quite' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') {
        ctx.answers['fs.industry'] = 'HVAC / mechanical services';
        ctx.answers['fs.industryConfirmed'] = a.id;
      }
      return ['fs:enable'];
    },
  },
  'fs:open-question': {
    id: 'fs:open-question',
    body: () => (
      <p style={{ margin: 0 }}>
        Sounds good. In your own words — <strong>what field service do you provide, and what's your
        main goal with Salesforce?</strong>
      </p>
    ),
    input: { placeholder: 'e.g. We run an HVAC business and want faster dispatch…', field: 'fs.pitch' },
    next: () => ['fs:q1-industry'],
  },
  'fs:enable': {
    id: 'fs:enable',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          🔧 <strong>Quick setup step first.</strong> To turn on Field Service in your org:
          <br />
          <em style={{ color: 'var(--dt_color-content-sec)' }}>
            Setup → Field Service Settings → toggle <strong>Enable Field Service</strong> ON.
          </em>
        </p>
        <p style={{ margin: 0 }}>
          This unlocks the objects we're about to design
          {answers['fs.pitch'] ? ' — the fastest path to what you described' : ''}. Do it now or
          come back to it — either's fine.
        </p>
      </>
    ),
    actions: [
      { id: 'done', label: "Done — let's design", variant: 'primary' },
      { id: 'later', label: "I'll do it later", variant: 'secondary' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.enabled'] = a.id;
      const hasIndustry = !!ctx.answers['fs.industry'];
      return [hasIndustry ? 'fs:q2-lines' : 'fs:q1-industry'];
    },
  },

  // ─── Phase 2 — Discovery Interview ────────────────────────────────────────
  'fs:q1-industry': {
    id: 'fs:q1-industry',
    body: () => (
      <FsQuestion
        progress="Question 1 of ~8"
        question="What industry are you in, and what type of field service do you run?"
        why="Industry drives the shape of your Work Types — HVAC looks nothing like telecom or medical device servicing."
        impact="I'll tailor Work Type names, durations, and skill requirements to your industry's norms."
      />
    ),
    quickReplies: [
      { id: 'HVAC', label: 'HVAC / mechanical' },
      { id: 'Electrical', label: 'Electrical' },
      { id: 'Plumbing', label: 'Plumbing' },
      { id: 'Telecom', label: 'Telecom / cable' },
      { id: 'MedDevice', label: 'Medical device' },
      { id: 'Other', label: 'Other' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.industry'] = a.label;
      return ['fs:q2-lines'];
    },
  },
  'fs:q2-lines': {
    id: 'fs:q2-lines',
    body: ({ answers }) => (
      <FsQuestion
        progress="Question 2 of ~8"
        question={`What service lines do you cover in ${answers['fs.industry'] || 'your business'}?`}
        why="Each line typically becomes its own Work Type family — I keep them distinct so scheduling and reporting stay clean."
        impact="I'll create one Work Type per line, then split further by size or tier in later questions."
      />
    ),
    quickReplies: [
      { id: 'install-maint-repair', label: 'Install + Maintenance + Repair' },
      { id: 'install-maint-repair-emergency', label: 'All three + Emergency' },
      { id: 'custom', label: 'Something else' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.lines'] = a.label;
      return ['fs:q3-size'];
    },
  },
  'fs:q3-size': {
    id: 'fs:q3-size',
    body: () => (
      <FsQuestion
        progress="Question 3 of ~8"
        question="Who do you serve — residential, commercial, or both? And are jobs generally small (a few hours) or large (a full day+)?"
        why="Job size drives duration defaults, and residential vs commercial changes SLAs and dispatching rules."
        impact="I'll split Work Types into small/large variants where the durations diverge meaningfully."
      />
    ),
    quickReplies: [
      { id: 'res-small', label: 'Residential, mostly short jobs' },
      { id: 'com-large', label: 'Commercial, mostly long jobs' },
      { id: 'both', label: 'Both, mixed sizes' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.size'] = a.label;
      return ['fs:q4-brands'];
    },
  },
  'fs:q4-brands': {
    id: 'fs:q4-brands',
    body: () => (
      <FsQuestion
        progress="Question 4 of ~8"
        question="Do you work with specific brands or equipment types that require different certifications or parts?"
        why="If brand A and brand B need different techs or parts, they shouldn't share a Work Type — otherwise scheduling picks the wrong crew."
        impact="I'll add brand-specific Work Types only when it materially changes skills or parts. A quick 'No' → I keep the design generic."
      />
    ),
    quickReplies: [
      { id: 'yes', label: 'Yes, brand-specific' },
      { id: 'no', label: 'No, generic' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.brands'] = a.id;
      return ['fs:q5-tiers'];
    },
  },
  'fs:q5-tiers': {
    id: 'fs:q5-tiers',
    body: () => (
      <FsQuestion
        progress="Question 5 of ~8"
        question="Do you offer emergency / same-day service, or are all jobs on scheduled turnarounds?"
        why="Emergency work has tight due-date offsets (hours, not days) and often needs a different crew tier."
        impact="I'll add an Emergency Work Type with a 4-hour due-date offset and mark it as priority. Say 'No' and I'll skip it."
      />
    ),
    quickReplies: [
      { id: 'emergency-yes', label: 'Yes, emergency + routine' },
      { id: 'routine-only', label: 'Routine only' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.tiers'] = a.id;
      return ['fs:q6-parts'];
    },
  },
  'fs:q6-parts': {
    id: 'fs:q6-parts',
    body: () => (
      <FsQuestion
        progress="Question 6 of ~8"
        question="Do you track parts and inventory on jobs, or just labor?"
        why="Parts tracking changes the data model — Work Types get a parts list and the tech app prompts for consumption."
        impact="Yes → I'll flag trackParts=true on the relevant Work Types and seed a starter parts list. No → labor-only, cleaner setup."
      />
    ),
    quickReplies: [
      { id: 'yes', label: 'Yes, track parts' },
      { id: 'no', label: 'No, labor only' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.parts'] = a.id;
      return ['fs:q7-territory'];
    },
  },
  'fs:q7-territory': {
    id: 'fs:q7-territory',
    body: () => (
      <FsQuestion
        progress="Question 7 of ~8"
        question="How are your teams organized — by geography, by function (install crew vs service crew), or a hybrid?"
        why="This is the single biggest lever on the territory model. Geographic → territories = places. Functional → territories = teams. Hybrid → both."
        impact="I'll build the matching territory structure. Say 'Functional', I skip the geo question next; say 'Geographic', I skip the functional-constraint question."
      />
    ),
    quickReplies: [
      { id: 'geographic', label: 'Geographic' },
      { id: 'functional', label: 'Functional' },
      { id: 'hybrid', label: 'Hybrid' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.territoryType'] = a.id;
      if (a.type === 'choice' && a.id === 'geographic') return ['fs:q8-geo'];
      if (a.type === 'choice' && a.id === 'functional') return ['fs:q9-functional'];
      return ['fs:q8-geo']; // hybrid → geo first
    },
  },
  'fs:q8-geo': {
    id: 'fs:q8-geo',
    body: () => (
      <FsQuestion
        progress="Question 8 of ~8"
        question="What geography do you cover? Cities, zip codes, states, or named regions work — the more concrete the better."
        why="Loose words like 'the Bay Area' are names, not boundaries. I need something I can encode as a territory."
        impact="I'll create one Primary territory per distinct region and note the boundary in its description."
      />
    ),
    input: { placeholder: 'e.g. Seattle, Bellevue, Tacoma metros', field: 'fs.geo' },
    next: (_, ctx) => {
      if (ctx.answers['fs.territoryType'] === 'hybrid') return ['fs:q9-functional'];
      return ['fs:phase3-intro'];
    },
  },
  'fs:q9-functional': {
    id: 'fs:q9-functional',
    body: () => (
      <FsQuestion
        progress="Question 9 of ~8"
        question="Do your functional teams have any geographic limits — or can they work anywhere?"
        why="A 'yes' means I split each functional team by region into a hybrid. A 'no' means I keep them purely functional."
        impact="Critical: a 'No' answer means I make NO changes — never merge or delete territories on a 'No'."
      />
    ),
    quickReplies: [
      { id: 'anywhere', label: 'Anywhere' },
      { id: 'by-region', label: 'Split by region' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.functionalGeo'] = a.id;
      return ['fs:phase3-intro'];
    },
  },

  // ─── Phase 3 — Basic Setup Deliverable ────────────────────────────────────
  'fs:phase3-intro': {
    id: 'fs:phase3-intro',
    body: () => (
      <p style={{ margin: 0 }}>
        Got it — designing your full Field Service basic setup now… 🔍
      </p>
    ),
    autoAdvanceTo: ['fs:basic-intro'],
    autoAdvanceMs: 1400,
  },
  'fs:basic-intro': {
    id: 'fs:basic-intro',
    body: () => (
      <p style={{ margin: 0 }}>
        ✅ Here's your basic setup — seven cards, each one a real Field Service object I'd
        provision. I'll show them one at a time so you can confirm before we move on.
      </p>
    ),
    autoAdvanceTo: ['fs:basic-worktypes'],
    autoAdvanceMs: 700,
  },
  'fs:basic-worktypes': {
    id: 'fs:basic-worktypes',
    body: ({ answers }) => {
      const design = buildFsDesign(answers);
      return (
        <>
          <p style={{ margin: 0 }}>
            <strong>1 · Work Types</strong> — the shape of every job you'll dispatch.
          </p>
          <FsWorkTypesTable workTypes={design.workTypes} hideTitle compact />
          <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
            <em>Look right? Confirm to see the next one.</em>
          </p>
        </>
      );
    },
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-skills'];
    },
  },
  'fs:basic-skills': {
    id: 'fs:basic-skills',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>2 · Skills</strong> — the certifications and abilities I'll match to each Work Type.
        </p>
        <FsSkillsCard skills={buildFsSkills(answers)} compact />
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>Look right? Confirm to see the next one.</em>
        </p>
      </>
    ),
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-inventory'];
    },
  },
  'fs:basic-inventory': {
    id: 'fs:basic-inventory',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>3 · Inventory & Products Required</strong>{' '}
          {answers['fs.parts'] === 'yes'
            ? '— parts your techs will consume on jobs.'
            : '— skipped: you said labor-only.'}
        </p>
        <FsInventoryCard trackParts={answers['fs.parts'] === 'yes'} parts={buildFsParts(answers)} compact />
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>Look right? Confirm to see the next one.</em>
        </p>
      </>
    ),
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-territories-hours'];
    },
  },
  'fs:basic-territories-hours': {
    id: 'fs:basic-territories-hours',
    body: ({ answers }) => {
      const design = buildFsDesign(answers);
      const hours = answers['fs.tiers'] === 'emergency-yes' ? '24/7 (Emergency)' : 'Mon–Fri, 8:00 AM – 6:00 PM';
      return (
        <>
          <p style={{ margin: 0 }}>
            <strong>4 · Territories & Operating Hours</strong> — where crews work and when.
          </p>
          <FsTerritoriesTable territories={design.territories} hideTitle compact />
          <FsOperatingHoursCard hours={hours} emergency={answers['fs.tiers'] === 'emergency-yes'} compact />
          <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
            <em>Look right? Confirm to see the next one.</em>
          </p>
        </>
      );
    },
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-scheduling-policies'];
    },
  },
  'fs:basic-scheduling-policies': {
    id: 'fs:basic-scheduling-policies',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>5 · Scheduling Policies</strong> — the rules dispatch uses to pick the right tech.
        </p>
        <FsSchedulingPolicyCard emergency={answers['fs.tiers'] === 'emergency-yes'} compact />
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>Look right? Confirm to see the next one.</em>
        </p>
      </>
    ),
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-resources'];
    },
  },
  'fs:basic-resources': {
    id: 'fs:basic-resources',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>6 · Service Resources</strong> — the tech + equipment records scheduling assigns
          work to.
        </p>
        <FsServiceResourcesCard
          fleetHint={answers['fs.mobile.fleet'] || answers['fs.size'] || 'Small fleet'}
          compact
        />
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>Look right? Confirm to see the next one.</em>
        </p>
      </>
    ),
    actions: [
      { id: 'confirm', label: 'Looks good → next', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-scheduler-agent'];
    },
  },
  'fs:basic-scheduler-agent': {
    id: 'fs:basic-scheduler-agent',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          <strong>7 · Scheduling Agent</strong> — Einstein-powered auto-schedule on top of your
          policies.
        </p>
        <FsSchedulingAgentCard compact />
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>That's the last one. Confirm to review key decisions.</em>
        </p>
      </>
    ),
    actions: [
      { id: 'confirm', label: 'Looks good → review', variant: 'primary' },
      { id: 'refine', label: 'Refine this', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      return a.id === 'refine' ? ['fs:refine'] : ['fs:basic-review'];
    },
  },
  'fs:basic-review': {
    id: 'fs:basic-review',
    body: ({ answers }) => {
      const design = buildFsDesign(answers);
      return (
        <>
          <p style={{ margin: 0 }}>
            <strong>Key decisions I made:</strong>
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {design.reasoning.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
            <em>Ready to set up mobile for your techs, or skip to export?</em>
          </p>
        </>
      );
    },
    actions: [
      { id: 'mobile', label: '→ Set up mobile workforce', variant: 'primary' },
      { id: 'export', label: 'Skip mobile — export JSON', variant: 'secondary' },
      { id: 'refine', label: 'Refine something', variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'mobile') return ['fs:mobile-intro'];
      if (a.id === 'export') return ['fs:export'];
      return ['fs:refine'];
    },
  },

  // ─── Optional Phase — Mobile Workforce ────────────────────────────────────
  // Only reachable if the customer opts in from fs:deliver. Never auto-runs.
  'fs:mobile-intro': {
    id: 'fs:mobile-intro',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          📱 <strong>Mobile workforce setup.</strong> Four quick questions so I can shape the
          Service Resource records and mobile app profile for your techs.
        </p>
        <p style={{ margin: 0, color: 'var(--dt_color-content-sec)' }}>
          <em>Not sure yet? "Skip mobile" above will take you straight to the JSON.</em>
        </p>
      </>
    ),
    autoAdvanceTo: ['fs:mobile-q1'],
    autoAdvanceMs: 700,
  },
  'fs:mobile-q1': {
    id: 'fs:mobile-q1',
    body: () => (
      <FsQuestion
        progress="Mobile 1 of 4"
        question="How many techs will use the mobile app day-to-day?"
        why="Fleet size drives whether we template a few Service Resources or set up a bulk import."
        impact="Small fleet → I generate one Service Resource per tech in the export. Larger → I add a bulk-import CSV template."
      />
    ),
    quickReplies: [
      { id: 'small', label: '1–10' },
      { id: 'medium', label: '11–50' },
      { id: 'large', label: '50+' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.mobile.fleet'] = a.label;
      return ['fs:mobile-q2'];
    },
  },
  'fs:mobile-q2': {
    id: 'fs:mobile-q2',
    body: () => (
      <FsQuestion
        progress="Mobile 2 of 4"
        question="What devices do your techs carry — iOS, Android, or both?"
        why="The mobile app ships on both platforms, but push-notification setup and MDM policies differ."
        impact="I'll flag the right notification channels + certificate requirements in the export."
      />
    ),
    quickReplies: [
      { id: 'ios', label: 'iOS only' },
      { id: 'android', label: 'Android only' },
      { id: 'both', label: 'Both' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.mobile.platform'] = a.id;
      return ['fs:mobile-q3'];
    },
  },
  'fs:mobile-q3': {
    id: 'fs:mobile-q3',
    body: () => (
      <FsQuestion
        progress="Mobile 3 of 4"
        question="Do techs work in places without reliable data (basements, rural, underground)?"
        why="Offline-first mode has real trade-offs — bigger initial sync, conflict resolution on reconnect. Only worth turning on if you need it."
        impact="Yes → I enable offline sync + priming rules on Work Orders. No → keep it online-only, simpler setup."
      />
    ),
    quickReplies: [
      { id: 'yes', label: 'Yes, often' },
      { id: 'sometimes', label: 'Sometimes' },
      { id: 'no', label: 'No, always online' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.mobile.offline'] = a.id;
      return ['fs:mobile-q4'];
    },
  },
  'fs:mobile-q4': {
    id: 'fs:mobile-q4',
    body: () => (
      <FsQuestion
        progress="Mobile 4 of 4"
        question="What should techs be able to capture on-site — photos, customer signatures, both, or something more?"
        why="Each capture type adds a mobile permission and a data-model change on the Work Order Line Item."
        impact="I'll flip on the matching mobile app features and add the storage fields to the export."
      />
    ),
    quickReplies: [
      { id: 'photos', label: 'Photos' },
      { id: 'signatures', label: 'Signatures' },
      { id: 'both', label: 'Both' },
      { id: 'more', label: 'More (custom)' },
    ],
    next: (a, ctx) => {
      if (a.type === 'choice') ctx.answers['fs.mobile.capture'] = a.id;
      return ['fs:mobile-summary'];
    },
  },
  'fs:mobile-summary': {
    id: 'fs:mobile-summary',
    body: ({ answers }) => {
      const fleet = answers['fs.mobile.fleet'] || '—';
      const platform = mobilePlatformLabel(answers['fs.mobile.platform']);
      const offline = answers['fs.mobile.offline'] === 'no' ? 'off' : 'on';
      const capture = mobileCaptureLabel(answers['fs.mobile.capture']);
      return (
        <>
          <p style={{ margin: 0 }}>
            ✅ Mobile design captured. Here's the summary:
          </p>
          <WorkObjectEntity
            avatarIcon="sf-record"
            avatarColor="rgb(var(--dt_color-plt-ocean-60))"
            avatarIconColor="var(--dt_color-constants-white)"
            primaryLabel="Mobile Workforce"
            primaryBadge="Optional add-on"
            primaryBadgeColor="rgb(var(--dt_color-plt-ocean-60))"
            secondaryLabel="Service Resources + mobile app profile"
          >
            <div className={styles.fsCardFields}>
              <div className={styles.fsCardField}>
                <span className={styles.fsCardFieldLabel}>Fleet</span>
                <span className={styles.fsCardFieldValue}>{fleet}</span>
              </div>
              <div className={styles.fsCardField}>
                <span className={styles.fsCardFieldLabel}>Platform</span>
                <span className={styles.fsCardFieldValue}>{platform}</span>
              </div>
              <div className={styles.fsCardField}>
                <span className={styles.fsCardFieldLabel}>Offline sync</span>
                <span className={styles.fsCardFieldValue}>{offline}</span>
              </div>
              <div className={styles.fsCardField}>
                <span className={styles.fsCardFieldLabel}>On-site capture</span>
                <span className={styles.fsCardFieldValue}>{capture}</span>
              </div>
            </div>
          </WorkObjectEntity>
          <p style={{ margin: 0 }}>
            Now let me lay out the mobile-specific pieces you'll get.
          </p>
        </>
      );
    },
    autoAdvanceTo: ['fs:mobile-branding'],
    autoAdvanceMs: 800,
  },
  'fs:mobile-branding': {
    id: 'fs:mobile-branding',
    body: (ctx) => {
      const industry = ctx.answers['fs.industry'] || 'HVAC / mechanical services';
      const primary = ctx.answers['fs.mobile.primaryColor'] || '#1264a3';
      const secondary = ctx.answers['fs.mobile.secondaryColor'] || '#1d9bd1';
      const logo = ctx.answers['fs.mobile.logo'];
      return (
        <>
          <p style={{ margin: 0 }}>
            <strong>Mobile 1 · Branding</strong> — logo, color, and a home-screen tile your techs
            will recognize. Pick your primary and secondary colors, and (optionally) upload a logo.
          </p>
          <FsMobileBrandingCard
            industry={industry}
            primaryColor={primary}
            secondaryColor={secondary}
            logoDataUrl={logo}
            onPrimaryChange={(v) => ctx.setAnswer('fs.mobile.primaryColor', v)}
            onSecondaryChange={(v) => ctx.setAnswer('fs.mobile.secondaryColor', v)}
            onLogoChange={(v) => ctx.setAnswer('fs.mobile.logo', v)}
          />
        </>
      );
    },
    actions: [
      { id: 'continue', label: 'Continue → Schedule Tab', variant: 'primary' },
    ],
    next: () => ['fs:mobile-schedule-tab'],
  },
  'fs:mobile-schedule-tab': {
    id: 'fs:mobile-schedule-tab',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>Mobile 2 · Schedule Tab</strong> — the day-of view your techs live in.
        </p>
        <FsMobileScheduleTabCard offline={answers['fs.mobile.offline']} />
      </>
    ),
    autoAdvanceTo: ['fs:mobile-forms'],
    autoAdvanceMs: 700,
  },
  'fs:mobile-forms': {
    id: 'fs:mobile-forms',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          <strong>Mobile 3 · Forms</strong> — data capture with a few AI helpers layered in.
        </p>
        <FsMobileFormsCard capture={answers['fs.mobile.capture']} />
      </>
    ),
    autoAdvanceTo: ['fs:mobile-migration'],
    autoAdvanceMs: 700,
  },
  'fs:mobile-migration': {
    id: 'fs:mobile-migration',
    body: () => (
      <>
        <p style={{ margin: 0 }}>
          <strong>Mobile 4 · Migration</strong> — if you already run SFS Flows, I'll migrate them
          to Data Capture.
        </p>
        <FsMobileMigrationCard />
        <p style={{ margin: 0 }}>Ready to export everything?</p>
      </>
    ),
    actions: [
      { id: 'export', label: 'Generate JSON export', variant: 'primary' },
    ],
    next: () => ['fs:export'],
  },
  'fs:refine': {
    id: 'fs:refine',
    body: () => (
      <p style={{ margin: 0 }}>
        What would you like to adjust? Tell me what to change (a duration, a skill, a territory
        name) and I'll update the design.
      </p>
    ),
    input: { placeholder: 'e.g. Make Emergency Repair 2h instead of 4h', field: 'fs.refinement' },
    next: () => ['fs:refine-ack'],
  },
  'fs:refine-ack': {
    id: 'fs:refine-ack',
    body: ({ answers }) => (
      <p style={{ margin: 0 }}>
        Noted — I'll apply "<strong>{answers['fs.refinement'] || 'your refinement'}</strong>" in
        the JSON export. Ready to ship it?
      </p>
    ),
    actions: [
      { id: 'export', label: 'Generate JSON export', variant: 'primary' },
    ],
    next: () => ['fs:export'],
  },
  'fs:export': {
    id: 'fs:export',
    body: ({ answers }) => {
      const design = buildFsDesign(answers);
      return (
        <>
          <p style={{ margin: 0 }}>
            📦 Here's your deployment-ready JSON. Hand this to your admin (or your CI job) —
            nothing was written to your org yet.
          </p>
          <FsJsonExport design={design} answers={answers} />
        </>
      );
    },
    autoAdvanceTo: ['fs:celebrate'],
    autoAdvanceMs: 900,
  },

  // ─── Phase 5 — Completion & Celebration ───────────────────────────────────
  'fs:celebrate': {
    id: 'fs:celebrate',
    body: ({ answers }) => (
      <>
        <p style={{ margin: 0 }}>
          🎉 <strong>You're done.</strong> Your Field Service design is ready to deploy. Here's
          what customers with your profile typically see once this lands:
        </p>
        <FsCelebrationMetrics answers={answers} />
        <p style={{ margin: 0 }}>
          Two features I'd try next when you're settled in:
        </p>
        <FsFeatureTryList mobileSet={!!answers['fs.mobile.fleet']} />
      </>
    ),
    actions: [
      { id: 'partner', label: 'Plan what to tackle next', variant: 'primary' },
      { id: 'done', label: "I'm good — done", variant: 'secondary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'partner') return ['fs:partner'];
      return ['fs:done'];
    },
  },

  // ─── Phase 4 — Partner Mode ───────────────────────────────────────────────
  'fs:partner': {
    id: 'fs:partner',
    body: () => (
      <p style={{ margin: 0 }}>
        Design done. What's next — <strong>Operating Hours</strong>,{' '}
        <strong>Service Resources</strong>, or <strong>Scheduling Policies</strong>? Or ask me
        anything about your setup.
      </p>
    ),
    actions: [
      { id: 'hours', label: 'Operating Hours', variant: 'secondary' },
      { id: 'resources', label: 'Service Resources', variant: 'secondary' },
      { id: 'policies', label: 'Scheduling Policies', variant: 'secondary' },
      { id: 'done', label: "I'm good for now", variant: 'primary' },
    ],
    next: (a) => {
      if (a.type !== 'choice') return undefined;
      if (a.id === 'done') return ['fs:done'];
      return ['fs:partner-topic'];
    },
  },
  'fs:partner-topic': {
    id: 'fs:partner-topic',
    body: () => (
      <p style={{ margin: 0 }}>
        Happy to go deep there — but for this prototype I'll stop at the design deliverable.
        In the real skill, this is where I'd interview you the same way for that next area.
      </p>
    ),
    autoAdvanceTo: ['fs:done'],
    autoAdvanceMs: 800,
  },
  'fs:done': {
    id: 'fs:done',
    body: () => (
      <p style={{ margin: 0 }}>
        You're set. Your Field Service design is above — deploy it whenever you're ready.
      </p>
    ),
  },
};

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: '12px' }}>
      <span
        style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '12px',
          color: 'var(--dt_color-content-ter)',
          minWidth: '80px',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-family-default)',
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--dt_color-content-pry)',
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Field Service Setup Agent — data models & helpers ─────────────────────

interface FsWorkType {
  name: string;
  durationMin: number;
  dueDateOffsetMin: number;
  skills: string[];
  description: string;
  trackParts: boolean;
  partsRequired: string[];
}

interface FsServiceTerritory {
  name: string;
  type: 'Primary';
  description: string;
}

interface FsDesign {
  workTypes: FsWorkType[];
  territories: FsServiceTerritory[];
  reasoning: string[];
}

// Duration offsets from slack-skill.md: 4h=240, 2d=2880, 3d=4320, 5d=7200, 7d=10080.
function buildFsDesign(answers: Record<string, string>): FsDesign {
  const industry = answers['fs.industry'] || 'HVAC / mechanical services';
  const tiers = answers['fs.tiers'];
  const parts = answers['fs.parts'] === 'yes';
  const brands = answers['fs.brands'] === 'yes';
  const size = answers['fs.size'];
  const territoryType = answers['fs.territoryType'] || 'geographic';
  const geo = answers['fs.geo'] || 'Seattle · Bellevue · Tacoma';
  const functionalGeo = answers['fs.functionalGeo'];

  const industryShort = industry.split(/[\s/]/)[0]; // "HVAC" from "HVAC / mechanical services"
  const skillsBase = [`${industryShort} Certification`];

  const workTypes: FsWorkType[] = [];
  const reasoning: string[] = [];

  // Install
  workTypes.push({
    name: `${industryShort} Installation`,
    durationMin: size === 'com-large' ? 480 : 240,
    dueDateOffsetMin: 10080, // 7 days
    skills: [...skillsBase, 'Installation Experience'],
    description: `New-equipment installation${brands ? ' (brand-agnostic template — split per brand as needed)' : ''}.`,
    trackParts: parts,
    partsRequired: parts ? [`${industryShort} Unit`, 'Mounting Hardware', 'Wiring Kit'] : [],
  });

  // Maintenance / tune-up
  workTypes.push({
    name: `${industryShort} Maintenance`,
    durationMin: 90,
    dueDateOffsetMin: 4320, // 3 days
    skills: skillsBase,
    description: 'Scheduled preventive maintenance and tune-up.',
    trackParts: parts,
    partsRequired: parts ? ['Filters', 'Cleaning Supplies'] : [],
  });

  // Repair
  workTypes.push({
    name: `${industryShort} Repair`,
    durationMin: 120,
    dueDateOffsetMin: 2880, // 2 days
    skills: [...skillsBase, 'Diagnostics'],
    description: 'Diagnose and repair a reported issue.',
    trackParts: parts,
    partsRequired: parts ? ['Common Wear Parts', 'Refrigerant / Fluids'] : [],
  });

  // Emergency (only if tier === yes)
  if (tiers === 'emergency-yes') {
    workTypes.push({
      name: `${industryShort} Emergency Repair`,
      durationMin: 90,
      dueDateOffsetMin: 240, // 4 hours
      skills: [...skillsBase, 'Diagnostics', 'On-Call Availability'],
      description: 'Same-day emergency response with a 4-hour due-date target.',
      trackParts: parts,
      partsRequired: parts ? ['Common Wear Parts', 'Refrigerant / Fluids'] : [],
    });
    reasoning.push(
      'Added an **Emergency Repair** Work Type with a 4-hour due-date offset (240 min) and an On-Call skill so scheduling picks tiered techs.',
    );
  } else {
    reasoning.push('Skipped an emergency tier — you said routine only, so I kept the design lean.');
  }

  if (parts) {
    reasoning.push(
      '**trackParts=true** on Install / Maintenance / Repair, with a seed parts list per Work Type. Techs will confirm consumption on completion.',
    );
  } else {
    reasoning.push('No parts tracking — labor-only. Cleaner setup, no inventory data model overhead.');
  }

  if (brands) {
    reasoning.push(
      'You mentioned brand-specific certifications — clone the Installation template per brand and swap the skill requirement. I kept the seed generic so we can split cleanly.',
    );
  }

  if (size === 'com-large') {
    reasoning.push('Installation durations bumped to 8h — commercial jobs run all day.');
  } else if (size === 'both') {
    reasoning.push(
      'Mixed sizes — durations default to residential (4h install). Split Work Types by size later if commercial dispatch drifts.',
    );
  }

  // Territories
  const territories: FsServiceTerritory[] = [];
  if (territoryType === 'geographic' || (territoryType === 'hybrid' && functionalGeo === 'by-region')) {
    const regions = geo.split(/[,·]/).map((s) => s.trim()).filter(Boolean);
    regions.forEach((region) => {
      territories.push({
        name: region,
        type: 'Primary',
        description: `Geographic Primary territory covering ${region}.`,
      });
    });
    reasoning.push(
      `Created **${regions.length} geographic territories** from your named regions. Each is a Primary territory so dispatch defaults to nearest-crew logic.`,
    );
  }
  if (territoryType === 'functional' || territoryType === 'hybrid') {
    const functionalTeams = ['Install Crew', 'Service Crew'];
    if (tiers === 'emergency-yes') functionalTeams.push('Emergency Response');
    functionalTeams.forEach((team) => {
      if (territoryType === 'hybrid' && functionalGeo === 'by-region') {
        const regions = geo.split(/[,·]/).map((s) => s.trim()).filter(Boolean);
        regions.forEach((region) => {
          territories.push({
            name: `${team} — ${region}`,
            type: 'Primary',
            description: `Hybrid Primary territory: ${team} operating in ${region}.`,
          });
        });
      } else {
        territories.push({
          name: team,
          type: 'Primary',
          description: `Functional Primary territory for the ${team}.`,
        });
      }
    });
    if (territoryType === 'functional') {
      reasoning.push(
        `Built **functional territories** per team — dispatch by role, not location. Kept unchanged since you said teams work anywhere.`,
      );
    } else if (functionalGeo === 'by-region') {
      reasoning.push(
        `Hybrid model: each team × region combination is its own territory. That's ${territories.length} territories — verbose but exact.`,
      );
    }
  }

  return { workTypes, territories, reasoning };
}

interface FsRoadmapStep {
  num: number;
  title: string;
  detail: string;
  /** Which progress phase this roadmap step maps to (for struck-through logic). */
  phaseId: string;
}

const FS_ROADMAP_STEPS: FsRoadmapStep[] = [
  {
    num: 1,
    title: 'Share context',
    detail: 'Link, doc, or just talk me through your business.',
    phaseId: 'context',
  },
  {
    num: 2,
    title: 'Enable Field Service',
    detail: 'One-toggle setup in your org — I point you to it.',
    phaseId: 'enable',
  },
  {
    num: 3,
    title: 'Discovery interview',
    detail: '~9 quick questions on lines, size, tiers, parts, territories.',
    phaseId: 'discovery',
  },
  {
    num: 4,
    title: 'Basic setup',
    detail: 'Work Types, Skills, Inventory, Territories & Hours, Policies, Resources.',
    phaseId: 'basic',
  },
  {
    num: 5,
    title: 'Mobile workforce (optional)',
    detail: 'Branding, Schedule tab, Forms with Voice-to-Form, migration.',
    phaseId: 'mobile',
  },
  {
    num: 6,
    title: 'Export & celebrate',
    detail: 'JSON for deployment + projected metrics for your team.',
    phaseId: 'celebrate',
  },
];

interface FsRoadmapProps {
  /** If provided, renders a small toolbar above the card with an "Open in canvas" button. */
  onOpenCanvas?: () => void;
  /** Set of visited turn ids — used to determine which steps are struck through. */
  visited?: Set<string>;
  /** When true, hides the toolbar (used when the roadmap is already pinned inside the canvas). */
  pinned?: boolean;
}

function FsRoadmap({ onOpenCanvas, visited, pinned }: FsRoadmapProps = {}) {
  const doneByPhase = new Map<string, boolean>();
  const statusByPhase = new Map<string, 'done' | 'active' | 'pending'>();
  if (visited) {
    for (const phase of FS_PROGRESS_PHASES) {
      const s = phaseStatus(phase, visited);
      doneByPhase.set(phase.id, s === 'done');
      statusByPhase.set(phase.id, s);
    }
  }
  // The step we're currently on = first phase in-progress, else first not-yet-started.
  const activePhaseId = (() => {
    const partial = FS_PROGRESS_PHASES.find((p) => statusByPhase.get(p.id) === 'active');
    if (partial) return partial.id;
    const nextPending = FS_PROGRESS_PHASES.find((p) => statusByPhase.get(p.id) !== 'done');
    return nextPending ? nextPending.id : null;
  })();
  const showHeaderAction = !pinned && !!onOpenCanvas;
  return (
    <div className={styles.fsRoadmapWrapper}>
      <WorkObjectEntity
        avatarIcon="sf-record-list"
        avatarColor="rgb(var(--dt_color-plt-jade-60))"
        avatarIconColor="var(--dt_color-constants-white)"
        primaryLabel="Your Field Service walkthrough"
        primaryBadge="~10 min"
        primaryBadgeColor="rgb(var(--dt_color-plt-jade-60))"
        secondaryLabel="Here's what we'll do together"
        headerAction={
          showHeaderAction ? (
            <IconButton
              icon="open-in-canvas"
              size="small"
              aria-label="Open in canvas"
              onClick={onOpenCanvas}
            />
          ) : undefined
        }
      >
        <ol className={styles.fsRoadmap}>
          {FS_ROADMAP_STEPS.map((s) => {
            const struck = doneByPhase.get(s.phaseId) === true;
            const isActive = !struck && s.phaseId === activePhaseId;
            const cls = [
              styles.fsRoadmapItem,
              struck ? styles.fsRoadmapItem_struck : '',
              isActive ? styles.fsRoadmapItem_active : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <li key={s.num} className={cls}>
                <span className={styles.fsRoadmapNum}>
                  {struck ? <SvgIcon name="subtask-complete" size="16" /> : s.num}
                </span>
                <span className={styles.fsRoadmapText}>
                  <span className={styles.fsRoadmapTitle}>{s.title}</span>
                  <span className={styles.fsRoadmapDetail}>{s.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </WorkObjectEntity>
    </div>
  );
}

function FsQuestion({
  progress,
  question,
  why,
  impact,
}: {
  progress: string;
  question: string;
  why: string;
  impact: string;
}) {
  return (
    <div className={styles.fsQuestion}>
      <p className={styles.fsQuestionProgress}>{progress}</p>
      <p className={`${styles.fsQuestionValue} ${styles.fsQuestionMain}`}>{question}</p>
      <div className={styles.fsQuestionField}>
        <p className={styles.fsQuestionLabel}>Why I'm asking</p>
        <p className={styles.fsQuestionValue}>{why}</p>
      </div>
      <div className={styles.fsQuestionField}>
        <p className={styles.fsQuestionLabel}>Impact</p>
        <p className={styles.fsQuestionValue}>{impact}</p>
      </div>
    </div>
  );
}

function FsWorkTypesTable({
  workTypes,
  hideTitle,
  compact,
}: {
  workTypes: FsWorkType[];
  hideTitle?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={styles.fsCardStack}>
      {!hideTitle && <p className={styles.fsTableTitle}>Work Types</p>}
      {workTypes.map((wt) => {
        const isEmergency = /emergency/i.test(wt.name);
        const fields = [
          { label: 'Duration', value: formatMin(wt.durationMin) },
          { label: 'Due', value: formatMin(wt.dueDateOffsetMin) },
          { label: 'Skills', value: wt.skills.join(', ') },
          {
            label: 'Parts',
            value: wt.trackParts ? wt.partsRequired.join(', ') || 'tracked' : '—',
          },
        ];
        return (
          <WorkObjectEntity
            key={wt.name}
            avatarIcon="sf-record-list"
            avatarColor={
              isEmergency
                ? 'rgb(var(--dt_color-plt-tomato-60))'
                : 'rgb(var(--dt_color-plt-jade-60))'
            }
            avatarIconColor="var(--dt_color-constants-white)"
            primaryLabel={wt.name}
            primaryBadge={isEmergency ? 'Emergency' : 'Work Type'}
            primaryBadgeColor={
              isEmergency
                ? 'rgb(var(--dt_color-plt-tomato-60))'
                : 'rgb(var(--dt_color-plt-jade-60))'
            }
            secondaryLabel={
              compact
                ? `${formatMin(wt.durationMin)} · ${wt.skills.join(', ')}`
                : wt.description
            }
          >
            {!compact && (
              <div className={styles.fsCardFields}>
                {fields.map((f) => (
                  <div key={f.label} className={styles.fsCardField}>
                    <span className={styles.fsCardFieldLabel}>{f.label}</span>
                    <span className={styles.fsCardFieldValue}>{f.value}</span>
                  </div>
                ))}
              </div>
            )}
          </WorkObjectEntity>
        );
      })}
    </div>
  );
}

function FsTerritoriesTable({
  territories,
  hideTitle,
  compact,
}: {
  territories: FsServiceTerritory[];
  hideTitle?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={styles.fsCardStack}>
      {!hideTitle && <p className={styles.fsTableTitle}>Service Territories</p>}
      {territories.map((t) => (
        <WorkObjectEntity
          key={t.name}
          avatarIcon="sf-account"
          avatarColor="rgb(var(--dt_color-plt-ocean-60))"
          avatarIconColor="var(--dt_color-constants-white)"
          primaryLabel={t.name}
          primaryBadge={t.type}
          primaryBadgeColor="rgb(var(--dt_color-plt-ocean-60))"
          secondaryLabel={compact ? t.type : t.description}
        />
      ))}
    </div>
  );
}

// ─── Basic Setup deliverable cards ─────────────────────────────────────────

function buildFsSkills(answers: Record<string, string>): { name: string; usedBy: string }[] {
  const industry = answers['fs.industry'] || 'HVAC / mechanical services';
  const industryShort = industry.split(/[\s/]/)[0];
  const skills: { name: string; usedBy: string }[] = [
    { name: `${industryShort} Certification`, usedBy: 'All Work Types' },
    { name: 'Installation Experience', usedBy: 'Installation' },
    { name: 'Diagnostics', usedBy: 'Repair, Emergency Repair' },
  ];
  if (answers['fs.tiers'] === 'emergency-yes') {
    skills.push({ name: 'On-Call Availability', usedBy: 'Emergency Repair' });
  }
  if (answers['fs.brands'] === 'yes') {
    skills.push({ name: 'Brand-Specific Certifications', usedBy: 'Brand-split Installations' });
  }
  return skills;
}

function buildFsParts(answers: Record<string, string>): string[] {
  if (answers['fs.parts'] !== 'yes') return [];
  const industry = answers['fs.industry'] || 'HVAC / mechanical services';
  const industryShort = industry.split(/[\s/]/)[0];
  return [
    `${industryShort} Unit`,
    'Mounting Hardware',
    'Wiring Kit',
    'Filters',
    'Cleaning Supplies',
    'Common Wear Parts',
    'Refrigerant / Fluids',
  ];
}

function FsSkillsCard({
  skills,
  compact,
}: {
  skills: { name: string; usedBy: string }[];
  compact?: boolean;
}) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-lagoon-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Skills"
      primaryBadge={`${skills.length} defined`}
      primaryBadgeColor="rgb(var(--dt_color-plt-lagoon-60))"
      secondaryLabel={
        compact
          ? skills.map((s) => s.name).join(' · ')
          : 'Certifications matched to Work Types via required-skill rules'
      }
    >
      {!compact && (
        <ul className={styles.fsListPlain}>
          {skills.map((s) => (
            <li key={s.name} className={styles.fsListItem}>
              <span className={styles.fsListLabel}>{s.name}</span>
              <span className={styles.fsListDetail}>Used by: {s.usedBy}</span>
            </li>
          ))}
        </ul>
      )}
    </WorkObjectEntity>
  );
}

function FsInventoryCard({
  trackParts,
  parts,
  compact,
}: {
  trackParts: boolean;
  parts: string[];
  compact?: boolean;
}) {
  if (!trackParts) {
    return (
      <WorkObjectEntity
        avatarIcon="sf-record"
        avatarColor="rgb(var(--dt_color-plt-gray-60))"
        avatarIconColor="var(--dt_color-constants-white)"
        primaryLabel="Inventory & Products"
        primaryBadge="Skipped"
        primaryBadgeColor="rgb(var(--dt_color-plt-gray-60))"
        secondaryLabel="Labor-only — no Products provisioned."
      />
    );
  }
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-sunflower-70))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Inventory & Products"
      primaryBadge={`${parts.length} seed items`}
      primaryBadgeColor="rgb(var(--dt_color-plt-sunflower-70))"
      secondaryLabel={
        compact
          ? parts.slice(0, 3).join(', ') + (parts.length > 3 ? `, +${parts.length - 3} more` : '')
          : 'Product Consumption enabled on Work Order Line Items'
      }
    >
      {!compact && (
        <ul className={styles.fsListPlain}>
          {parts.map((p) => (
            <li key={p} className={styles.fsListItem}>
              <span className={styles.fsListLabel}>{p}</span>
            </li>
          ))}
        </ul>
      )}
    </WorkObjectEntity>
  );
}

function FsOperatingHoursCard({
  hours,
  emergency,
  compact,
}: {
  hours: string;
  emergency: boolean;
  compact?: boolean;
}) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-ocean-50))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Operating Hours"
      primaryBadge={emergency ? '24/7' : 'Standard'}
      primaryBadgeColor="rgb(var(--dt_color-plt-ocean-50))"
      secondaryLabel={hours}
    >
      {!compact && (
        <div className={styles.fsCardFields}>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Weekdays</span>
            <span className={styles.fsCardFieldValue}>{emergency ? '24 hours' : '8:00 AM – 6:00 PM'}</span>
          </div>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Weekends</span>
            <span className={styles.fsCardFieldValue}>{emergency ? '24 hours' : 'Closed'}</span>
          </div>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Time zone</span>
            <span className={styles.fsCardFieldValue}>Territory-local</span>
          </div>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Holidays</span>
            <span className={styles.fsCardFieldValue}>US Federal (editable)</span>
          </div>
        </div>
      )}
    </WorkObjectEntity>
  );
}

function FsSchedulingPolicyCard({
  emergency,
  compact,
}: {
  emergency: boolean;
  compact?: boolean;
}) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-aubergine-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Scheduling Policies"
      primaryBadge={emergency ? '2 policies' : '1 policy'}
      primaryBadgeColor="rgb(var(--dt_color-plt-aubergine-60))"
      secondaryLabel={
        compact
          ? emergency
            ? 'Standard Assignment · Emergency Response'
            : 'Standard Assignment'
          : 'Rules dispatch uses to score candidate resources'
      }
    >
      {!compact && (
        <ul className={styles.fsListPlain}>
          <li className={styles.fsListItem}>
            <span className={styles.fsListLabel}>Standard Assignment</span>
            <span className={styles.fsListDetail}>
              Nearest-crew · Match required skills · Prefer higher utilization
            </span>
          </li>
          {emergency && (
            <li className={styles.fsListItem}>
              <span className={styles.fsListLabel}>Emergency Response</span>
              <span className={styles.fsListDetail}>
                Highest priority · Any qualified on-call tech · 4h due-date target
              </span>
            </li>
          )}
        </ul>
      )}
    </WorkObjectEntity>
  );
}

function FsServiceResourcesCard({
  fleetHint,
  compact,
}: {
  fleetHint: string;
  compact?: boolean;
}) {
  const bulk = /50\+|11-50|11–50/.test(fleetHint);
  return (
    <WorkObjectEntity
      avatarIcon="sf-contact"
      avatarColor="rgb(var(--dt_color-plt-flamingo-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Service Resources"
      primaryBadge={bulk ? 'CSV import' : 'Templated'}
      primaryBadgeColor="rgb(var(--dt_color-plt-flamingo-60))"
      secondaryLabel={
        compact
          ? `${fleetHint} · ${bulk ? 'Bulk CSV' : 'Per-tech template'}`
          : bulk
            ? 'Bulk-import CSV template with columns for skills, territory, capacity.'
            : 'One Service Resource per tech, seeded with default skills + primary territory.'
      }
    >
      {!compact && (
        <div className={styles.fsCardFields}>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Fleet size</span>
            <span className={styles.fsCardFieldValue}>{fleetHint}</span>
          </div>
          <div className={styles.fsCardField}>
            <span className={styles.fsCardFieldLabel}>Approach</span>
            <span className={styles.fsCardFieldValue}>{bulk ? 'Bulk CSV import' : 'Per-tech template'}</span>
          </div>
        </div>
      )}
    </WorkObjectEntity>
  );
}

function FsSchedulingAgentCard({ compact }: { compact?: boolean } = {}) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-cloud"
      avatarColor="rgb(var(--dt_color-plt-indigo-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Scheduling Agent"
      primaryBadge="Recommended add-on"
      primaryBadgeColor="rgb(var(--dt_color-plt-indigo-60))"
      secondaryLabel={
        compact
          ? 'Auto-assign new Work Orders · Reoptimize daily'
          : 'Einstein auto-schedules new Work Orders inside your policies + hours.'
      }
    >
      {!compact && (
      <ul className={styles.fsListPlain}>
        <li className={styles.fsListItem}>
          <span className={styles.fsListLabel}>Auto-assign new Work Orders</span>
          <span className={styles.fsListDetail}>Uses your Scheduling Policies as guardrails</span>
        </li>
        <li className={styles.fsListItem}>
          <span className={styles.fsListLabel}>Reoptimize daily</span>
          <span className={styles.fsListDetail}>Runs overnight to compact tomorrow's routes</span>
        </li>
      </ul>
      )}
    </WorkObjectEntity>
  );
}

// ─── Mobile deliverable cards ──────────────────────────────────────────────

function FsMobileBrandingCard({
  industry,
  primaryColor,
  secondaryColor,
  logoDataUrl,
  onPrimaryChange,
  onSecondaryChange,
  onLogoChange,
}: {
  industry: string;
  primaryColor: string;
  secondaryColor: string;
  logoDataUrl?: string;
  onPrimaryChange: (v: string) => void;
  onSecondaryChange: (v: string) => void;
  onLogoChange: (dataUrl: string) => void;
}) {
  const industryShort = industry.split(/[\s/]/)[0];
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleLogoPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLogoChange(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-tangerine-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Branding"
      primaryBadge="Mobile"
      primaryBadgeColor="rgb(var(--dt_color-plt-tangerine-60))"
      secondaryLabel={`App icon, splash, and header colored for ${industryShort} techs.`}
    >
      <div className={styles.fsBrandingBody}>
        <div className={styles.fsBrandingRow}>
          <label className={styles.fsBrandingField}>
            <span className={styles.fsBrandingLabel}>Primary color</span>
            <span className={styles.fsBrandingSwatch}>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => onPrimaryChange(e.target.value)}
                className={styles.fsBrandingColorInput}
                aria-label="Primary brand color"
              />
              <span className={styles.fsBrandingHex}>{primaryColor.toUpperCase()}</span>
            </span>
          </label>
          <label className={styles.fsBrandingField}>
            <span className={styles.fsBrandingLabel}>Secondary color</span>
            <span className={styles.fsBrandingSwatch}>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => onSecondaryChange(e.target.value)}
                className={styles.fsBrandingColorInput}
                aria-label="Secondary brand color"
              />
              <span className={styles.fsBrandingHex}>{secondaryColor.toUpperCase()}</span>
            </span>
          </label>
        </div>

        <div className={styles.fsBrandingField}>
          <span className={styles.fsBrandingLabel}>Logo</span>
          <div className={styles.fsBrandingLogoRow}>
            <div
              className={styles.fsBrandingLogoPreview}
              style={{ backgroundColor: primaryColor }}
            >
              {logoDataUrl ? (
                <img src={logoDataUrl} alt="Logo preview" className={styles.fsBrandingLogoImg} />
              ) : (
                <span className={styles.fsBrandingLogoPlaceholder}>{industryShort.slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoPick}
              className={styles.fsBrandingFileInput}
              aria-label="Upload logo"
            />
            <button
              type="button"
              className={styles.fsBrandingUploadBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              {logoDataUrl ? 'Replace logo' : 'Upload logo'}
            </button>
          </div>
        </div>
      </div>
    </WorkObjectEntity>
  );
}

function FsMobileScheduleTabCard({ offline }: { offline?: string }) {
  const offlineOn = offline && offline !== 'no';
  return (
    <WorkObjectEntity
      avatarIcon="sf-record-list"
      avatarColor="rgb(var(--dt_color-plt-mojito-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Schedule Tab"
      primaryBadge="Mobile"
      primaryBadgeColor="rgb(var(--dt_color-plt-mojito-60))"
      secondaryLabel="Today, tomorrow, and route map for each tech."
    >
      <div className={styles.fsCardFields}>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Default view</span>
          <span className={styles.fsCardFieldValue}>List</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Map layer</span>
          <span className={styles.fsCardFieldValue}>On</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Offline sync</span>
          <span className={styles.fsCardFieldValue}>{offlineOn ? 'On' : 'Off'}</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Reoptimize</span>
          <span className={styles.fsCardFieldValue}>On dispatcher trigger</span>
        </div>
      </div>
    </WorkObjectEntity>
  );
}

function FsMobileFormsCard({ capture }: { capture?: string }) {
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-rose-60))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Forms"
      primaryBadge="Mobile"
      primaryBadgeColor="rgb(var(--dt_color-plt-rose-60))"
      secondaryLabel="Data capture on Work Orders — with AI helpers for techs on-site."
    >
      <ul className={styles.fsListPlain}>
        <li className={styles.fsListItem}>
          <span className={styles.fsListLabel}>Voice-to-Form</span>
          <span className={styles.fsListDetail}>
            Tech dictates the visit summary, AI fills structured fields.
          </span>
        </li>
        <li className={styles.fsListItem}>
          <span className={styles.fsListLabel}>Pre-work Brief</span>
          <span className={styles.fsListDetail}>
            AI summary of history + assets before the tech arrives.
          </span>
        </li>
        <li className={styles.fsListItem}>
          <span className={styles.fsListLabel}>On-site capture</span>
          <span className={styles.fsListDetail}>{mobileCaptureLabel(capture)}</span>
        </li>
      </ul>
    </WorkObjectEntity>
  );
}

function FsMobileMigrationCard() {
  return (
    <WorkObjectEntity
      avatarIcon="sf-record"
      avatarColor="rgb(var(--dt_color-plt-gray-70))"
      avatarIconColor="var(--dt_color-constants-white)"
      primaryLabel="Migration"
      primaryBadge="Optional"
      primaryBadgeColor="rgb(var(--dt_color-plt-gray-70))"
      secondaryLabel="Migrate existing SFS Flows to the new Data Capture framework."
    >
      <div className={styles.fsCardFields}>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Source</span>
          <span className={styles.fsCardFieldValue}>SFS Flow</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Target</span>
          <span className={styles.fsCardFieldValue}>Data Capture (Forms)</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>When</span>
          <span className={styles.fsCardFieldValue}>Skip if starting fresh</span>
        </div>
        <div className={styles.fsCardField}>
          <span className={styles.fsCardFieldLabel}>Rollback</span>
          <span className={styles.fsCardFieldValue}>Snapshot pre-migration</span>
        </div>
      </div>
    </WorkObjectEntity>
  );
}

// ─── Celebration screen ────────────────────────────────────────────────────

function FsCelebrationMetrics({ answers }: { answers: Record<string, string> }) {
  const emergency = answers['fs.tiers'] === 'emergency-yes';
  const mobileOn = !!answers['fs.mobile.fleet'];
  const metrics = [
    {
      label: 'Dispatch time saved',
      value: emergency ? '−38%' : '−22%',
      detail: 'from auto-assign + policy scoring',
    },
    {
      label: 'First-time-fix rate',
      value: '+14 pts',
      detail: 'from skills-based matching',
    },
    {
      label: 'Mobile adoption target',
      value: mobileOn ? '≥ 85% in 30 days' : 'Add mobile to unlock',
      detail: mobileOn ? 'techs using mobile daily' : 'Voice-to-Form + Schedule tab drive this',
    },
  ];
  return (
    <div className={styles.fsMetrics}>
      {metrics.map((m) => (
        <div key={m.label} className={styles.fsMetric}>
          <span className={styles.fsMetricValue}>{m.value}</span>
          <span className={styles.fsMetricLabel}>{m.label}</span>
          <span className={styles.fsMetricDetail}>{m.detail}</span>
        </div>
      ))}
    </div>
  );
}

function FsFeatureTryList({ mobileSet }: { mobileSet: boolean }) {
  const features = [
    {
      icon: 'sf-cloud' as const,
      color: 'rgb(var(--dt_color-plt-indigo-60))',
      title: 'Einstein Recommendations',
      detail: 'Suggest next-best-action on stalled Work Orders.',
    },
    {
      icon: 'sf-record' as const,
      color: 'rgb(var(--dt_color-plt-jade-60))',
      title: 'Customer Notifications',
      detail: mobileSet
        ? 'Auto-text your customers when a tech is en route.'
        : 'Auto-text your customers when a job is scheduled.',
    },
  ];
  return (
    <div className={styles.fsCardStack}>
      {features.map((f) => (
        <WorkObjectEntity
          key={f.title}
          avatarIcon={f.icon}
          avatarColor={f.color}
          avatarIconColor="var(--dt_color-constants-white)"
          primaryLabel={f.title}
          primaryBadge="Try next"
          primaryBadgeColor={f.color}
          secondaryLabel={f.detail}
        />
      ))}
    </div>
  );
}

// ─── Progress Canvas (Slackbot Canvas tab) ─────────────────────────────────

interface FsProgressPhase {
  id: string;
  title: string;
  detail: string;
  turnIds: string[];
}

const FS_PROGRESS_PHASES: FsProgressPhase[] = [
  {
    id: 'context',
    title: 'Share context',
    detail: 'Link/doc or a from-scratch conversation.',
    turnIds: ['fs:greeting', 'fs:link-prompt', 'fs:link-reflect', 'fs:open-question'],
  },
  {
    id: 'enable',
    title: 'Enable Field Service',
    detail: 'Setup → Field Service Settings → toggle on.',
    turnIds: ['fs:enable'],
  },
  {
    id: 'discovery',
    title: 'Discovery interview',
    detail: '~9 questions on lines, size, tiers, parts, territories.',
    turnIds: [
      'fs:q1-industry',
      'fs:q2-lines',
      'fs:q3-size',
      'fs:q4-brands',
      'fs:q5-tiers',
      'fs:q6-parts',
      'fs:q7-territory',
      'fs:q8-geo',
      'fs:q9-functional',
    ],
  },
  {
    id: 'basic',
    title: 'Basic setup',
    detail: 'Work Types, Skills, Inventory, Territories & Hours, Policies, Resources, Scheduling Agent.',
    turnIds: [
      'fs:basic-worktypes',
      'fs:basic-skills',
      'fs:basic-inventory',
      'fs:basic-territories-hours',
      'fs:basic-scheduling-policies',
      'fs:basic-resources',
      'fs:basic-scheduler-agent',
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile workforce (optional)',
    detail: 'Branding, Schedule Tab, Forms, Migration.',
    turnIds: [
      'fs:mobile-branding',
      'fs:mobile-schedule-tab',
      'fs:mobile-forms',
      'fs:mobile-migration',
    ],
  },
  {
    id: 'celebrate',
    title: 'Export & celebrate',
    detail: 'JSON export + projected metrics.',
    turnIds: ['fs:export', 'fs:celebrate'],
  },
];

function phaseStatus(phase: FsProgressPhase, visited: Set<string>): 'done' | 'active' | 'pending' {
  const hit = phase.turnIds.filter((id) => visited.has(id)).length;
  if (hit === 0) return 'pending';
  if (hit >= phase.turnIds.length) return 'done';
  return 'active';
}

function FsProgressCanvas({
  visited,
  answers,
}: {
  visited: Set<string>;
  answers: Record<string, string>;
}) {
  const industry = answers['fs.industry'] || 'Field Service setup';
  const businessName = answers['fs.link']
    ? answers['fs.link'].replace(/^https?:\/\//, '').split('/')[0]
    : industry;
  return (
    <div className={styles.canvasRoot}>
      <div className={styles.canvasHeader}>
        <h1 className={styles.canvasTitle}>Field Service Setup — {businessName}</h1>
      </div>
      <FsRoadmap pinned visited={visited} />
      <FsDesignDoc visited={visited} answers={answers} />
    </div>
  );
}

function FsDesignDoc({
  visited,
  answers,
}: {
  visited: Set<string>;
  answers: Record<string, string>;
}) {
  const hasLink = !!answers['fs.link'];
  const hasIndustry = !!answers['fs.industry'];
  const hasLines = !!answers['fs.lines'];
  const hasSize = !!answers['fs.size'];
  const hasTiers = !!answers['fs.tiers'];
  const hasTerritory = !!answers['fs.geo'] || !!answers['fs.territoryType'];
  const discoveryComplete = visited.has('fs:q9-functional') || visited.has('fs:q8-geo');
  const hasMobile = !!answers['fs.mobile.fleet'];

  const anyBusiness = hasIndustry || hasLines || hasSize || hasTiers;
  if (!hasLink && !anyBusiness && !hasTerritory && !discoveryComplete && !hasMobile) {
    return null;
  }
  const design = discoveryComplete ? buildFsDesign(answers) : null;

  const emergencyLabel = (v?: string) =>
    v === 'emergency-yes' ? 'Emergency tier (24/7 response)' : v === 'emergency-no' ? 'Standard tiers only' : '—';
  const sizeLabel = (v?: string) => v || '—';
  const linesLabel = (v?: string) => v || '—';

  return (
    <div className={styles.fsDesignDoc}>
      {hasLink && (
        <section className={styles.fsDesignSection}>
          <h2 className={styles.fsDesignSectionTitle}>Uploaded context</h2>
          <p style={{ margin: 0 }}>
            Studied <strong>{answers['fs.link']}</strong> — picked up:
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li><strong>Industry:</strong> HVAC / mechanical services (residential + light commercial)</li>
            <li><strong>Service lines:</strong> installs, tune-ups, emergency repairs, maintenance contracts</li>
            <li><strong>Footprint:</strong> a metro region with multiple crews</li>
          </ul>
        </section>
      )}

      <section className={styles.fsDesignSection}>
        <h2 className={styles.fsDesignSectionTitle}>Business profile</h2>
        {anyBusiness ? (
          <div className={styles.fsCardFields}>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Industry</span>
              <span className={styles.fsCardFieldValue}>{answers['fs.industry'] || '—'}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Service lines</span>
              <span className={styles.fsCardFieldValue}>{linesLabel(answers['fs.lines'])}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Size</span>
              <span className={styles.fsCardFieldValue}>{sizeLabel(answers['fs.size'])}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Tiers</span>
              <span className={styles.fsCardFieldValue}>{emergencyLabel(answers['fs.tiers'])}</span>
            </div>
          </div>
        ) : (
          <p className={styles.fsDesignSectionEmpty}>
            Not discussed yet — will appear as we work through discovery.
          </p>
        )}
      </section>

      <section className={styles.fsDesignSection}>
        <h2 className={styles.fsDesignSectionTitle}>Service Territories</h2>
        {design && hasTerritory ? (
          <FsTerritoriesTable territories={design.territories} hideTitle />
        ) : (
          <p className={styles.fsDesignSectionEmpty}>
            Not discussed yet — will appear once territories are captured.
          </p>
        )}
      </section>

      <section className={styles.fsDesignSection}>
        <h2 className={styles.fsDesignSectionTitle}>Work Types</h2>
        {design ? (
          <FsWorkTypesTable workTypes={design.workTypes} hideTitle />
        ) : (
          <p className={styles.fsDesignSectionEmpty}>
            Not discussed yet — will appear once discovery wraps.
          </p>
        )}
      </section>

      <section className={styles.fsDesignSection}>
        <h2 className={styles.fsDesignSectionTitle}>Mobile design</h2>
        {hasMobile ? (
          <div className={styles.fsCardFields}>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Fleet</span>
              <span className={styles.fsCardFieldValue}>{answers['fs.mobile.fleet']}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Platform</span>
              <span className={styles.fsCardFieldValue}>{mobilePlatformLabel(answers['fs.mobile.platform'])}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>Offline sync</span>
              <span className={styles.fsCardFieldValue}>{answers['fs.mobile.offline'] === 'no' ? 'off' : 'on'}</span>
            </div>
            <div className={styles.fsCardField}>
              <span className={styles.fsCardFieldLabel}>On-site capture</span>
              <span className={styles.fsCardFieldValue}>{mobileCaptureLabel(answers['fs.mobile.capture'])}</span>
            </div>
          </div>
        ) : (
          <p className={styles.fsDesignSectionEmpty}>
            Not discussed yet — will appear if you add the mobile workforce phase.
          </p>
        )}
      </section>
    </div>
  );
}

function FsJsonExport({ design, answers }: { design: FsDesign; answers: Record<string, string> }) {
  const emergency = answers['fs.tiers'] === 'emergency-yes';
  const trackParts = answers['fs.parts'] === 'yes';
  const payload: Record<string, unknown> = {
    workTypes: design.workTypes,
    skills: buildFsSkills(answers),
    inventory: trackParts
      ? {
          trackParts: true,
          seedProducts: buildFsParts(answers),
        }
      : { trackParts: false },
    serviceTerritories: design.territories,
    operatingHours: {
      weekdays: emergency ? '24 hours' : '8:00 AM – 6:00 PM',
      weekends: emergency ? '24 hours' : 'Closed',
      timeZone: 'territory-local',
      holidays: 'US Federal',
    },
    schedulingPolicies: emergency
      ? ['Standard Assignment', 'Emergency Response']
      : ['Standard Assignment'],
    serviceResources: {
      approach: /50\+|11-50|11–50/.test(answers['fs.mobile.fleet'] || answers['fs.size'] || '')
        ? 'bulk-import'
        : 'templated',
    },
    schedulingAgent: { enabled: false, recommended: true },
  };
  if (answers['fs.mobile.fleet']) {
    payload.mobileWorkforce = {
      fleet: answers['fs.mobile.fleet'],
      platform: mobilePlatformLabel(answers['fs.mobile.platform']),
      offlineSync: answers['fs.mobile.offline'] !== 'no',
      onSiteCapture: mobileCaptureLabel(answers['fs.mobile.capture']),
      branding: {
        logo: answers['fs.mobile.logo'] ? 'uploaded' : 'placeholder',
        primaryColor: answers['fs.mobile.primaryColor'] || '#1264a3',
        secondaryColor: answers['fs.mobile.secondaryColor'] || '#1d9bd1',
        externalSite: false,
      },
      scheduleTab: { defaultView: 'list', mapLayer: true },
      forms: {
        voiceToForm: true,
        preWorkBrief: true,
        onSiteCapture: mobileCaptureLabel(answers['fs.mobile.capture']),
      },
      migration: { fromSFSFlow: false, snapshotBeforeMigration: true },
    };
  }
  return <pre className={styles.fsJsonBlock}>{JSON.stringify(payload, null, 2)}</pre>;
}

function mobilePlatformLabel(id?: string): string {
  if (id === 'ios') return 'iOS';
  if (id === 'android') return 'Android';
  if (id === 'both') return 'iOS + Android';
  return '—';
}

function mobileCaptureLabel(id?: string): string {
  if (id === 'photos') return 'Photos';
  if (id === 'signatures') return 'Signatures';
  if (id === 'both') return 'Photos + Signatures';
  if (id === 'more') return 'Custom capture (photos, signatures, +more)';
  return '—';
}

function formatMin(min: number): string {
  if (min < 60) return `${min}m`;
  if (min < 1440) {
    const h = min / 60;
    return h % 1 === 0 ? `${h}h` : `${h.toFixed(1)}h`;
  }
  const days = min / 1440;
  return days % 1 === 0 ? `${days}d` : `${days.toFixed(1)}d`;
}

// EmailDraft self-manages its sent state via wrapper so we can also propagate
// "send" to the script.
function EmailDraftWrapper({ onSent }: { onSent: () => void }) {
  const [sent, setSent] = useState(false);
  return (
    <EmailDraft
      to="jane.smith@acmecorp.com"
      subject="Modernize Acme Corp's sales process with Slack CRM"
      body={`Hi Jane,

I noticed Acme Corp is scaling fast following your recent Series B — congrats! I'd love to show you how Slack CRM can help your team close deals faster with less manual work, right inside the conversations you're already having.

Open to a quick 20-minute intro next week?

— Carmen`}
      sent={sent}
      onSend={() => {
        setSent(true);
        setTimeout(onSent, 400);
      }}
    />
  );
}

// ─── Feed item types ────────────────────────────────────────────────────────

type FeedItem =
  | { kind: 'user'; id: string; text: string; timestamp: string }
  | { kind: 'bot'; id: string; turnId: string; timestamp: string; chained: boolean }
  | { kind: 'botText'; id: string; text: string; timestamp: string; pending?: boolean };

// ─── Agent bridge helpers ───────────────────────────────────────────────────

function buildAgentHistory(feed: FeedItem[], pendingUserText: string): SlackbotMessage[] {
  const history: SlackbotMessage[] = [];
  for (const item of feed) {
    if (item.kind === 'user') {
      history.push({ role: 'user', content: item.text });
    } else if (item.kind === 'botText' && !item.pending) {
      history.push({ role: 'assistant', content: item.text });
    } else if (item.kind === 'bot') {
      // Scripted bot turns are rendered as JSX; send a shorthand marker so the
      // agent knows a scripted step ran without trying to reproduce the card.
      history.push({ role: 'assistant', content: `[scripted turn: ${item.turnId}]` });
    }
  }
  history.push({ role: 'user', content: pendingUserText });
  return history;
}

function buildAgentContext(
  answers: Record<string, string>,
  visited: string[],
  activeTurnId: string | null,
): string {
  const lines: string[] = [];
  if (visited.length) {
    lines.push(`Scripted turns seen so far: ${visited.join(', ')}.`);
  }
  if (activeTurnId) {
    lines.push(`The last scripted turn is \`${activeTurnId}\`.`);
  }
  const answerKeys = Object.keys(answers);
  if (answerKeys.length) {
    lines.push('Known answers so far:');
    for (const k of answerKeys) {
      lines.push(`- ${k}: ${answers[k]}`);
    }
  }
  return lines.join('\n');
}

function AgentMarkdown({ text, pending }: { text: string; pending?: boolean }) {
  if (pending) {
    return (
      <p style={{ margin: 0, color: 'var(--dt_color-content-ter)', fontStyle: 'italic' }}>
        Thinking…
      </p>
    );
  }
  // Preserve line breaks and paragraph gaps without pulling in a markdown lib.
  const paragraphs = text.split(/\n{2,}/);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--dt_static_space-050)' }}>
      {paragraphs.map((p, i) => (
        <p key={i} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
          {p}
        </p>
      ))}
    </div>
  );
}

// ─── Component ──────────────────────────────────────────────────────────────

export function SlackbotConversationView(_props: SlackbotConversationViewProps) {
  // Welcome screen reveal animation
  const [showGreeting, setShowGreeting] = useState(false);
  const [showSetupHeader, setShowSetupHeader] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);
  const [showNextSteps, setShowNextSteps] = useState(false);

  // Conversation state
  const [conversationStarted, setConversationStarted] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [userLeads, setUserLeads] = useState<PipelineLead[]>([]);
  const [userAccounts, setUserAccounts] = useState<AccountSummary[]>([]);
  /** When a turn requests free-text input, this holds the field name. */
  const [pendingInput, setPendingInput] = useState<{ placeholder: string; field: string } | null>(null);
  /** Last bot turn id rendered — drives interactive controls (only the latest is live). */
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);
  /** Tracks which choice was selected per turn (turnId -> choiceId). */
  const [selections, setSelections] = useState<Record<string, string>>({});
  /** Slackbot header tab selection — 'messages' shows the feed, 'canvas' shows the progress view. */
  const [activeSlackbotTab, setActiveSlackbotTab] = useState<'messages' | 'canvas'>('messages');
  /** Every turn id we've rendered — powers the Canvas progress checklist. */
  const [visitedTurns, setVisitedTurns] = useState<Set<string>>(() => new Set());

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setShowGreeting(true), 500);
    const t2 = setTimeout(() => setShowSetupHeader(true), 1600);
    const t3 = setTimeout(() => setShowPipeline(true), 2400);
    const t4 = setTimeout(() => setShowNextSteps(true), 3400);
    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4);
    };
  }, []);

  useEffect(() => {
    if (activeSlackbotTab !== 'messages') return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    // Intentionally excludes activeSlackbotTab so tab-switch-back does not force a scroll —
    // only new content triggers auto-scroll while the messages tab is active.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showGreeting, showSetupHeader, showPipeline, showNextSteps, feed]);

  // ─── Append helpers ───────────────────────────────────────────────────────

  function appendBot(turnId: string) {
    setFeed((prev) => [
      ...prev,
      {
        kind: 'bot',
        id: `${turnId}-${prev.length}`,
        turnId,
        timestamp: formatTime(new Date()),
        chained: !!TURNS[turnId]?.chained,
      },
    ]);
    setActiveTurnId(turnId);
    setVisitedTurns((prev) => {
      if (prev.has(turnId)) return prev;
      const next = new Set(prev);
      next.add(turnId);
      return next;
    });

    // Auto-advance handling
    const turn = TURNS[turnId];
    if (turn?.autoAdvanceTo && turn.autoAdvanceMs) {
      setTimeout(() => {
        runTurns(turn.autoAdvanceTo!);
      }, turn.autoAdvanceMs);
    }

    // If the turn requests input, prime the composer.
    if (turn?.input) {
      setPendingInput(turn.input);
    }
  }

  function appendUser(text: string) {
    setFeed((prev) => [
      ...prev,
      {
        kind: 'user',
        id: `user-${prev.length}`,
        text,
        timestamp: formatTime(new Date()),
      },
    ]);
  }

  /** Run a sequence of turn ids, with a small stagger between them. */
  function runTurns(turnIds: string[]) {
    turnIds.forEach((id, i) => {
      setTimeout(() => appendBot(id), i * 500);
    });
  }

  // ─── Path entry ──────────────────────────────────────────────────────────

  function startPath(pathId: string) {
    setConversationStarted(true);
    if (pathId === 'path:business') {
      appendUser('Tell me about my business setup');
      setTimeout(() => runTurns(['business:intro']), 200);
    } else if (pathId === 'path:pipeline') {
      appendUser("Let's build my pipeline");
      setTimeout(() => runTurns(['pipeline:intro']), 200);
    } else if (pathId === 'path:accounts') {
      appendUser('Help me research my accounts');
      setTimeout(() => runTurns(['accounts:intro']), 200);
    } else if (pathId === 'path:fs-setup') {
      appendUser('Set up Field Service for my business');
      setTimeout(() => runTurns(['fs:greeting']), 200);
    }
  }

  // ─── Choice handling ──────────────────────────────────────────────────────

  function handleChoice(turnId: string, choice: { id: string; label: string }) {
    if (turnId !== activeTurnId) return;
    appendUser(choice.label);
    setSelections((prev) => ({ ...prev, [turnId]: choice.id }));
    setActiveTurnId(null); // freeze controls on this turn
    const turn = TURNS[turnId];
    const ctx: TurnContext = {
      answers,
      goTo: (ids) => runTurns(ids),
      addUserLead: (l) => setUserLeads((p) => [l, ...p]),
      addUserAccount: (a) => setUserAccounts((p) => [a, ...p]),
      userLeads,
      userAccounts,
      visitedTurns,
      openCanvas: () => setActiveSlackbotTab('canvas'),
      setAnswer: (k, v) => setAnswers((prev) => ({ ...prev, [k]: v })),
    };
    // Mutate answers via ctx
    const nextIds = turn?.next?.({ type: 'choice', id: choice.id, label: choice.label }, ctx);
    setAnswers({ ...ctx.answers });
    if (nextIds) {
      setTimeout(() => runTurns(nextIds), 350);
    }
  }

  // ─── Composer send ────────────────────────────────────────────────────────

  function handleSend(text: string) {
    if (!conversationStarted) setConversationStarted(true);
    appendUser(text);

    // If we're waiting on input for a turn, capture it and advance the script.
    if (pendingInput && activeTurnId) {
      const turnId = activeTurnId;
      const turn = TURNS[turnId];
      const field = pendingInput.field;
      setPendingInput(null);
      setActiveTurnId(null);
      const ctx: TurnContext = {
        answers: { ...answers, [field]: text },
        goTo: (ids) => runTurns(ids),
        addUserLead: (l) => setUserLeads((p) => [l, ...p]),
        addUserAccount: (a) => setUserAccounts((p) => [a, ...p]),
        userLeads,
        userAccounts,
        visitedTurns,
        openCanvas: () => setActiveSlackbotTab('canvas'),
        setAnswer: (k, v) => setAnswers((prev) => ({ ...prev, [k]: v })),
      };
      setAnswers(ctx.answers);
      const nextIds = turn?.next?.({ type: 'input', field, value: text }, ctx);
      if (nextIds) setTimeout(() => runTurns(nextIds), 350);
      return;
    }

    // Otherwise route to the Field Service skill via the live agent.
    void askAgent(text);
  }

  async function askAgent(userText: string) {
    if (!isAgentConfigured()) {
      appendBotText(
        "I can't reach the live agent — set `VITE_ANTHROPIC_API_KEY` in `app-shell/slack/.env.local` and reload.",
      );
      return;
    }
    const pendingId = appendBotText('…', true);
    try {
      const history = buildAgentHistory(feed, userText);
      const context = buildAgentContext(answers, Array.from(visitedTurns), activeTurnId);
      const reply = await askSlackbotAgent(history, context);
      resolveBotText(pendingId, reply);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      resolveBotText(pendingId, `⚠️ ${msg}`);
    }
  }

  function appendBotText(text: string, pending = false): string {
    const id = `agent-${feed.length}-${Math.floor(performance.now())}`;
    setFeed((prev) => [
      ...prev,
      { kind: 'botText', id, text, timestamp: formatTime(new Date()), pending },
    ]);
    return id;
  }

  function resolveBotText(id: string, text: string) {
    setFeed((prev) =>
      prev.map((item) =>
        item.kind === 'botText' && item.id === id
          ? { ...item, text, pending: false }
          : item,
      ),
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  function renderBotTurn(item: FeedItem & { kind: 'bot' }) {
    const turn = TURNS[item.turnId];
    if (!turn) return null;
    const isActive = item.turnId === activeTurnId;
    const ctx: TurnContext = {
      answers,
      goTo: (ids) => runTurns(ids),
      addUserLead: (l) => setUserLeads((p) => [l, ...p]),
      addUserAccount: (a) => setUserAccounts((p) => [a, ...p]),
      userLeads,
      userAccounts,
      visitedTurns,
      openCanvas: () => setActiveSlackbotTab('canvas'),
      setAnswer: (k, v) => setAnswers((prev) => ({ ...prev, [k]: v })),
    };
    return (
      <BotMessage key={item.id} timestamp={item.timestamp}>
        {turn.body(ctx)}
        {turn.quickReplies && (
          <QuickReplies
            replies={turn.quickReplies}
            disabled={!isActive}
            selectedId={selections[item.turnId]}
            onPick={(id, label) => handleChoice(item.turnId, { id, label })}
          />
        )}
        {turn.actions && (
          <ActionButtons
            buttons={turn.actions}
            disabled={!isActive}
            selectedId={selections[item.turnId]}
            onPick={(id, label) => handleChoice(item.turnId, { id, label })}
          />
        )}
      </BotMessage>
    );
  }

  const inFsFlow = Array.from(visitedTurns).some((id) => id.startsWith('fs:'));
  const slackbotTabs = inFsFlow
    ? [
        { id: 'messages', label: 'Messages', icon: 'message' as const, iconFilled: 'message-filled' as const },
        { id: 'canvas', label: 'Progress', icon: 'canvas-content' as const, iconFilled: 'canvas-content-filled' as const },
      ]
    : undefined;

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Slackbot" avatarSrc="images/avatar-apps/Slackbot.png">
        {slackbotTabs && (
          <ChannelTabBar
            activeTab={activeSlackbotTab}
            onTabChange={(id) => setActiveSlackbotTab(id === 'canvas' ? 'canvas' : 'messages')}
            tabs={slackbotTabs}
          />
        )}
      </ViewHeader>

      <div className={styles.contentArea}>
        {inFsFlow && (
          <div
            className={styles.canvasScroll}
            style={{ display: activeSlackbotTab === 'canvas' ? undefined : 'none' }}
          >
            <FsProgressCanvas visited={visitedTurns} answers={answers} />
          </div>
        )}
        <div
          ref={scrollRef}
          className={styles.scrollArea}
          style={{ display: activeSlackbotTab === 'canvas' && inFsFlow ? 'none' : undefined }}
        >
            {conversationStarted ? (
              <>
                <div className={styles.feedSpacer} />
                {feed.map((item) => {
                  if (item.kind === 'user') {
                    return (
                      <UserMessage
                        key={item.id}
                        name="Carmen Vega"
                        avatarSrc="images/avatar-photo/Carmen Vega.png"
                        text={item.text}
                        timestamp={item.timestamp}
                      />
                    );
                  }
                  if (item.kind === 'botText') {
                    return (
                      <BotMessage key={item.id} timestamp={item.timestamp}>
                        <AgentMarkdown text={item.text} pending={item.pending} />
                      </BotMessage>
                    );
                  }
                  return renderBotTurn(item);
                })}
              </>
            ) : (
              <div className={styles.onboarding}>
                <div className={styles.onboardingContent}>
                  <AppAvatarHeader
                    avatarSrc="images/avatar-apps/Slackbot.png"
                    name="Slackbot"
                    subtitle="Your AI assistant in Slack"
                    showNewBadge
                  />

                  {showGreeting && (
                    <div className={styles.greetingBlock}>
                      <p className={styles.greetingText} style={{ marginBottom: 0 }}>
                        Hey <strong>@Carmen Vega!</strong> I'm Slackbot — your AI assistant inside Slack. I can answer questions, surface insights, and take action on your behalf, all without leaving the conversations you're already in.
                      </p>
                    </div>
                  )}

                  {showPipeline && (
                    <div className={styles.nextStepsBlock}>
                      <p className={styles.nextStepsText}>What would you like to do next?</p>
                    </div>
                  )}

                  {showNextSteps && (
                    <div className={styles.promptsBlock}>
                      <PromptWell
                        prompts={PATH_PROMPTS}
                        onPromptClick={(id) => startPath(id)}
                      />
                      <p className={styles.promptsHint}>Or just message me directly below.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>

        <div className={styles.composer}>
          <MessageInput
            placeholder={pendingInput?.placeholder || 'Message Slackbot'}
            onSend={handleSend}
          />
        </div>
      </div>
    </div>
  );
}
