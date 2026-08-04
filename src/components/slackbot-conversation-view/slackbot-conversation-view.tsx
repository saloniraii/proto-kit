import { useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import { ViewHeader } from '@slack/components/view-header/view-header';
import { AppAvatarHeader } from '@slack/components/app-avatar-header/app-avatar-header';
import { PromptWell } from '@slack/components/prompt-well/prompt-well';
import { MessageInput } from '@slack/components/message-input/message-input';
import { LeadEntity } from '@slack/components/work-object-entity/work-object-entity';
import {
  BotMessage,
  UserMessage,
  SalesTracker,
  AccountList,
  AccountBrief,
  type PipelineLead,
  type AccountSummary,
} from '@slack/components/slackbot-blocks/slackbot-blocks';
import { generateReply, isLlmConfigured } from '@lib/slackbot-ai/llm-client';
import type { BlockInstruction, ChatTurn, ToolCallInfo } from '@lib/slackbot-ai/types';
import {
  ActionsBlock,
  RichTextBlock,
  CardBlock,
  EmailBlock,
  DropZoneBlock,
} from '@slack/components/block-kit';
import styles from './slackbot-conversation-view.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

interface SlackbotConversationViewProps {
  onLeadClick?: () => void;
}

type Choice = { id: string; label: string };

interface BotTurn {
  id: string;
  body: (ctx: TurnContext) => ReactNode;
  quickReplies?: Choice[];
  actions?: (Choice & { variant?: 'primary' | 'secondary' })[];
  input?: { placeholder: string; field: string };
  next?: (answer: AnswerEvent, ctx: TurnContext) => string[] | undefined;
  autoAdvanceTo?: string[];
  autoAdvanceMs?: number;
  chained?: boolean;
}

type AnswerEvent =
  | { type: 'choice'; id: string; label: string }
  | { type: 'input'; field: string; value: string };

interface TurnContext {
  answers: Record<string, string>;
  goTo: (ids: string[]) => void;
  addUserLead: (lead: PipelineLead) => void;
  addUserAccount: (account: AccountSummary) => void;
  userLeads: PipelineLead[];
  userAccounts: AccountSummary[];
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
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.summaryRow}>
      <span className={styles.summaryLabel}>{label}</span>
      <span className={styles.summaryValue}>{value}</span>
    </div>
  );
}

// ─── Turn Script ────────────────────────────────────────────────────────────

