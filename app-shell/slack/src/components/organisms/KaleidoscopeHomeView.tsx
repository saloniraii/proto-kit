import { useState } from 'react';
import { Icon } from '../atoms/Icon';

type ViewMode = 'home' | 'search-results' | 'collection' | 'history' | 'all-studies';

interface InsightCard {
  id: string;
  title: string;
  tldr: string;
  author: string;
  date: string;
  tags: string[];
  docUrl: string;
  emoji: string;
}

interface Collection {
  id: string;
  label: string;
  count: number;
  color: string;
}

const COLLECTIONS: Collection[] = [
  { id: 'onboarding', label: 'Onboarding & Setup', count: 14, color: 'var(--color-jade-60)' },
  { id: 'ai-adoption', label: 'AI Adoption', count: 18, color: 'var(--color-ocean-60)' },
  { id: 'slackcrm', label: 'SlackCRM', count: 10, color: 'var(--color-aubergine-60)' },
  { id: 'smb-lifecycle', label: 'SMB Lifecycle & Jobs', count: 13, color: 'var(--color-sunflower-60)' },
  { id: 'sales-planning', label: 'Sales Planning', count: 7, color: 'var(--color-paprika-60)' },
  { id: 'competitive', label: 'Competitive Intel', count: 8, color: 'var(--color-rose-60)' },
  { id: 'satisfaction', label: 'Satisfaction & NPS', count: 4, color: 'var(--color-lagoon-60)' },
  { id: 'partner', label: 'Partner Cloud', count: 3, color: 'var(--color-flamingo-60)' },
];

