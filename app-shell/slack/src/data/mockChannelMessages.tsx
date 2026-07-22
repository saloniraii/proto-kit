import type { MessageKitProps } from '../components/message-kit/message-kit';
import type { MessageBlock } from '../components/block-kit';

const avatarBase = 'images/avatar-photo';
const appAvatarBase = 'images/avatar-apps';

type MessageEntry =
  | { type: 'message'; props: MessageKitProps }
  | { type: 'divider'; variant: 'date' | 'new'; label?: string };

// ─── #general — Mix of human text + bot notifications ─────────────────────

export const generalMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Lisa Zhang',
      avatarSrc: `${avatarBase}/Lisa Zhang.png`,
      timestamp: '9:14 AM',
      text: "Good morning team! Quick reminder: all-hands is at 2pm today. Please have your updates ready.",
      reactions: [{ emoji: '👍', count: 5 }, { emoji: '📝', count: 2 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: '9:30 AM',
      isBot: true,
      blocks: [
        {
          type: 'section',
          text: <><strong>New lead assigned to you</strong><br />Carmen Vega from Acme Inc has been added to your pipeline.</>,
          fields: [
            { label: 'Company', value: 'Acme Inc' },
            { label: 'Source', value: 'Website Form' },
            { label: 'Priority', value: 'High' },
            { label: 'Owner', value: 'Lisa Zhang' },
          ],
        },
        { type: 'actions', buttons: [{ id: 'view-lead', label: 'View Lead', variant: 'primary' }, { id: 'dismiss', label: 'Dismiss' }] },
        { type: 'context', elements: ['Posted via Salesforce CRM · Lead Notifications'] },
      ],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Harry Boone',
      avatarSrc: `${avatarBase}/Harry Boone.png`,
      timestamp: '9:45 AM',
      text: "Has anyone tried the new Figma plugin? Curious if it's worth the switch from our current workflow.",
      reply: {
        avatarSrcs: [`${avatarBase}/Fathima Parveen.png`, `${avatarBase}/Lisa Zhang.png`],
        count: 4,
        lastReplyText: 'Last reply today at 10:12 AM',
      },
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Polly',
      avatarSrc: `${appAvatarBase}/Polly.png`,
      timestamp: '10:00 AM',
      isBot: true,
      appBadge: 'APP',
      blocks: [
        { type: 'header', text: '📊 Weekly Pulse Check' },
        {
          type: 'section',
          text: <>How are you feeling about this sprint?</>,
        },
        {
          type: 'actions',
          buttons: [
            { id: 'great', label: '🟢 Great' },
            { id: 'ok', label: '🟡 Okay' },
            { id: 'struggling', label: '🔴 Struggling' },
          ],
        },
        { type: 'context', elements: ['3 of 8 team members have responded'] },
      ],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Lee Hao',
      avatarSrc: `${avatarBase}/Lee Hao.png`,
      timestamp: '10:22 AM',
      text: "Just pushed the new API changes to staging. Can someone review before EOD?",
      reactions: [{ emoji: '👀', count: 2 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Fathima Parveen',
      avatarSrc: `${avatarBase}/Fathima Parveen.png`,
      timestamp: '10:35 AM',
      text: "On it! I'll take a look after lunch.",
    },
  },
];

// ─── #sales — App messages with rich blocks ───────────────────────────────

export const salesMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: '8:00 AM',
      isBot: true,
      blocks: [
        { type: 'header', text: '📈 Daily Pipeline Summary' },
        {
          type: 'section',
          text: <>Here's your pipeline status for today:</>,
          fields: [
            { label: 'Open Deals', value: '12' },
            { label: 'Total Value', value: '$2.4M' },
            { label: 'Closing This Week', value: '3' },
            { label: 'At Risk', value: '1' },
          ],
        },
        { type: 'divider' },
        {
          type: 'section',
          text: <><strong>⚠️ At-Risk Deal:</strong> Globex Inc ($450K) — no activity in 14 days</>,
        },
        {
          type: 'actions',
          buttons: [
            { id: 'view-pipeline', label: 'View Full Pipeline', variant: 'primary' },
            { id: 'schedule-followup', label: 'Schedule Follow-up' },
          ],
        },
        { type: 'context', elements: ['Updated daily at 8:00 AM · Salesforce CRM'] },
      ],
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: '9:15 AM',
      isBot: true,
      blocks: [
        {
          type: 'section',
          text: <><strong>🎉 Deal Closed!</strong><br />Lee Hao closed <strong>Initech</strong> for <strong>$320,000</strong></>,
          fields: [
            { label: 'Account', value: 'Initech' },
            { label: 'Close Date', value: 'Today' },
            { label: 'Sales Cycle', value: '45 days' },
            { label: 'Rep', value: 'Lee Hao' },
          ],
        },
        { type: 'context', elements: ['🏆 Team total this quarter: $1.8M / $3M target'] },
      ],
      reactions: [{ emoji: '🎉', count: 6 }, { emoji: '💰', count: 3 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Lee Hao',
      avatarSrc: `${avatarBase}/Lee Hao.png`,
      timestamp: '9:18 AM',
      text: "Thanks team! That Initech deal was a grind but we got there. Their CTO was the final holdout — demo last week sealed it.",
      reactions: [{ emoji: '🙌', count: 4 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Lisa Zhang',
      avatarSrc: `${avatarBase}/Lisa Zhang.png`,
      timestamp: '9:20 AM',
      text: "Amazing work Alex! 🎊 That puts us at 60% of target with 6 weeks left. Very doable.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: '11:00 AM',
      isBot: true,
      blocks: [
        {
          type: 'section',
          text: <><strong>📅 Meeting Reminder</strong><br />Discovery call with <strong>Umbrella Ltd</strong> in 30 minutes</>,
          fields: [
            { label: 'Contact', value: 'Maria Santos (VP Sales)' },
            { label: 'Deal Value', value: '$180K' },
            { label: 'Stage', value: 'Discovery' },
            { label: 'Prep Doc', value: 'Account Brief ready' },
          ],
        },
        {
          type: 'actions',
          buttons: [
            { id: 'join-call', label: 'Join Call', variant: 'primary' },
            { id: 'view-brief', label: 'View Account Brief' },
            { id: 'reschedule', label: 'Reschedule' },
          ],
        },
      ],
    },
  },
];

// ─── #deals-won — Image-heavy celebration messages ────────────────────────

export const dealsWonMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: 'Yesterday at 4:45 PM',
      isBot: true,
      blocks: [
        { type: 'header', text: '🏆 Deal of the Week' },
        {
          type: 'section',
          text: <>Congratulations to <strong>Fathima Parveen</strong> for closing the largest deal this quarter!</>,
          fields: [
            { label: 'Account', value: 'Cyberdyne Systems' },
            { label: 'Value', value: '$890,000' },
            { label: 'Product', value: 'Enterprise Suite' },
            { label: 'Sales Cycle', value: '67 days' },
          ],
        },
        {
          type: 'image',
          src: 'images/placeholder-chart.svg',
          alt: 'Deal progression chart',
          title: 'Deal progression: Discovery → Proposal → Negotiation → Closed Won',
        },
        { type: 'context', elements: ['Posted by Salesforce CRM · Weekly Deals Digest'] },
      ],
      reactions: [{ emoji: '🎉', count: 12 }, { emoji: '🏆', count: 8 }, { emoji: '💪', count: 5 }],
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Fathima Parveen',
      avatarSrc: `${avatarBase}/Fathima Parveen.png`,
      timestamp: '9:00 AM',
      text: "Thank you everyone! This was truly a team effort. Special shoutout to Marcus for the technical deep-dive that won over their engineering team.",
      reactions: [{ emoji: '❤️', count: 7 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Harry Boone',
      avatarSrc: `${avatarBase}/Harry Boone.png`,
      timestamp: '9:05 AM',
      text: "Happy to help! Their security team asked some tough questions but we had all the answers ready. Great prep work from the whole crew.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Salesforce CRM',
      avatarSrc: `${appAvatarBase}/Salesforce.png`,
      timestamp: '10:30 AM',
      isBot: true,
      blocks: [
        {
          type: 'section',
          text: <><strong>🎯 New Deal Closed</strong><br />Lisa Zhang closed <strong>NovaTech</strong> for <strong>$125,000</strong></>,
          fields: [
            { label: 'Account', value: 'NovaTech' },
            { label: 'Value', value: '$125,000' },
            { label: 'Product', value: 'Team Plan' },
            { label: 'Close Date', value: 'Today' },
          ],
        },
        {
          type: 'actions',
          buttons: [
            { id: 'congrats', label: '🎉 Congrats!', variant: 'primary' },
            { id: 'view-deal', label: 'View Deal' },
          ],
        },
      ],
      reactions: [{ emoji: '🎉', count: 4 }],
    },
  },
];

// ─── DM: Faisal Hasan & Carmen — Q1 strategy ─────────────────────────────

export const dmFaisalMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '2:15 PM',
      text: "Hey Carmen — do you have a few minutes to talk strategy for next quarter? I've been thinking about where we should double down.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '2:18 PM',
      text: "Absolutely. I was actually going to reach out about the same thing. What's on your mind?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '2:20 PM',
      text: "So we're at 60% of target with 6 weeks left. I think we need to pick between two strategies: go wide with outbound to new accounts, or go deep with the 3-4 enterprise prospects already in pipeline.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '2:22 PM',
      text: "I'd lean toward going deep. Cyberdyne and Umbrella Ltd alone could cover our gap if we close them. New outbound takes 60+ days to convert — that won't land this quarter.",
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '9:05 AM',
      text: "Good point. Let's focus energy on Cyberdyne ($890K) and Umbrella ($180K). I'll draft a close plan for each — can you pull together the account briefs so we have fresh talking points?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '9:08 AM',
      text: "On it. I'll have the briefs ready by EOD tomorrow. Should I also flag any at-risk signals from the CRM data? The Globex deal has been quiet for two weeks.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '9:10 AM',
      text: "Yes please — let's not lose one while chasing the others. Maybe a quick \"just checking in\" to their VP this week would be smart. I can draft something if you pull the context.",
      reactions: [{ emoji: '👍', count: 1 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '9:12 AM',
      text: "Perfect. I'll get you the Globex context first since that's the most time-sensitive. Let's sync again Thursday to see where everything stands.",
    },
  },
  { type: 'divider', variant: 'new' },
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '2:41 PM',
      text: "Quick update — just got off a call with the Cyberdyne CTO. He's bringing their CFO into the next meeting, which is a great sign. Sounds like budget approval is the last gate.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Faisal Hasan',
      avatarSrc: `${avatarBase}/Faisal Hasan.png`,
      timestamp: '2:43 PM',
      text: "Also — can we bump up the Thursday sync to Wednesday? I want to make sure we have the close plan locked before their internal review on Friday.",
    },
  },
];

