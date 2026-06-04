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

import { useState, useEffect, useRef, type ReactNode } from 'react';
import { ConversationHeader } from '../molecules/ConversationHeader';
import { AppAvatarHeader } from '../molecules/AppAvatarHeader';
import { PromptWell } from '../molecules/PromptWell';
import { MessageComposer } from '../molecules/MessageComposer';
import { LeadEntity } from '../molecules/WorkObjectEntity';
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
} from '../molecules/SlackbotBlocks';

// ─── Types ──────────────────────────────────────────────────────────────────

interface SlackbotConversationViewProps {
  onLeadClick?: () => void;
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
    iconColor: 'var(--color-flamingo-60)',
    title: 'Tell me about your business',
    subtitle: 'Personalize your setup',
  },
  {
    id: 'path:pipeline',
    icon: 'sf-lead' as const,
    iconColor: 'var(--color-ocean-60)',
    title: 'Build your pipeline',
    subtitle: 'Add leads & start tracking',
  },
  {
    id: 'path:accounts',
    icon: 'sf-opportunity' as const,
    iconColor: 'var(--color-sunflower-60)',
    title: 'Research your accounts',
    subtitle: 'Generate an Account Brief',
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
              backgroundColor: 'var(--color-white)',
              border: '1px solid var(--outline-tertiary)',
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
          statusColor="var(--color-ocean-50)"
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
            border: '2px dashed var(--outline-secondary)',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'var(--surface-highlight-1)',
            color: 'var(--content-secondary)',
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
            border: '2px dashed var(--outline-secondary)',
            borderRadius: '10px',
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'var(--surface-highlight-1)',
            color: 'var(--content-secondary)',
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
      <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--content-secondary)' }}>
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
};

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: '12px' }}>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '12px',
          color: 'var(--content-tertiary)',
          minWidth: '80px',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--content-primary)',
        }}
      >
        {value}
      </span>
    </div>
  );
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
  | { kind: 'bot'; id: string; turnId: string; timestamp: string; chained: boolean };

// ─── Component ──────────────────────────────────────────────────────────────

export function SlackbotConversationView({ onLeadClick }: SlackbotConversationViewProps) {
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

    // If we're waiting on input for a turn, capture it and advance.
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

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        height: '100%',
        width: '100%',
        borderTopRightRadius: '6px',
        borderBottomRightRadius: '6px',
        boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
        position: 'relative',
        isolation: 'isolate',
      }}
    >
      {/* Header */}
      <ConversationHeader channelName="Slackbot" avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png" />

      {/* Content area */}
      <div
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          minHeight: '1px',
          width: '100%',
          position: 'relative',
          zIndex: 1,
        }}
      >
      {/* ── Scrollable content area ── */}
      <div
        ref={scrollRef}
        style={{
          display: 'flex',
          flex: '1 0 0',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-end',
          minHeight: '1px',
          width: '100%',
          overflowX: 'clip',
          overflowY: 'auto',
          paddingBottom: '12px',
        }}
      >
        {conversationStarted ? (
          <>
            <div style={{ flex: 1 }} />
            {feed.map((item) =>
              item.kind === 'user' ? (
                <UserMessage
                  key={item.id}
                  name="Carmen Vega"
                  avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
                  text={item.text}
                  timestamp={item.timestamp}
                />
              ) : (
                renderBotTurn(item)
              )
            )}
          </>
        ) : (
          // ── Onboarding mode (Step 1 — Welcome) ──
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              paddingTop: '48px',
              paddingBottom: '48px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                maxWidth: '800px',
                width: '100%',
                paddingLeft: '20px',
                paddingRight: '20px',
              }}
            >
              <AppAvatarHeader
                avatarSrc="/pages/a-rice/slackcrm-hg/images/avatar-apps/Slackbot.png"
                name="Slackbot"
                subtitle="Your AI assistant in Slack"
                showNewBadge
              />

              {showGreeting && (
                <div
                  style={{
                    paddingTop: '16px',
                    paddingBottom: '8px',
                    animation: 'fadeIn 0.8s ease-out',
                    width: '100%',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: 'var(--text-base)',
                      lineHeight: '22px',
                      color: 'var(--content-primary)',
                      margin: 0,
                      marginBottom: '12px',
                    }}
                  >
                    Hey <strong>@Carmen Vega!</strong> I'm Slackbot — your AI assistant inside Slack. I can answer questions, surface insights, and take action on your behalf, all without leaving the conversations you're already in.
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: 'var(--text-base)',
                      lineHeight: '22px',
                      color: 'var(--content-primary)',
                      margin: 0,
                    }}
                  >
                    To get you started, I created you as your first <strong>Lead</strong>:
                  </p>
                </div>
              )}

              {showSetupHeader && (
                <div
                  style={{
                    paddingTop: '12px',
                    paddingBottom: '8px',
                    animation: 'fadeIn 0.6s ease-out',
                    width: '100%',
                  }}
                >
                  <LeadEntity
                    name="Carmen Vega"
                    company="Acme Inc"
                    title="Senior Business Operations Manager"
                    status="New"
                    statusColor="var(--color-ocean-50)"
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
                <div
                  style={{
                    paddingTop: '20px',
                    paddingBottom: '4px',
                    animation: 'fadeIn 0.6s ease-out',
                    width: '100%',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 400,
                      fontSize: 'var(--text-base)',
                      lineHeight: '22px',
                      color: 'var(--content-primary)',
                      margin: 0,
                    }}
                  >
                    What would you like to do next?
                  </p>
                </div>
              )}

              {showNextSteps && (
                <div style={{ width: '100%', animation: 'fadeIn 0.6s ease-out' }}>
                  <PromptWell
                    prompts={PATH_PROMPTS}
                    onPromptClick={(id) => startPath(id)}
                  />
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '12px',
                      color: 'var(--content-tertiary)',
                      margin: 0,
                    }}
                  >
                    Or just message me directly below.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Message Composer ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          paddingBottom: '24px',
          paddingLeft: '20px',
          paddingRight: '20px',
          flexShrink: 0,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <MessageComposer
          placeholder={pendingInput?.placeholder || 'Message Slackbot'}
          onSend={handleSend}
        />
      </div>
      </div>
    </div>
  );
}