const INSIGHTS: InsightCard[] = [
  {
    id: '1',
    title: 'Relationship Intelligence Research',
    tldr: 'When sellers can manage an entire Buyer Group, they reduce late-stage deal stalls. Top skills: find people, identify problems, build momentum, remember details.',
    author: 'Susannah Lingo',
    date: 'Apr 27, 2026',
    tags: ['ai-adoption', 'sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1mQRYKsFRsFTN0NTao8Wmr8WYu1PGTM5exTTtbpvweto/edit',
    emoji: '🤝',
  },
  {
    id: '2',
    title: 'Sales Cloud Day 1 Setup in Slack',
    tldr: 'Day 1 setup is easily discoverable but unclear why Slack or how to return. Team invitations send before admins are ready.',
    author: 'Michelle McDonald',
    date: 'Apr 24, 2026',
    tags: ['onboarding', 'slackcrm'],
    docUrl: 'https://docs.google.com/presentation/d/1FHUvkhRyQiRy-Pb1jM-LNIoRmufNoPgQEag_DsbK65E/edit',
    emoji: '✨',
  },
  {
    id: '3',
    title: 'Arcade Video Testing for Onboarding',
    tldr: 'Video effectively orients users and builds confidence. Primary friction: perceived length from lack of progress cues and inability to control pacing.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 16, 2026',
    tags: ['onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1PPTQal2XdAp4Pugt33nKptQsgEtJUuEzTb5BDbKf_hA/edit',
    emoji: '🎬',
  },
  {
    id: '4',
    title: 'SMB Lifecycle Jobs Map',
    tldr: 'SMBs buy technology for specific business outcomes and labor efficiency. 7 operating truths and 15 durable jobs across 5 domains define the lifecycle.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 13, 2026',
    tags: ['smb-lifecycle', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/142zqZHtKypU_fLDCVxLglhhEQu_eX3x6uaV74MScNgY/edit',
    emoji: '🚀',
  },
  {
    id: '5',
    title: 'AI Stratification for Downmarket',
    tldr: 'AI adoption is a deliberate trade-off between Perceived Value and Perceived Risk. A 9-Zone Framework prioritizes what to build and when.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 09, 2026',
    tags: ['ai-adoption', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1oI-8lonnKFGy6M9WH7Jq6wbR8pnRQNW7jEedZ3iqFx8/edit',
    emoji: '📬',
  },
  {
    id: '6',
    title: 'SlackCRM Email Campaign Concept Test',
    tldr: 'Meeting prep, account research, and email outreach are the hero use cases. Users want both step-by-step and AI-first paths for campaigns.',
    author: 'Michelle McDonald',
    date: 'Mar 27, 2026',
    tags: ['slackcrm', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1hcCkkpPdwG8DjGxuDbpK0iQxLFBkz9khskKw6fCa1SI/edit',
    emoji: '🧠',
  },
  {
    id: '7',
    title: 'Onboarding Guidance Testing',
    tldr: 'The "Do-and-Learn" approach is a winner. Immersive tasks are more effective than passive "Show & Tell." Low visual affordance caused friction.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Mar 12, 2026',
    tags: ['onboarding', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1qEV-ud1RWoLF0QqMbps9TLimVcvyoLd70oH32qy7l50/edit',
    emoji: '🧭',
  },
  {
    id: '8',
    title: 'Go Day 1 Setup Research',
    tldr: 'The Go team created an opinionated view of setup that gives customers the shortest possible setup experience. Key insight: the opinionated approach works.',
    author: 'Michelle McDonald',
    date: 'Mar 02, 2026',
    tags: ['onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1o0HZfQcsyXi6aORr30nNXUDWSX5pHrfzsVbVgjDfkmk/edit',
    emoji: '📋',
  },
  {
    id: '9',
    title: 'The Suites Experience Report',
    tldr: 'Users value the platform but struggle with the experience. Critical blockers: login recovery, CSV import, guided onboarding, accessible support.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Feb 24, 2026',
    tags: ['onboarding', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1fDsHr-QOi3I1ibrzBJZj6RkMZFLiThU0eDLmdk-aOiE/edit',
    emoji: '🎯',
  },
  {
    id: '10',
    title: 'Go Satisfaction Tracker — Wave 3',
    tldr: 'Go is holding strong but growth requires retaining ease of use successes at scale.',
    author: 'Michelle McDonald',
    date: 'Feb 19, 2026',
    tags: ['satisfaction', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1VM7n4PQaYJDjFjAcOHGUi6zqM0mM95QLG_kDK-Nei5Y/edit',
    emoji: '📈',
  },
  {
    id: '11',
    title: 'CRM-in-LLM Experience',
    tldr: 'CRM in LLM solves acute pain — reduced context switching and streamlined data entry. Users need familiar UI patterns, flexible outputs, and data citation.',
    author: 'Michelle McDonald',
    date: 'Feb 18, 2026',
    tags: ['ai-adoption', 'slackcrm'],
    docUrl: 'https://docs.google.com/presentation/d/1-cRPn0jVWhmDeOUT_5ha9FvS8h9XLjPEzO-ELJlqt2A/edit',
    emoji: '💡',
  },
  {
    id: '12',
    title: 'Capacity Planning Research',
    tldr: 'Cascading UI and org-based hierarchy validated as critical foundations. Key opportunities: module interconnectivity, default-on data, demand-based modeling.',
    author: 'Susannah Lingo',
    date: 'Feb 13, 2026',
    tags: ['sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1EhZcawzO1s-2pHpORtgl20nxx7qVV8DieKaWvGuBdIk/edit',
    emoji: '📊',
  },
  {
    id: '13',
    title: 'SlackCRM Refinement Research',
    tldr: 'Users appreciate SlackCRM value, but activation barriers in setup and data import cause drop-off before they experience that value.',
    author: 'Michelle McDonald',
    date: 'Feb 13, 2026',
    tags: ['slackcrm', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1JT9xk8DcOmwbq6tGPNOYnLl_DoVGBJv9qlyBhMWrv7s/edit',
    emoji: '🔍',
  },
  {
    id: '14',
    title: 'Competitive AI Ease of Use: Creatio',
    tldr: 'Users trust AI agents when they save time and reduce manual effort. Adoption stalls when responses are generic, lack context, or require additional input.',
    author: 'Michelle McDonald',
    date: 'Jan 26, 2026',
    tags: ['ai-adoption', 'competitive'],
    docUrl: 'https://docs.google.com/presentation/d/1uS7kYWgeuQdicXBDTlgagPZHT0V6kaoJ3B4DF2gzf80/edit',
    emoji: '🎪',
  },
  {
    id: '15',
    title: 'SlackCRM vs Notion Ease of Use Assessment',
    tldr: 'Tested SlackCRM Oct MVP vs Notion to understand how the MVP compares to our ICP\'s current CRM-lite solutions.',
    author: 'Michelle McDonald',
    date: 'Jan 21, 2026',
    tags: ['slackcrm', 'competitive'],
    docUrl: 'https://docs.google.com/presentation/d/1mCjgt6ziOoIvizhJ7WIZVwk6z-O_WDFfMxjqcIEf7n0/edit',
    emoji: '🏆',
  },
  {
    id: '16',
    title: 'FY26 Core Product Eval: Salesforce Free vs. HubSpot',
    tldr: 'Results from remote task testing of Salesforce Free Suite against HubSpot Free across Sales, Service, and Marketing. Higher success rate but low ease of use scores.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Jan 16, 2026',
    tags: ['competitive', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/13b1ESRXjwOmTW89tPaYCGRYPOVzzAaHjYvzzG7i2398/edit',
    emoji: '⚡',
  },
  {
    id: '17',
    title: 'SlackCRM Foundational Research',
    tldr: 'The core idea of completing CRM tasks in Slack resonates strongly, but users don\'t fully realize the value until later in the experience.',
    author: 'Michelle McDonald',
    date: 'Jan 08, 2026',
    tags: ['slackcrm', 'smb-lifecycle', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1SZK_3v7fdCh7tvdgQ5L4gtYFg0WqJmqQDyzkZtkeop4/edit',
    emoji: '🌊',
  },
  {
    id: '18',
    title: 'Sales Intelligence Research',
    tldr: 'Data is abundant but insights are buried, manual, and disconnected from daily workflows. Critical deal intelligence is scattered across systems.',
    author: 'Corinthe Bailey',
    date: 'Jan 07, 2026',
    tags: ['sales-planning', 'ai-adoption'],
    docUrl: 'https://docs.google.com/presentation/d/19idIgRR4ND6aL1QqNPet_khzJTdMPj7AQ1UsGzaV2Vo/edit',
    emoji: '🔮',
  },
  {
    id: '19',
    title: 'Slack Meeting Workflows Research',
    tldr: 'Slack\'s research team studied meeting workflows with users in the sales space. Pertinent for Slack-first use cases and meeting prep experiences.',
    author: 'Yuting Lien',
    date: 'Dec 19, 2025',
    tags: ['slackcrm'],
    docUrl: 'https://salesforce.enterprise.slack.com/docs/T024FM0NC/F09USUNNAM8',
    emoji: '📐',
  },
  {
    id: '20',
    title: 'Evaluation of Qualified\'s Piper AI SDR Agent',
    tldr: 'Significant ROI and conversion success demonstrated. Piper shows strong initial financial results but reveals gaps in personalization and complex scenarios.',
    author: 'Corinthe Bailey',
    date: 'Dec 17, 2025',
    tags: ['ai-adoption', 'competitive'],
    docUrl: 'https://docs.google.com/presentation/d/1jVO3M6UVe71uCHuyJTHpiAZlA1JjKOcEK0d-Oi0OBCg/edit',
    emoji: '🎨',
  },
  {
    id: '21',
    title: 'SlackCRM EoU Assessment vs Attio',
    tldr: 'SlackCRM October MVP is hard to discover, has key functionality gaps, and over-promises on AI. Prioritize discoverability and basic CRM before AI features.',
    author: 'Michelle McDonald',
    date: 'Dec 08, 2025',
    tags: ['slackcrm', 'competitive', 'ai-adoption'],
    docUrl: 'https://docs.google.com/presentation/d/1TIrgFMyA0ejtkceJj2dvZl7nKT5lzMUrZqOyPE0Ayoo/edit',
    emoji: '💫',
  },
  {
    id: '22',
    title: 'Go Satisfaction Tracker — Wave 2',
    tldr: 'Wave 2 shows significant declines. Key metrics like Overall Satisfaction, NPS and Likelihood to Continue dropped significantly.',
    author: 'Michelle McDonald',
    date: 'Dec 04, 2025',
    tags: ['satisfaction', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1FYEFNrTNP2zKZ20dk1ArddruH4-MBwiUaXkldtBUHc0/edit',
    emoji: '🛠️',
  },
  {
    id: '23',
    title: 'Partner Cloud — Through Channel Marketing',
    tldr: 'Research to understand workflows, challenges, and gaps across through-channel marketing offerings and identify must-have features for MVP.',
    author: 'Aarzoo Khurana',
    date: 'Nov 18, 2025',
    tags: ['partner'],
    docUrl: 'https://docs.google.com/presentation/d/1A1gyak9pkxZ1ub4-bnzxkAbxo8qzHZ8YOSPYuCZtWRk/edit',
    emoji: '🌟',
  },
  {
    id: '24',
    title: 'Account IQ Iterative Research & Design',
    tldr: 'How can we drive usage by integrating the creative, messy part of account management and selling into the SSOT?',
    author: 'Susannah Lingo',
    date: 'Nov 13, 2025',
    tags: ['ai-adoption', 'sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1KcorbXsjKdGGuCC6a4Z_Ikr2bR27IJai7hVvCccKNlA/edit',
    emoji: '🔬',
  },
  {
    id: '25',
    title: 'Early Free Suite Customer Insights',
    tldr: 'Continue to fix log-in issues because they cause immediate churn. Raise the usability bar before expanding features.',
    author: 'Kyra Friedell',
    date: 'Nov 10, 2025',
    tags: ['onboarding', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/document/d/1FYI-Tz70nGnUCMVE1F4S4yTMkkoefQx3LO5DvzNct0I/edit',
    emoji: '📱',
  },
  {
    id: '26',
    title: 'ECI In-Person Meeting Support Research',
    tldr: 'An AI note-taking tool would be extremely valuable for face-to-face meetings, but success depends on guaranteed accuracy and privacy controls.',
    author: 'Corinthe Bailey',
    date: 'Nov 06, 2025',
    tags: ['ai-adoption'],
    docUrl: 'https://docs.google.com/document/d/1ZtzwrTTFhV360HYzCzlNsjDNE9j-LQ9m2oPEk8otoqI/edit',
    emoji: '🎯',
  },
  {
    id: '27',
    title: 'Agent Roundtables at Dreamforce',
    tldr: 'Sales Cloud hosted two packed roundtables at Dreamforce. Key theme: the "where to start" problem with AI agents.',
    author: 'Michelle McDonald',
    date: 'Oct 27, 2025',
    tags: ['ai-adoption', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1rUyGoVYLIO2dM7JuaF4TDqaFYj6yDYsG6EakPPCxaqk/edit',
    emoji: '💼',
  },
  {
    id: '28',
    title: 'Sales and Marketing Convergence',
    tldr: 'AI usage is accelerating the convergence of Sales and Marketing, blurring JTBD between the two functions and reinforcing shared strategic goals.',
    author: 'Yuting Lien',
    date: 'Oct 22, 2025',
    tags: ['ai-adoption', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1_aDwc5AKtvQ2PLLfmpDf1fXpnbD2Jw0BfL8qNUXK_Hc/edit',
    emoji: '🧩',
  },
  {
    id: '29',
    title: 'SDR Lead Nurturing Agent Research',
    tldr: 'Understand how Sales and Marketing roles are blurring for top-of-funnel lead processes and how SDR agents might improve this.',
    author: 'Michelle McDonald',
    date: 'Sep 15, 2025',
    tags: ['ai-adoption', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1q5ClsBDE7ZAbglNF6qDtXqWVySgYM1JyDtSFEKwBoBY/edit',
    emoji: '🔗',
  },
  {
    id: '30',
    title: 'Slack Solutions MVP Feedback',
    tldr: 'Features too limited to meaningfully drive interest in the MVP. Beyond October release, team is working on bringing more functionality.',
    author: 'Kyra Friedell',
    date: 'Sep 09, 2025',
    tags: ['slackcrm', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1ZQFTNsJuuReoWPO1c17W5fKf-aKRnPWuMlVqjMAu2sU/edit',
    emoji: '🌐',
  },
  {
    id: '31',
    title: 'Top 10 Provocations: Sales AI Transformation',
    tldr: 'Widespread AI adoption could lead to new forms of inefficiency. Efficiencies AI creates may become inefficiencies because both sides will be equally well-prepared.',
    author: 'Corinthe Bailey',
    date: 'Sep 09, 2025',
    tags: ['ai-adoption', 'sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1EZKOpNoWfi7LX9cE_JS0VnulfmXr93NGol5O-WayAgA/edit',
    emoji: '📝',
  },
  {
    id: '32',
    title: 'Partner Cloud JTBD',
    tldr: 'Understanding foundational needs and core jobs within the Partner Ecosystem — an inside-out view from the vendors\' perspective.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Sep 08, 2025',
    tags: ['partner', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1hH4u8cK1sxwtXQpikAsCUTXZmMlOS3DrseWjQCrY81E/edit',
    emoji: '🎓',
  },
  {
    id: '33',
    title: 'Sizing Sales Cloud\'s AI Opportunities',
    tldr: 'Research to size agentic AI opportunities, prioritize use cases, and quantify cloud-level AI topics. CRM\'s data gap is a key vulnerability.',
    author: 'Michelle McDonald',
    date: 'Aug 27, 2025',
    tags: ['ai-adoption', 'sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1OVpWVAkcyF0JeTh74u7xm7bYrWFbtGzjqsFRZ_9zmu4/edit',
    emoji: '🪐',
  },
  {
    id: '34',
    title: 'Go Satisfaction Tracker — Wave 1',
    tldr: 'Strong customer feedback demonstrates the value Go is delivering, but highlights opportunities to continue enhancing the experience.',
    author: 'Michelle McDonald',
    date: 'Aug 26, 2025',
    tags: ['satisfaction', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1in8bF6gqDg3zXzy6wETOSDwgWiRms3v1Sla8XmCnSDY/edit',
    emoji: '⭐',
  },
];

const CROSS_STUDY_CONNECTIONS = [
  {
    id: 'c1',
    pattern: 'Time-to-value is the adoption gate — across 9 studies, users churn before experiencing value',
    studies: ['The Suites Experience Report', 'Onboarding Guidance Testing', 'Go Day 1 Setup Research', 'Sales Cloud Day 1 Setup in Slack', 'SlackCRM Foundational Research', 'SlackCRM Refinement Research', 'Early Free Suite Customer Insights', 'SlackCRM EoU Assessment vs Attio', 'Arcade Video Testing for Onboarding'],
    insight: 'Setup friction, unclear value props, and data migration complexity cause drop-off before users reach the "aha moment." The consistent fix across studies: deliver value first, configure second. "On by default" philosophies and immersive "Do-and-Learn" approaches outperform passive guidance.',
  },
  {
    id: 'c2',
    pattern: 'AI adoption follows a trust ladder — perceived risk gates perceived value in 8 studies',
    studies: ['AI Stratification for Downmarket', 'CRM-in-LLM Experience', 'Competitive AI Ease of Use: Creatio', 'Evaluation of Qualified\'s Piper AI SDR Agent', 'Top 10 Provocations: Sales AI Transformation', 'ECI In-Person Meeting Support Research', 'Agent Roundtables at Dreamforce', 'Sizing Sales Cloud\'s AI Opportunities'],
    insight: 'SMBs adopt AI in layers: Individual tasks first (drafting, summaries), then team-visible outputs, then customer-facing actions last. Each layer requires proving accuracy at the previous level. Transparency of reasoning, human-in-the-loop guardrails, and data citation are non-negotiable for progression.',
  },
  {
    id: 'c3',
    pattern: 'Feature discovery is the silent killer — hidden entry points block activation in 6 studies',
    studies: ['SlackCRM EoU Assessment vs Attio', 'SlackCRM Refinement Research', 'Slack Solutions MVP Feedback', 'Go Satisfaction Tracker — Wave 2', 'Go Satisfaction Tracker — Wave 3', 'Sales Cloud Day 1 Setup in Slack'],
    insight: 'Products launch with strong functionality but users never find it. CRM entry points blend into interfaces and get dismissed as promotional noise. As features multiply, discovery degrades unless the product actively surfaces relevant capabilities via search, recommendations, or contextual prompts.',
  },
  {
    id: 'c4',
    pattern: 'Competitive parity on ease of use is table stakes — 5 studies show we lag on perceived simplicity',
    studies: ['FY26 Core Product Eval: Salesforce Free vs. HubSpot', 'SlackCRM vs Notion Ease of Use Assessment', 'SlackCRM EoU Assessment vs Attio', 'Competitive AI Ease of Use: Creatio', 'Evaluation of Qualified\'s Piper AI SDR Agent'],
    insight: 'Salesforce achieves higher task success rates than competitors but consistently scores lower on perceived ease of use. The gap is emotional, not functional — users feel overwhelmed even when they succeed. Competitors win on conceptual clarity, wayfinding, and progressive complexity.',
  },
  {
    id: 'c5',
    pattern: 'Data lives outside CRM — 60% of work happens elsewhere, creating a strategic vulnerability',
    studies: ['Sizing Sales Cloud\'s AI Opportunities', 'Sales and Marketing Convergence', 'Relationship Intelligence Research', 'CRM-in-LLM Experience', 'ECI In-Person Meeting Support Research'],
    insight: 'Sellers spend 60% of time working outside CRM, and 17% less time in CRM than two years ago. Face-to-face conversations are the #1 customer interaction method but leave no data trail. Customers are using standalone LLMs to stitch together sales and marketing data — competing directly with Salesforce\'s C360 strategy.',
  },
  {
    id: 'c6',
    pattern: 'The conversational CRM paradigm resonates but onboarding must prove it — 4 studies converge',
    studies: ['SlackCRM Foundational Research', 'SlackCRM Email Campaign Concept Test', 'SlackCRM Refinement Research', 'Slack Solutions MVP Feedback'],
    insight: 'Users love completing CRM tasks in their flow of work. But the value only lands after extended use — initial impressions are confused by unclear branding, limited features, and setup-before-guidance sequences. The MVP paradox: too few features to drive interest, but too many steps before users see what exists.',
  },
  {
    id: 'c7',
    pattern: 'Sales and Marketing convergence is accelerating — AI is blurring role boundaries across 3 studies',
    studies: ['Sales and Marketing Convergence', 'SDR Lead Nurturing Agent Research', 'Top 10 Provocations: Sales AI Transformation'],
    insight: 'AI is dissolving the boundary between Sales and Marketing. Both functions perform parallel top-of-funnel work (lead gen, qualification, nurturing) and need shared tools. Agentforce is the strategic answer but must maintain consumer-grade ease of use to counter LLM-based workarounds customers already use.',
  },
  {
    id: 'c8',
    pattern: 'Satisfaction degrades as complexity scales — tracked across 3 quarterly waves',
    studies: ['Go Satisfaction Tracker — Wave 1', 'Go Satisfaction Tracker — Wave 2', 'Go Satisfaction Tracker — Wave 3'],
    insight: 'Go launched with strong satisfaction metrics driven by simplicity. As features multiplied 10x, key metrics (NPS, likelihood to continue) declined significantly in Wave 2 before stabilizing in Wave 3. The lesson: ease of use is not a fixed achievement — it must be re-earned with every feature addition.',
  },
];

export function KaleidoscopeHomeView() {
  const [view, setView] = useState<ViewMode>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<InsightCard[]>([]);
  const [synthesizedAnswer, setSynthesizedAnswer] = useState('');
  const [queryHistory, setQueryHistory] = useState<{ query: string; topicKey: string; resultCount: number; timestamp: string }[]>([]);
  const [showAllPatterns, setShowAllPatterns] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const q = searchQuery.toLowerCase();
    const keywords = q.split(/\s+/).filter(w => w.length > 2);
    const results = INSIGHTS.filter(i => {
      const haystack = `${i.title} ${i.tldr} ${i.tags.join(' ')}`.toLowerCase();
      return keywords.some(kw => haystack.includes(kw));
    });
    setSearchResults(results);

    if (q.includes('ai') || q.includes('agent') || q.includes('adoption') || q.includes('barrier') || q.includes('trust')) {
      setSynthesizedAnswer('ai-adoption');
    } else if (q.includes('onboarding') || q.includes('setup') || q.includes('day 1') || q.includes('guidance')) {
      setSynthesizedAnswer('onboarding');
    } else if (q.includes('slack') || q.includes('crm') || q.includes('campaign') || q.includes('email')) {
      setSynthesizedAnswer('slackcrm');
    } else if (q.includes('smb') || q.includes('lifecycle') || q.includes('job') || q.includes('customer')) {
      setSynthesizedAnswer('smb-lifecycle');
    } else if (results.length > 0) {
      setSynthesizedAnswer('generic');
    } else {
      setSynthesizedAnswer('');
    }

    const topicKey = q.includes('ai') || q.includes('agent') || q.includes('adoption') || q.includes('barrier') || q.includes('trust') ? 'ai-adoption'
      : q.includes('onboarding') || q.includes('setup') || q.includes('day 1') || q.includes('guidance') ? 'onboarding'
      : q.includes('slack') || q.includes('crm') || q.includes('campaign') || q.includes('email') ? 'slackcrm'
      : q.includes('smb') || q.includes('lifecycle') || q.includes('job') || q.includes('customer') ? 'smb-lifecycle'
      : 'generic';

    setQueryHistory(prev => [{
      query: searchQuery.trim(),
      topicKey,
      resultCount: results.length,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }, ...prev].slice(0, 20));

    setView('search-results');
  }

  function handleCollectionClick(collectionId: string) {
    setActiveCollection(collectionId);
    setView('collection');
  }

  function handleReplayQuery(query: string) {
    setSearchQuery(query);
    const q = query.toLowerCase();
    const keywords = q.split(/\s+/).filter(w => w.length > 2);
    const results = INSIGHTS.filter(i => {
      const haystack = `${i.title} ${i.tldr} ${i.tags.join(' ')}`.toLowerCase();
      return keywords.some(kw => haystack.includes(kw));
    });
    setSearchResults(results);

    if (q.includes('ai') || q.includes('agent') || q.includes('adoption') || q.includes('barrier') || q.includes('trust')) {
      setSynthesizedAnswer('ai-adoption');
    } else if (q.includes('onboarding') || q.includes('setup') || q.includes('day 1') || q.includes('guidance')) {
      setSynthesizedAnswer('onboarding');
    } else if (q.includes('slack') || q.includes('crm') || q.includes('campaign') || q.includes('email')) {
      setSynthesizedAnswer('slackcrm');
    } else if (q.includes('smb') || q.includes('lifecycle') || q.includes('job') || q.includes('customer')) {
      setSynthesizedAnswer('smb-lifecycle');
    } else if (results.length > 0) {
      setSynthesizedAnswer('generic');
    } else {
      setSynthesizedAnswer('');
    }
    setView('search-results');
  }

  function handleBack() {
    setView('home');
    setSearchQuery('');
    setActiveCollection(null);
    setSynthesizedAnswer('');
  }

  const filteredInsights = activeCollection
    ? INSIGHTS.filter(i => i.tags.includes(activeCollection))
    : INSIGHTS;

  const activeCollectionData = COLLECTIONS.find(c => c.id === activeCollection);

  return (
    <div style={{
      backgroundColor: 'var(--color-white)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      borderTopRightRadius: '6px',
      borderBottomRightRadius: '6px',
      boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.1)',
      position: 'relative',
      isolation: 'isolate',
      overflowY: 'auto',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--outline-tertiary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        backgroundColor: 'var(--color-white)',
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {view !== 'home' && (
            <button onClick={handleBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' }}>
              <Icon name="arrow-left" size={16} color="var(--content-secondary)" />
            </button>
          )}
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--color-ocean-50), var(--color-aubergine-60))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '14px' }}>🔮</span>
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--content-primary)', margin: 0 }}>Kaleidoscope</h1>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', margin: 0 }}>Customer insights — search, ask, discover</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {queryHistory.length > 0 && (
            <button
              onClick={() => setView(view === 'history' ? 'home' : 'history')}
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
                color: view === 'history' ? 'var(--color-ocean-60)' : 'var(--content-tertiary)',
                backgroundColor: view === 'history' ? 'var(--color-ocean-5, #f0f7ff)' : 'transparent',
                border: '1px solid ' + (view === 'history' ? 'var(--color-ocean-20, #cce3ff)' : 'var(--outline-tertiary)'),
                borderRadius: '4px',
                padding: '2px 8px',
                cursor: 'pointer',
              }}
            >
              History ({queryHistory.length})
            </button>
          )}
          <span
            role="button"
            tabIndex={0}
            title="View all indexed studies"
            onClick={() => { setView('all-studies'); setActiveCollection(null); setSearchQuery(''); setSynthesizedAnswer(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { setView('all-studies'); setActiveCollection(null); setSearchQuery(''); setSynthesizedAnswer(''); } }}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--color-jade-60)',
              backgroundColor: 'var(--color-jade-5)',
              padding: '4px 10px',
              borderRadius: '4px',
              border: '1px solid var(--color-jade-30, #a3dfb8)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            {INSIGHTS.length} studies indexed →
          </span>
        </div>
      </div>

      <div style={{ padding: '20px', maxWidth: '720px', width: '100%', margin: '0 auto' }}>
        {/* Search bar — always visible */}
        <form onSubmit={handleSearch} style={{ marginBottom: '24px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            border: '1.5px solid var(--outline-tertiary)',
            borderRadius: '10px',
            backgroundColor: 'var(--surface-primary)',
            transition: 'border-color 0.15s',
          }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--color-ocean-50)'; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--outline-tertiary)'; }}
          >
            <Icon name="search" size={16} color="var(--content-tertiary)" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ask anything about our customers..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                color: 'var(--content-primary)',
                backgroundColor: 'transparent',
              }}
            />
            {searchQuery && (
              <button type="submit" style={{
                background: 'var(--color-ocean-50)',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 10px',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                fontSize: '12px',
                fontWeight: 600,
                color: 'white',
              }}>
                Ask
              </button>
            )}
          </div>
          {view === 'home' && (
            <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
              {['What do we know about onboarding?', 'AI adoption barriers', 'SlackCRM findings'].map(q => (
                <button
                  key={q}
                  onClick={() => { setSearchQuery(q); }}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11px',
                    color: 'var(--color-ocean-60)',
                    backgroundColor: 'var(--color-ocean-5, #f0f7ff)',
                    border: '1px solid var(--color-ocean-20, #cce3ff)',
                    borderRadius: '12px',
                    padding: '3px 10px',
                    cursor: 'pointer',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </form>

        {/* HOME VIEW */}
        {view === 'home' && (
          <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            {/* Cross-study connections */}
            <SectionHeader title="Patterns across studies" subtitle={`${CROSS_STUDY_CONNECTIONS.length} patterns identified across 34 reports`} icon="workflow" color="var(--color-aubergine-60)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
              {CROSS_STUDY_CONNECTIONS.slice(0, showAllPatterns ? undefined : 3).map(conn => (
                <ConnectionCard key={conn.id} pattern={conn.pattern} studies={conn.studies} insight={conn.insight} />
              ))}
            </div>
            {CROSS_STUDY_CONNECTIONS.length > 3 && (
              <button
                onClick={() => setShowAllPatterns(!showAllPatterns)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-ocean-50)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px 0',
                  marginBottom: '28px',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {showAllPatterns ? '▲ Show fewer patterns' : `▼ Show ${CROSS_STUDY_CONNECTIONS.length - 3} more patterns`}
              </button>
            )}

            {/* Collections */}
            <SectionHeader title="Browse by theme" subtitle={`${COLLECTIONS.length} collections`} icon="star" color="var(--color-ocean-50)" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '28px' }}>
              {COLLECTIONS.map(col => (
                <CollectionTile key={col.id} collection={col} onClick={() => handleCollectionClick(col.id)} />
              ))}
            </div>

            {/* Recent insights */}
            <SectionHeader title="Recent research" subtitle="Latest studies shared by the team" icon="clock" color="var(--color-jade-60)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {INSIGHTS.slice(0, 5).map(insight => (
                <InsightCardComponent key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {/* SEARCH RESULTS VIEW */}
        {view === 'search-results' && (
          <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            {synthesizedAnswer && (
              <SynthesisPanel topicKey={synthesizedAnswer} resultCount={searchResults.length} />
            )}

            <SectionHeader title={`${searchResults.length} matching studies`} subtitle={`for "${searchQuery}"`} icon="search" color="var(--color-lagoon-60)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {searchResults.map(insight => (
                <InsightCardComponent key={insight.id} insight={insight} />
              ))}
              {searchResults.length === 0 && (
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--content-tertiary)', textAlign: 'center', padding: '40px 0' }}>
                  No matching studies found. Try a broader query.
                </p>
              )}
            </div>
          </div>
        )}

        {/* COLLECTION VIEW */}
        {view === 'collection' && activeCollectionData && (
          <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: activeCollectionData.color }} />
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 700, color: 'var(--content-primary)', margin: 0 }}>{activeCollectionData.label}</h2>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)' }}>{filteredInsights.length} studies</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredInsights.map(insight => (
                <InsightCardComponent key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {/* ALL STUDIES VIEW */}
        {view === 'all-studies' && (
          <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            <SectionHeader title="All indexed studies" subtitle={`${INSIGHTS.length} research reports from the team`} icon="star" color="var(--color-jade-60)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {INSIGHTS.map(insight => (
                <InsightCardComponent key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {/* HISTORY VIEW */}
        {view === 'history' && (
          <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            <SectionHeader title="Query history" subtitle="Recent questions asked by the team" icon="clock" color="var(--color-ocean-50)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {queryHistory.map((entry, idx) => (
                <div
                  key={idx}
                  onClick={() => { setSearchQuery(entry.query); handleReplayQuery(entry.query); }}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--outline-tertiary)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-ocean-50)'; e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--outline-tertiary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon name="search" size={14} color="var(--content-tertiary)" />
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-primary)' }}>{entry.query}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>{entry.resultCount} studies</span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Synthesis Panel ─────────────────────────────────────────────────────────

interface Finding {
  title: string;
  summary: string;
  evidence: string[];
  source: string;
  sourceUrl: string;
}

interface SynthesisData {
  headline: string;
  scope: string;
  findings: Finding[];
  sources: { title: string; author: string; date: string }[];
  contacts: { name: string; role: string }[];
}

const SYNTHESIS_DATA: Record<string, SynthesisData> = {
  'ai-adoption': {
    headline: 'AI adoption is blocked by trust, not interest',
    scope: 'Synthesized from 4 studies across SMB, Sales Cloud, and SlackCRM',
    findings: [
      {
        title: 'The 4C Framework — why SMBs stall',
        summary: '88% engage with AI but fewer than half actively use it. Four barriers: Comprehension, Complexity, Capability (data), and Cost.',
        source: 'AI Stratification for Downmarket — Merlyn, Apr 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1oI-8lonnKFGy6M9WH7Jq6wbR8pnRQNW7jEedZ3iqFx8/edit',
        evidence: [
          'Users don\'t understand what AI is doing or why (comprehension gap)',
          'Zero-config is the bar consumer AI has set — anything requiring setup is "too complex"',
          'Features fail with messy or incomplete data; AI must be resilient to imperfect inputs',
          'Usage-based pricing creates anxiety and blocks internal buy-in',
        ],
      },
      {
        title: 'Trust requires transparency + human control',
        summary: 'Users are willing to use AI for execution but not for autonomous decision-making without guardrails.',
        source: 'CRM-in-LLM Experience — Michelle McDonald, Feb 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1-cRPn0jVWhmDeOUT_5ha9FvS8h9XLjPEzO-ELJlqt2A/edit',
        evidence: [
          'Sellers are acutely aware they\'re on the hook if AI makes a mistake',
          'Progressive disclosure of data citations builds confidence without cluttering the view',
          'The sweet spot is the organizational layer: lead scoring, churn alerts, pipeline prediction',
        ],
      },
      {
        title: 'Consumer AI set the bar',
        summary: 'Users copy-paste data into ChatGPT daily because it fills their skill gaps. They expect the same ease inside the CRM.',
        source: 'SMB Lifecycle Jobs Map — Merlyn, Apr 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/142zqZHtKypU_fLDCVxLglhhEQu_eX3x6uaV74MScNgY/edit',
        evidence: [
          'AI is already happening outside the CRM — the opportunity is embedding it inside, grounded in their data',
          'Design for immediate value through zero-config simplicity',
          'Features must require no technical learning curve for lean teams',
        ],
      },
    ],
    sources: [
      { title: 'AI Stratification for Downmarket', author: 'Merlyn Fraga Francis Xavier', date: 'Apr 9, 2026' },
      { title: 'CRM-in-LLM Experience', author: 'Michelle McDonald', date: 'Feb 18, 2026' },
      { title: 'The Suites Experience Report', author: 'Merlyn Fraga Francis Xavier', date: 'Feb 24, 2026' },
      { title: 'SMB Lifecycle Jobs Map', author: 'Merlyn Fraga Francis Xavier', date: 'Apr 13, 2026' },
    ],
    contacts: [
      { name: 'Merlyn Fraga Francis Xavier', role: 'AI Stratification, SMB Lifecycle research' },
      { name: 'Michelle McDonald', role: 'CRM-in-LLM, SlackCRM research' },
    ],
  },
  'onboarding': {
    headline: 'Onboarding friction is the #1 driver of early churn',
    scope: 'Synthesized from 5 studies across Day 1 setup, guided pathways, and Suites experience',
    findings: [
      {
        title: 'Value must arrive in the first session',
        summary: 'If value isn\'t obvious in the first few sessions, SMBs abandon. Time-to-value determines adoption.',
        source: 'Sales Cloud Day 1 Setup — Michelle McDonald, Mar 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1o0HZfQcsyXi6aORr30nNXUDWSX5pHrfzsVbVgjDfkmk/edit',
        evidence: [
          'The "on by default" philosophy is landing — users love the linear 1-through-5 step process',
          'Users evaluate tools on whether they reduce non-delegable work immediately',
          'Data migration is the biggest risk to Day 1 momentum',
        ],
      },
      {
        title: '"Do-and-Learn" beats "Show-and-Tell"',
        summary: 'Immersive tasks are significantly more effective than passive tutorials.',
        source: 'Onboarding Guidance Testing — Merlyn, Mar 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1qEV-ud1RWoLF0QqMbps9TLimVcvyoLd70oH32qy7l50/edit',
        evidence: [
          'Users found immersive tasks much more effective than passive "Show & Tell" moments',
          'Progress bars help set expectations and motivate users to finish',
          'Sample mode lets users experience the platform before uploading their own data',
        ],
      },
      {
        title: 'Critical blockers persist across studies',
        summary: 'Login recovery, CSV import friction, and low visual affordance are repeated failure points.',
        source: 'The Suites Experience Report — Merlyn, Feb 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1fDsHr-QOi3I1ibrzBJZj6RkMZFLiThU0eDLmdk-aOiE/edit',
        evidence: [
          'The guidance marker ("purple blob") has low affordance — error clicks and frustration',
          'CSV import needs progressive guidance and in-flow custom field creation',
          'Users need context at key decision points — trust erodes when they don\'t feel informed',
        ],
      },
    ],
    sources: [
      { title: 'Onboarding Guidance Testing', author: 'Merlyn Fraga Francis Xavier', date: 'Mar 12, 2026' },
      { title: 'Sales Cloud Day 1 Setup', author: 'Michelle McDonald', date: 'Mar 2, 2026' },
      { title: 'Sales Cloud Day 1 in Slack', author: 'Michelle McDonald', date: 'Apr 24, 2026' },
      { title: 'The Suites Experience Report', author: 'Merlyn Fraga Francis Xavier', date: 'Feb 24, 2026' },
      { title: 'Arcade Video Testing', author: 'Merlyn Fraga Francis Xavier', date: 'Apr 16, 2026' },
    ],
    contacts: [
      { name: 'Merlyn Fraga Francis Xavier', role: 'Onboarding guidance, Suites experience' },
      { name: 'Michelle McDonald', role: 'Day 1 setup research' },
      { name: 'Scott Kozinchik', role: 'Growth onboarding team' },
    ],
  },
  'slackcrm': {
    headline: '1:few nurture campaigns are the strongest product-market fit',
    scope: 'Synthesized from 3 SlackCRM research rounds',
    findings: [
      {
        title: 'Hero use cases for SMBs in Slack',
        summary: 'Meeting prep, account & lead research, and email outreach are high-frequency, high-pain tasks with immediate value.',
        source: 'SlackCRM Email Campaign Concept Test — Michelle McDonald, Mar 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1hcCkkpPdwG8DjGxuDbpK0iQxLFBkz9khskKw6fCa1SI/edit',
        evidence: [
          'These directly drive the business and are easy for users to see the value of',
          'For lower-value use cases like reports, focus on viewing — not building',
          'Users naturally move from Slack conversations to checking a dashboard',
        ],
      },
      {
        title: 'Users want both guided and AI-first paths',
        summary: 'Most expect to start manually to learn the tool, then graduate to AI assistance. Shipping only one mode leaves value on the table.',
        source: 'SlackCRM Email Campaign Concept Test — Michelle McDonald, Mar 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1hcCkkpPdwG8DjGxuDbpK0iQxLFBkz9khskKw6fCa1SI/edit',
        evidence: [
          'The absence of automated follow-up sequencing is the #1 reason SMBs don\'t run more campaigns',
          'Simple, personal, hand-typed-feeling outreach has the most direct business impact',
          'For polished 1:many campaigns, users want clean Canva import — not native design tools',
        ],
      },
      {
        title: 'Activation barriers cause drop-off before value',
        summary: 'The CRM entry point blends into the interface and is dismissed as promotional noise.',
        source: 'SlackCRM EoU Concept Assessment — Michelle McDonald, Feb 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/1JT9xk8DcOmwbq6tGPNOYnLl_DoVGBJv9qlyBhMWrv7s/edit',
        evidence: [
          'The guided tour comes too late — after users have already committed to setup',
          'Salesforce partnership is both an asset and a liability without proper framing',
          'Email sync alone is insufficient — users want CSV import earlier in the flow',
        ],
      },
    ],
    sources: [
      { title: 'SlackCRM Email Campaign Concept Test', author: 'Michelle McDonald', date: 'Mar 27, 2026' },
      { title: 'SlackCRM EoU Concept Assessment', author: 'Michelle McDonald', date: 'Feb 13, 2026' },
      { title: 'Sales Cloud Day 1 in Slack', author: 'Michelle McDonald', date: 'Apr 24, 2026' },
    ],
    contacts: [
      { name: 'Michelle McDonald', role: 'SlackCRM research lead' },
      { name: 'Karen Otuteye', role: 'SlackCRM upmarket' },
      { name: 'Adam Rice', role: 'SlackCRM engineering' },
    ],
  },
  'smb-lifecycle': {
    headline: 'Same jobs, different gravity — intensity shifts as SMBs scale',
    scope: 'Synthesized from SMB Lifecycle Jobs Map and related studies',
    findings: [
      {
        title: '7 SMB operating truths',
        summary: 'These realities fundamentally change how SMBs adopt technology — bandwidth is the #1 constraint.',
        source: 'SMB Lifecycle Jobs Map — Merlyn, Apr 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/142zqZHtKypU_fLDCVxLglhhEQu_eX3x6uaV74MScNgY/edit',
        evidence: [
          '79% managing the CRM also handle sales, marketing, or service delivery',
          'The "Franken-stack" of 18+ browser tabs is the default operating environment',
          'Users want power and simplicity — feature overhead pushes them back to spreadsheets',
        ],
      },
      {
        title: '15 durable jobs across 5 domains',
        summary: 'Strategize → Attract & Acquire → Deliver & Support → Retain & Grow → Operationalize. Jobs don\'t disappear — gravity shifts.',
        source: 'SMB Lifecycle Jobs Map — Merlyn, Apr 2026',
        sourceUrl: 'https://docs.google.com/presentation/d/142zqZHtKypU_fLDCVxLglhhEQu_eX3x6uaV74MScNgY/edit',
        evidence: [
          'Early stage: focus on Strategize + Acquire. Deliver outcome-based onboarding with templates.',
          'Growth stage: Acquire + Operationalize. Productize the Lead-to-Cash chain.',
          'Established: Retain & Grow + Operationalize. Proactive retention signals and churn prediction.',
        ],
      },
    ],
    sources: [
      { title: 'SMB Lifecycle Jobs Map', author: 'Merlyn Fraga Francis Xavier', date: 'Apr 13, 2026' },
      { title: 'The Suites Experience Report', author: 'Merlyn Fraga Francis Xavier', date: 'Feb 24, 2026' },
    ],
    contacts: [
      { name: 'Merlyn Fraga Francis Xavier', role: 'SMB lifecycle research' },
      { name: 'Flora Elum-Ryu', role: 'Research collaboration' },
      { name: 'Sona Allen', role: 'Growth UX leadership' },
    ],
  },
  'generic': {
    headline: 'Related research found',
    scope: 'Matching studies from the research library',
    findings: [],
    sources: [],
    contacts: [],
  },
};

function SynthesisPanel({ topicKey, resultCount }: { topicKey: string; resultCount: number }) {
  const [expandedFindings, setExpandedFindings] = useState<Set<number>>(new Set());
  const [showSources, setShowSources] = useState(false);

  const data = SYNTHESIS_DATA[topicKey];
  if (!data || topicKey === 'generic') {
    return (
      <div style={{ padding: '12px 16px', backgroundColor: 'var(--surface-primary)', borderRadius: '10px', marginBottom: '20px', border: '1px solid var(--outline-tertiary)' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--content-secondary)', margin: 0 }}>
          Found {resultCount} related studies. Browse the results below.
        </p>
      </div>
    );
  }

  function toggleFinding(idx: number) {
    setExpandedFindings(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  return (
    <div style={{
      border: '1px solid var(--color-ocean-20, #cce3ff)',
      borderRadius: '12px',
      overflow: 'hidden',
      marginBottom: '20px',
      backgroundColor: 'var(--color-white)',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', backgroundColor: 'var(--color-ocean-5, #f0f7ff)', borderBottom: '1px solid var(--color-ocean-20, #cce3ff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '6px', background: 'linear-gradient(135deg, var(--color-ocean-50), var(--color-aubergine-60))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: '10px' }}>🔮</span>
          </div>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--color-ocean-60)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>Research Synthesis</span>
        </div>
        <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--content-primary)', margin: '0 0 4px' }}>{data.headline}</h3>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)', margin: 0 }}>{data.scope}</p>
      </div>

      {/* Findings */}
      <div style={{ padding: '12px 16px' }}>
        {data.findings.map((finding, idx) => (
          <div key={idx} style={{ marginBottom: idx < data.findings.length - 1 ? '12px' : '0', paddingBottom: idx < data.findings.length - 1 ? '12px' : '0', borderBottom: idx < data.findings.length - 1 ? '1px solid var(--outline-tertiary)' : 'none' }}>
            <div
              onClick={() => toggleFinding(idx)}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '8px' }}
            >
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--color-ocean-50)', flexShrink: 0, marginTop: '1px' }}>{idx + 1}.</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 600, color: 'var(--content-primary)', margin: '0 0 2px' }}>{finding.title}</p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', lineHeight: '17px', color: 'var(--content-secondary)', margin: '0 0 4px' }}>{finding.summary}</p>
                <a
                  href={finding.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--color-ocean-60)', margin: 0, fontStyle: 'italic', textDecoration: 'none', display: 'block' }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                >
                  ↳ {finding.source}
                </a>
              </div>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', flexShrink: 0, marginTop: '2px' }}>
                {expandedFindings.has(idx) ? '▾' : '▸'}
              </span>
            </div>
            {expandedFindings.has(idx) && (
              <div style={{ marginTop: '8px', marginLeft: '20px', animation: 'fadeIn 0.2s ease-out' }}>
                {finding.evidence.map((ev, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--content-tertiary)', fontSize: '8px', marginTop: '5px', flexShrink: 0 }}>●</span>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', lineHeight: '17px', color: 'var(--content-secondary)' }}>{ev}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Sources & Contacts — collapsible footer */}
      <div style={{ borderTop: '1px solid var(--outline-tertiary)' }}>
        <div
          onClick={() => setShowSources(!showSources)}
          style={{ padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--surface-primary)' }}
        >
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 600, color: 'var(--content-secondary)' }}>
            {data.sources.length} sources · {data.contacts.length} contacts
          </span>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>
            {showSources ? '▾ Hide' : '▸ Show'}
          </span>
        </div>
        {showSources && (
          <div style={{ padding: '0 16px 14px', backgroundColor: 'var(--surface-primary)', animation: 'fadeIn 0.2s ease-out' }}>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.4px', margin: '0 0 6px' }}>Sources</p>
            {data.sources.map((src, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--color-ocean-60)', fontWeight: 600 }}>[{i + 1}]</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-primary)' }}>{src.title}</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>— {src.author}, {src.date}</span>
              </div>
            ))}
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, color: 'var(--content-tertiary)', textTransform: 'uppercase', letterSpacing: '0.4px', margin: '14px 0 6px' }}>People to contact</p>
            {data.contacts.map((contact, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '4px', backgroundColor: 'var(--color-ocean-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="user" size={10} color="white" />
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 600, color: 'var(--content-primary)' }}>{contact.name}</span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>— {contact.role}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle, icon, color }: { title: string; subtitle: string; icon?: 'workflow' | 'star' | 'clock' | 'search'; color?: string }) {
  return (
    <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
      {icon && (
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '8px',
          backgroundColor: color || 'var(--color-ocean-50)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          opacity: 0.9,
        }}>
          <Icon name={icon} size={14} color="white" />
        </div>
      )}
      <div>
        <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--content-primary)', margin: '0 0 1px' }}>{title}</h2>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--content-tertiary)', margin: 0 }}>{subtitle}</p>
      </div>
    </div>
  );
}

function ConnectionCard({ pattern, studies, insight }: { pattern: string; studies: string[]; insight: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        padding: '14px 16px',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '10px',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
      onClick={() => setExpanded(!expanded)}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-ocean-50)'; e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--outline-tertiary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon name="workflow" size={14} color="var(--color-ocean-50)" />
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: 'var(--content-primary)', margin: 0, flex: 1 }}>{pattern}</p>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', backgroundColor: 'var(--surface-primary)', padding: '2px 6px', borderRadius: '4px' }}>
          {studies.length} studies
        </span>
      </div>
      {expanded && (
        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--outline-tertiary)', animation: 'fadeIn 0.2s ease-out' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', lineHeight: '19px', color: 'var(--content-secondary)', margin: '0 0 8px' }}>{insight}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {studies.map(s => {
              const match = INSIGHTS.find(i => i.title === s);
              return match ? (
                <a key={s} href={match.docUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--color-ocean-50)', backgroundColor: 'var(--surface-primary)', padding: '2px 8px', borderRadius: '4px', textDecoration: 'none', cursor: 'pointer' }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                >{s}</a>
              ) : (
                <span key={s} style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', backgroundColor: 'var(--surface-primary)', padding: '2px 8px', borderRadius: '4px' }}>{s}</span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function CollectionTile({ collection, onClick }: { collection: Collection; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '12px 14px',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-ocean-50)'; e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--outline-tertiary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <div style={{ width: '8px', height: '8px', borderRadius: '3px', backgroundColor: collection.color, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 600, color: 'var(--content-primary)', margin: 0 }}>{collection.label}</p>
      </div>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>{collection.count}</span>
    </div>
  );
}

function InsightCardComponent({ insight }: { insight: InsightCard }) {
  return (
    <a
      href={insight.docUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'block',
        padding: '14px 16px',
        border: '1px solid var(--outline-tertiary)',
        borderRadius: '10px',
        cursor: 'pointer',
        transition: 'all 0.15s',
        textDecoration: 'none',
        color: 'inherit',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--color-ocean-50)'; e.currentTarget.style.backgroundColor = 'var(--surface-highlight-1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--outline-tertiary)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        <span style={{ fontSize: '18px', lineHeight: '24px' }}>{insight.emoji}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: 'var(--content-primary)', margin: '0 0 4px' }}>{insight.title}</p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', lineHeight: '17px', color: 'var(--content-secondary)', margin: '0 0 8px' }}>{insight.tldr}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>{insight.author}</span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>·</span>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)' }}>{insight.date}</span>
          </div>
        </div>
      </div>
    </a>
  );
}