const TURNS: Record<string, BotTurn> = {
  // ─── PATH 1: Tell me about your business ──────────────────────────────────
  'business:intro': {
    id: 'business:intro',
    body: () => (
      <RichTextBlock>
        <p>Awesome — let's get to know your business so I can tailor your CRM. A few quick questions.</p>
      </RichTextBlock>
    ),
    autoAdvanceTo: ['business:industry'],
    autoAdvanceMs: 600,
  },
  'business:industry': {
    id: 'business:industry',
    body: () => (
      <RichTextBlock>
        <p>What industry are you in?</p>
      </RichTextBlock>
    ),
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
    body: () => (
      <RichTextBlock>
        <p>How many employees does your company have?</p>
      </RichTextBlock>
    ),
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
    body: () => (
      <RichTextBlock>
        <p>Who is your ideal customer?</p>
      </RichTextBlock>
    ),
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
        <RichTextBlock>
          <p>Here's what I learned about your business:</p>
          <CardBlock maxWidth="420px">
            <SummaryRow label="Industry" value={answers.industry || '—'} />
            <SummaryRow label="Team size" value={answers.size || '—'} />
            <SummaryRow label="ICP" value={answers.icp || '—'} />
          </CardBlock>
          <p>Based on this, I recommend:</p>
          <ul>
            {recs.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p>Ready to build your pipeline?</p>
        </RichTextBlock>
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
      <RichTextBlock>
        <p>
          One of the core benefits of Slack CRM is having all your leads in one place. How would you
          like to get started?
        </p>
      </RichTextBlock>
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
        <RichTextBlock>
          <p>
            Perfect — your sample lead is already in your <strong>Sales Tracker</strong>. Here's
            your pipeline so far:
          </p>
          <SalesTracker leads={leads} />
          <p>
            This is your home base for managing deals — move leads through stages, log activities,
            and get AI suggestions right here. Want a quick guided tour?
          </p>
        </RichTextBlock>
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
      <RichTextBlock>
        <p>Let's create your first lead. What's their full name?</p>
      </RichTextBlock>
    ),
    input: { placeholder: 'e.g. Jane Smith', field: 'lead.name' },
    next: () => ['pipeline:manual-company'],
  },
  'pipeline:manual-company': {
    id: 'pipeline:manual-company',
    body: () => (
      <RichTextBlock>
        <p>Got it. What company are they at?</p>
      </RichTextBlock>
    ),
    input: { placeholder: 'e.g. Acme Corp', field: 'lead.company' },
    next: () => ['pipeline:manual-email'],
  },
  'pipeline:manual-email': {
    id: 'pipeline:manual-email',
    body: () => (
      <RichTextBlock>
        <p>What's their email?</p>
      </RichTextBlock>
    ),
    input: { placeholder: 'e.g. jane@acme.com', field: 'lead.email' },
    next: () => ['pipeline:manual-stage'],
  },
  'pipeline:manual-stage': {
    id: 'pipeline:manual-stage',
    body: () => (
      <RichTextBlock>
        <p>And what stage are they in?</p>
      </RichTextBlock>
    ),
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
      <RichTextBlock>
        <p>Lead created — nice work.</p>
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
      </RichTextBlock>
    ),
    autoAdvanceTo: ['pipeline:sample'],
    autoAdvanceMs: 800,
  },
  'pipeline:csv': {
    id: 'pipeline:csv',
    body: () => (
      <RichTextBlock>
        <p>Drag and drop your CSV here in Slack and I'll import it automatically.</p>
        <DropZoneBlock label="📄 leads.csv — drag & drop or click to browse" />
      </RichTextBlock>
    ),
    actions: [{ id: 'simulate', label: 'Simulate upload', variant: 'primary' }],
    next: () => ['pipeline:csv-success'],
  },
  'pipeline:csv-success': {
    id: 'pipeline:csv-success',
    body: () => (
      <RichTextBlock>
        <p>&#x2705; 12 leads imported successfully. Here's a preview:</p>
        <SalesTracker leads={SAMPLE_PIPELINE.slice(0, 5)} />
        <p>Want a quick guided tour of your Sales Tracker?</p>
      </RichTextBlock>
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
      <RichTextBlock>
        <p>
          <strong>1 / 3 — Pipeline view.</strong> Each column represents a stage in your sales
          process. Drag leads between stages to move them along.
        </p>
      </RichTextBlock>
    ),
    actions: [{ id: 'next', label: 'Next →', variant: 'primary' }],
    next: () => ['pipeline:tour-2'],
  },
  'pipeline:tour-2': {
    id: 'pipeline:tour-2',
    body: () => (
      <RichTextBlock>
        <p>
          <strong>2 / 3 — Lead detail.</strong> Click any lead to see details, log a call, or send an
          email — all without leaving Slack.
        </p>
      </RichTextBlock>
    ),
    actions: [{ id: 'next', label: 'Next →', variant: 'primary' }],
    next: () => ['pipeline:tour-3'],
  },
  'pipeline:tour-3': {
    id: 'pipeline:tour-3',
    body: () => (
      <RichTextBlock>
        <p>
          <strong>3 / 3 — AI suggestions.</strong> I'll surface recommended next actions
          automatically. You're all set! 🎉
        </p>
      </RichTextBlock>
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
      <RichTextBlock>
        <p>
          Sounds good — your pipeline is ready whenever you are. Let me know if you'd like to research
          an account or build a meeting brief next.
        </p>
      </RichTextBlock>
    ),
  },

  // ─── PATH 3: Research your accounts ───────────────────────────────────────
  'accounts:intro': {
    id: 'accounts:intro',
    body: () => (
      <RichTextBlock>
        <p>Let's get your target accounts set up. How would you like to start?</p>
      </RichTextBlock>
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
      <RichTextBlock>
        <p>
          Done — I've created an account for your company. Here are your top target accounts based
          on your profile:
        </p>
        <AccountList accounts={SAMPLE_ACCOUNTS} />
        <p>
          Want me to generate a full <strong>Account Brief</strong> for Acme Corp? I'll research
          their business, identify decision-makers, and surface talking points for your first
          meeting.
        </p>
      </RichTextBlock>
    ),
    actions: [{ id: 'brief', label: 'Yes, generate Account Brief', variant: 'primary' }],
    next: () => ['accounts:researching'],
  },
  'accounts:manual-name': {
    id: 'accounts:manual-name',
    body: () => (
      <RichTextBlock>
        <p>Got it. What's the company name?</p>
      </RichTextBlock>
    ),
    input: { placeholder: 'e.g. Acme Corp', field: 'account.name' },
    next: () => ['accounts:manual-industry'],
  },
  'accounts:manual-industry': {
    id: 'accounts:manual-industry',
    body: () => (
      <RichTextBlock>
        <p>What industry are they in?</p>
      </RichTextBlock>
    ),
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
      <RichTextBlock>
        <p>Drag and drop your CSV of accounts and I'll import it automatically.</p>
        <DropZoneBlock label="📄 accounts.csv — drag & drop or click to browse" />
      </RichTextBlock>
    ),
    actions: [{ id: 'simulate', label: 'Simulate upload', variant: 'primary' }],
    next: () => ['accounts:csv-success'],
  },
  'accounts:csv-success': {
    id: 'accounts:csv-success',
    body: () => (
      <RichTextBlock>
        <p>&#x2705; 8 accounts imported successfully.</p>
        <AccountList accounts={SAMPLE_ACCOUNTS} />
      </RichTextBlock>
    ),
    autoAdvanceTo: ['accounts:offer-brief'],
    autoAdvanceMs: 700,
  },
  'accounts:offer-brief': {
    id: 'accounts:offer-brief',
    body: () => (
      <RichTextBlock>
        <p>
          Want me to generate a full <strong>Account Brief</strong> for Acme Corp?
        </p>
      </RichTextBlock>
    ),
    actions: [{ id: 'brief', label: 'Yes, generate Account Brief', variant: 'primary' }],
    next: () => ['accounts:researching'],
  },
  'accounts:researching': {
    id: 'accounts:researching',
    body: () => (
      <RichTextBlock>
        <p className={styles.researchingText}>Researching Acme Corp… 🔍</p>
      </RichTextBlock>
    ),
    autoAdvanceTo: ['accounts:brief'],
    autoAdvanceMs: 1500,
  },
  'accounts:brief': {
    id: 'accounts:brief',
    body: ({ answers }) => {
      const industry = answers.industry || 'FinTech';
      return (
        <RichTextBlock>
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
                  <ul>
                    <li>Matches your ICP ({industry}, Mid-Market)</li>
                    <li>Currently using a competitor CRM (HubSpot)</li>
                    <li>Recent funding round suggests growth investment ahead</li>
                  </ul>
                ),
              },
              {
                heading: 'Key decision makers',
                body: (
                  <ul>
                    <li>Jane Smith — VP of Sales</li>
                    <li>Marcus Lee — CTO</li>
                  </ul>
                ),
              },
              {
                heading: 'Recommended talking points',
                body: (
                  <ul>
                    <li>"We can migrate your HubSpot data in under 48 hours"</li>
                    <li>"Our {industry} sales stage templates are built for compliance-heavy deals"</li>
                  </ul>
                ),
              },
            ]}
          />
          <p>
            I found key contacts at Acme Corp. Want me to draft an outreach email for Jane Smith?
          </p>
        </RichTextBlock>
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
      <RichTextBlock>
        <p>Here's a draft outreach email:</p>
        <EmailDraftWrapper onSent={() => goTo(['accounts:email-sent'])} />
      </RichTextBlock>
    ),
  },
  'accounts:email-sent': {
    id: 'accounts:email-sent',
    body: () => (
      <RichTextBlock>
        <p>&#x2705; Email sent to Jane Smith. I'll let you know when she replies.</p>
      </RichTextBlock>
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
      <RichTextBlock>
        <p>Sounds good — your accounts are ready whenever you are.</p>
      </RichTextBlock>
    ),
  },
};

