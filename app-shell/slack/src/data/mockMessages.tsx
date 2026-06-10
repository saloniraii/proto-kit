import type { MessageKitProps as MessageItemProps } from '../components/message-kit/message-kit';

const avatarBase = 'images/avatar-photo';

type MessageEntry =
  | { type: 'message'; props: MessageItemProps }
  | { type: 'divider'; variant: 'date' | 'new'; label?: string };

export const projectAcmeMessages: MessageEntry[] = [
  {
    type: 'message',
    props: {
      name: 'Lee Hao',
      avatarSrc: `${avatarBase}/Lee Hao.png`,
      timestamp: '5:16 PM',
      text: "I've been brainstorming some ideas. I think we should aim for a sleek and futuristic vibe, emphasizing the innovation behind Acme. Thoughts?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Matt Brewer',
      avatarSrc: `${avatarBase}/Matt Brewer.png`,
      timestamp: '5:17 PM',
      text: "I like that, Lee! It aligns with the product's unique features. @Zoe Maxwell, how do we plan to roll out our marketing materials?",
      reactions: [{ emoji: '✅', count: 1 }],
    },
  },
  {
    type: 'message',
    props: {
      name: 'Zoe Maxwell',
      avatarSrc: `${avatarBase}/Zoe Maxwell.png`,
      timestamp: '5:14 PM',
      statusEmoji: '👍',
      text: 'Great question, Matt. I think we should create a content calendar with key milestones. @Carmen Vega, can you help with that once you have some research findings?',
    },
  },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '11:30 AM',
      text: "Absolutely. I'll work on a preliminary calendar based on our initial research timeline.",
      reactions: [{ emoji: '🍿', count: 3 }],
    },
  },
  { type: 'divider', variant: 'date', label: 'Today' },
  {
    type: 'message',
    props: {
      name: 'Lee Hao',
      avatarSrc: `${avatarBase}/Lee Hao.png`,
      timestamp: '10:58 AM',
      text: (
        <span>
          {"Sounds like we're on the right track. "}
          <span style={{ color: 'var(--dt_color-content-hgl-1)' }}>@Zoe</span>
          {', when do we aim to launch this campaign?'}
        </span>
      ),
      reply: {
        avatarSrcs: [
          `${avatarBase}/Zoe Maxwell.png`,
          `${avatarBase}/Lee Hao.png`,
        ],
        count: 3,
        lastReplyText: 'Last reply today at 11:32 AM',
      },
    },
  },
  {
    type: 'message',
    props: {
      name: 'Zoe Maxwell',
      avatarSrc: `${avatarBase}/Zoe Maxwell.png`,
      timestamp: '11:27 AM',
      text: "Okay, let's aim for a soft launch in six weeks, with a full-blown launch in eight. That gives us some buffer for adjustments. Does that timeline work for everyone?",
    },
  },
  {
    type: 'message',
    props: {
      name: 'Matt Brewer',
      avatarSrc: `${avatarBase}/Matt Brewer.png`,
      timestamp: '5:17 PM',
      text: (
        <span>
          {'Works for me, '}
          <span style={{ color: 'var(--dt_color-content-hgl-1)' }}>@Zoe</span>
          {". I'll start brainstorming some campaign taglines and messaging ideas."}
        </span>
      ),
      reactions: [{ emoji: '🙌', count: 4 }],
    },
  },
  { type: 'divider', variant: 'new' },
  {
    type: 'message',
    props: {
      name: 'Carmen Vega',
      avatarSrc: `${avatarBase}/Carmen Vega.png`,
      timestamp: '11:30 AM',
      text: "I'll keep you all posted on the research progress. If you need anything specific, just let me know.",
      reactions: [{ emoji: '🍿', count: 3 }],
      reply: {
        avatarSrcs: [`${avatarBase}/Zoe Maxwell.png`],
        count: 1,
        lastReplyText: 'Last reply today at 10:00 AM',
      },
    },
  },
  {
    type: 'message',
    props: {
      name: 'Zoe Maxwell',
      avatarSrc: `${avatarBase}/Zoe Maxwell.png`,
      timestamp: '11:30 AM',
      text: "Perfect! Let's stay on track and keep this channel our main hub for Project Acme updates. Thanks, team!",
    },
  },
];