// ─── DM: Lisa Dawson & Carmen — Email campaigns ──────────────────────────

export const dmLisaMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Lisa Dawson',
      avatarSrc: `${avatarBase}/Lisa Dawson.png`,
      timestamp: '11:30 AM',
      text: "Carmen! I've been looking at the opportunities in the pipeline and thinking about which ones would benefit from a targeted email sequence. Got a few ideas.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '11:33 AM',
      text: "Ooh, love it. What are you thinking? We have a few deals that have gone quiet — maybe a nurture campaign could warm them back up?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Lisa Dawson',
      avatarSrc: `${avatarBase}/Lisa Dawson.png`,
      timestamp: '11:35 AM',
      text: "Exactly. I'm thinking three tiers:\n\n1. **Re-engagement** — for stalled deals (Globex, Umbrella Ltd). Short, personal, \"saw something relevant\" angle.\n2. **Accelerator** — for active deals nearing close. Case studies and ROI proof points.\n3. **Expansion** — for closed accounts where we can upsell.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '11:38 AM',
      text: "That's solid. The re-engagement tier is the most urgent — Globex hasn't responded in 14 days. What kind of subject line are you thinking? We need something that doesn't feel like a typical follow-up.",
      reactions: [{ emoji: '💡', count: 1 }],
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Lisa Dawson',
      avatarSrc: `${avatarBase}/Lisa Dawson.png`,
      timestamp: '9:45 AM',
      text: "I drafted a few options for the re-engagement emails. Something like \"Quick thought on [their recent initiative]\" — super personalized, references something they actually announced recently. No generic \"just checking in\" energy.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '9:48 AM',
      text: "Love that approach. Can you share the drafts? I'll cross-reference with the account briefs to make sure we're hitting the right pain points for each.",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Lisa Dawson',
      avatarSrc: `${avatarBase}/Lisa Dawson.png`,
      timestamp: '9:50 AM',
      text: "Sending now! I also want to A/B test the accelerator emails — one version leading with a customer story, another leading with hard metrics. Thoughts on which to prioritize for Cyberdyne?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '9:53 AM',
      text: "For Cyberdyne I'd lead with metrics. Their CTO is very data-driven — we won the last meeting with the ROI calculator. Save the story angle for Umbrella Ltd where the VP is more relationship-oriented.",
      reactions: [{ emoji: '🎯', count: 1 }],
    },
  },
];

// ─── Channel ID → Message dataset mapping ─────────────────────────────────

export const channelMessageMap: Record<string, MessageEntry[]> = {
  general: generalMessages,
  sales: salesMessages,
  'deals-won': dealsWonMessages,
  'dm-faisal': dmFaisalMessages,
  'dm-lisa': dmLisaMessages,
  unreads: [],
  threads: [],
  drafts: [],
};