// EmailDraftWrapper self-manages its sent state so both the scripted turn
// flow and the LLM flow can share it. Uses `EmailBlock` under the hood.
// Accepts optional to/subject/body so scripted turns can call it bare
// and the LLM's `email-draft` block can pass generated content.
interface EmailDraftWrapperProps {
  to?: string;
  subject?: string;
  body?: string;
  onSent: () => void;
}

const DEFAULT_EMAIL_TO = 'jane.smith@acmecorp.com';
const DEFAULT_EMAIL_SUBJECT = "Modernize Acme Corp's sales process with Slack CRM";
const DEFAULT_EMAIL_BODY = `Hi Jane,

I noticed Acme Corp is scaling fast following your recent Series B — congrats! I'd love to show you how Slack CRM can help your team close deals faster with less manual work, right inside the conversations you're already having.

Open to a quick 20-minute intro next week?

— Carmen`;

function EmailDraftWrapper({
  to = DEFAULT_EMAIL_TO,
  subject = DEFAULT_EMAIL_SUBJECT,
  body = DEFAULT_EMAIL_BODY,
  onSent,
}: EmailDraftWrapperProps) {
  const [sent, setSent] = useState(false);
  return (
    <EmailBlock
      to={to}
      subject={subject}
      body={body}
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
  | {
      kind: 'bot-llm';
      id: string;
      timestamp: string;
      /** Text response from the LLM. Empty if only a block was returned. */
      text: string;
      /** Optional rich block the LLM asked us to render. */
      block?: BlockInstruction;
      toolCall?: ToolCallInfo;
      /** While true, render a typing indicator instead of the body. */
      pending?: boolean;
    };

// ─── Component ──────────────────────────────────────────────────────────────

export function SlackbotConversationView({ onLeadClick }: SlackbotConversationViewProps) {
  const [showGreeting, setShowGreeting] = useState(false);
  const [showSetupHeader, setShowSetupHeader] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);
  const [showNextSteps, setShowNextSteps] = useState(false);

  const [conversationStarted, setConversationStarted] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [userLeads, setUserLeads] = useState<PipelineLead[]>([]);
  const [userAccounts, setUserAccounts] = useState<AccountSummary[]>([]);
  const [pendingInput, setPendingInput] = useState<{ placeholder: string; field: string } | null>(null);
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<string, string>>({});
  /**
   * Demo mode forces the scripted state-machine path and disables the LLM
   * fallback. Useful for live/stage demos where you want predictable replies.
   * When off (default), free-text input that isn't part of a scripted slot
   * goes to the configured LLM gateway.
   */
  const [demoMode, setDemoMode] = useState(false);
  /** Memoized: is the LLM configured at all (env vars present)? */
  const llmAvailable = useMemo(() => isLlmConfigured(), []);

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
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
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

    const turn = TURNS[turnId];
    if (turn?.autoAdvanceTo && turn.autoAdvanceMs) {
      setTimeout(() => {
        runTurns(turn.autoAdvanceTo!);
      }, turn.autoAdvanceMs);
    }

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
    }
  }

  // ─── Choice handling ──────────────────────────────────────────────────────

  function handleChoice(turnId: string, choice: { id: string; label: string }) {
    if (turnId !== activeTurnId) return;
    appendUser(choice.label);
    setSelections((prev) => ({ ...prev, [turnId]: choice.id }));
    setActiveTurnId(null);
    const turn = TURNS[turnId];
    const ctx: TurnContext = {
      answers,
      goTo: (ids) => runTurns(ids),
      addUserLead: (l) => setUserLeads((p) => [l, ...p]),
      addUserAccount: (a) => setUserAccounts((p) => [a, ...p]),
      userLeads,
      userAccounts,
    };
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
      };
      setAnswers(ctx.answers);
      const nextIds = turn?.next?.({ type: 'input', field, value: text }, ctx);
      if (nextIds) setTimeout(() => runTurns(nextIds), 350);
      return;
    }

    // Free-text outside a scripted slot. If demo mode is on or no LLM is
    // configured, drop the message (this matches prior behavior). Otherwise,
    // dispatch to the LLM gateway.
    if (demoMode || !llmAvailable) return;
    void askLlm(text);
  }

  /**
   * Send the user's free-text message to the LLM gateway, with the
   * conversation history and a snapshot of the mock CRM data as context.
   * The reply is appended as a `bot-llm` feed item with optional rich block.
   */
  async function askLlm(userText: string) {
    const placeholderId = `llm-${Date.now()}`;
    setFeed((prev) => [
      ...prev,
      {
        kind: 'bot-llm',
        id: placeholderId,
        timestamp: formatTime(new Date()),
        text: '',
        pending: true,
      },
    ]);

    const history: ChatTurn[] = feed.flatMap<ChatTurn>((item) => {
      if (item.kind === 'user') return [{ role: 'user', content: item.text }];
      if (item.kind === 'bot-llm' && (item.text || item.toolCall)) {
        return [{ role: 'assistant', content: item.text, toolCall: item.toolCall }];
      }
      return [];
    });
    history.push({ role: 'user', content: userText });

    try {
      const reply = await generateReply(history, {
        pipeline: SAMPLE_PIPELINE,
        accounts: SAMPLE_ACCOUNTS,
        answers,
        userLeads,
        userAccounts,
      });
      setFeed((prev) =>
        prev.map((item) =>
          item.id === placeholderId && item.kind === 'bot-llm'
            ? { ...item, text: reply.text, block: reply.block, toolCall: reply.toolCall, pending: false }
            : item,
        ),
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong reaching the LLM gateway.';
      setFeed((prev) =>
        prev.map((item) =>
          item.id === placeholderId && item.kind === 'bot-llm'
            ? { ...item, text: `_Error: ${message}_`, pending: false }
            : item,
        ),
      );
    }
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
    };

    const actionButtons = turn.quickReplies || turn.actions;
    const buttonVariantMap = turn.actions
      ? Object.fromEntries(turn.actions.map((a) => [a.id, a.variant === 'secondary' ? 'default' as const : 'primary' as const]))
      : undefined;

    return (
      <BotMessage key={item.id} timestamp={item.timestamp}>
        {turn.body(ctx)}
        {actionButtons && (
          <ActionsBlock
            buttons={actionButtons.map((b) => ({
              id: b.id,
              label: b.label,
              variant: buttonVariantMap?.[b.id],
            }))}
            disabled={!isActive}
            selectedId={selections[item.turnId]}
            onPick={(id, label) => handleChoice(item.turnId, { id, label })}
          />
        )}
      </BotMessage>
    );
  }

  function renderBotLlmTurn(item: FeedItem & { kind: 'bot-llm' }) {
    return (
      <BotMessage key={item.id} timestamp={item.timestamp}>
        {item.pending ? (
          <p style={{ margin: 0, color: 'var(--dt_color-content-ter)', fontStyle: 'italic' }}>
            Slackbot is thinking…
          </p>
        ) : (
          <>
            {item.text && (
              <div className={styles.llmText}>
                <Markdown>{item.text}</Markdown>
              </div>
            )}
            {item.block && renderLlmBlock(item.block)}
          </>
        )}
      </BotMessage>
    );
  }

  /** Render a structured block returned by an LLM tool call. */
  function renderLlmBlock(block: BlockInstruction): ReactNode {
    switch (block.kind) {
      case 'sales-tracker':
        return <SalesTracker leads={block.leads} title={block.title} />;
      case 'account-brief':
        return (
          <AccountBrief
            accountName={block.accountName}
            subtitle={block.subtitle}
            sections={block.sections.map((s) => ({
              heading: s.heading,
              body: (
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              ),
            }))}
          />
        );
      case 'email-draft':
        return (
          <EmailDraftWrapper
            to={block.to}
            subject={block.subject}
            body={block.body}
            onSent={() => undefined}
          />
        );
      case 'account-list':
        return <AccountList accounts={block.accounts} />;
      default:
        return null;
    }
  }

  return (
    <div className={styles.root}>
      <ViewHeader channelName="Slackbot" avatarSrc={"images/avatar-apps/Slackbot.png"} />

      <div className={styles.contentArea}>
        <div ref={scrollRef} className={styles.scrollArea}>
          {conversationStarted ? (
            <>
              <div className={styles.feedSpacer} />
              {feed.map((item) => {
                if (item.kind === 'user') {
                  return (
                    <UserMessage
                      key={item.id}
                      name="Carmen Vega"
                      avatarSrc={"images/avatar-photo/Carmen Vega.png"}
                      text={item.text}
                      timestamp={item.timestamp}
                    />
                  );
                }
                if (item.kind === 'bot-llm') return renderBotLlmTurn(item);
                return renderBotTurn(item);
              })}
            </>
          ) : (
            <div className={styles.onboarding}>
              <div className={styles.onboardingContent}>
                <AppAvatarHeader
                  avatarSrc={"images/avatar-apps/Slackbot.png"}
                  name="Slackbot"
                  subtitle="Your AI assistant in Slack"
                  showNewBadge
                />

                {showGreeting && (
                  <div className={styles.greetingBlock}>
                    <p className={styles.greetingText}>
                      Hey <strong>@Carmen Vega!</strong> I'm Slackbot — your AI assistant inside Slack. I can answer questions, surface insights, and take action on your behalf, all without leaving the conversations you're already in.
                    </p>
                    <p className={styles.greetingText}>
                      To get you started, I created you as your first <strong>Lead</strong>:
                    </p>
                  </div>
                )}

                {showSetupHeader && (
                  <div className={styles.leadBlock}>
                    <LeadEntity
                      name="Carmen Vega"
                      company="Acme Inc"
                      title="Senior Business Operations Manager"
                      status="New"
                      statusColor="rgb(var(--dt_color-plt-ocean-50))"
                      fields={[
                        { label: 'Email', value: 'cvega@acmeinc.com' },
                        { label: 'Company', value: 'Acme Inc' },
                        { label: 'Owner', value: 'You' },
                      ]}
                      onClick={onLeadClick}
                    />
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

        {llmAvailable && (
          <div className={styles.modeRow}>
            <span>{demoMode ? 'Demo mode (scripted only)' : 'AI replies on'}</span>
            <button
              type="button"
              className={styles.modeToggle}
              onClick={() => setDemoMode((v) => !v)}
            >
              {demoMode ? 'Turn AI on' : 'Switch to demo'}
            </button>
          </div>
        )}

        <div className={styles.composer}>
          <MessageInput
            placeholder={
              pendingInput?.placeholder ||
              (llmAvailable && !demoMode ? 'Ask Slackbot anything…' : 'Message Slackbot')
            }
            onSend={handleSend}
          />
        </div>
      </div>
    </div>
  );
}
