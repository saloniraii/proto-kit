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
  { id: 'onboarding', label: 'Onboarding & Setup', count: 5, color: 'var(--color-jade-60)' },
  { id: 'ai-adoption', label: 'AI Adoption', count: 3, color: 'var(--color-ocean-60)' },
  { id: 'slackcrm', label: 'SlackCRM', count: 4, color: 'var(--color-aubergine-60)' },
  { id: 'smb-lifecycle', label: 'SMB Lifecycle & Jobs', count: 3, color: 'var(--color-sunflower-60)' },
  { id: 'sales-planning', label: 'Sales Planning', count: 2, color: 'var(--color-paprika-60)' },
];

const INSIGHTS: InsightCard[] = [
  {
    id: '1',
    title: 'SMB Lifecycle Jobs Map',
    tldr: 'SMBs buy technology for specific business outcomes and labor efficiency. 7 operating truths and 15 durable jobs across 5 domains define the lifecycle.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 13, 2026',
    tags: ['smb-lifecycle', 'onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1fDsHr-QOi3I1ibrzBJZj6RkMZFLiThU0eDLmdk-aOiE/edit',
    emoji: '🚀',
  },
  {
    id: '2',
    title: 'AI Stratification for Downmarket',
    tldr: 'AI adoption is a deliberate trade-off between Perceived Value and Perceived Risk. A 9-Zone Framework prioritizes what to build and when.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 9, 2026',
    tags: ['ai-adoption', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1XKz3R7mQaVh8vJ9Lw5YtN2FbPcDsH0jA6oK4qWrT1g/edit',
    emoji: '✨',
  },
  {
    id: '3',
    title: 'Sales Cloud Day 1 Setup in Slack',
    tldr: 'Day 1 setup is easily discoverable but unclear why Slack or how to return. Team invitations send before admins are ready.',
    author: 'Michelle McDonald',
    date: 'Apr 24, 2026',
    tags: ['onboarding', 'slackcrm'],
    docUrl: 'https://docs.google.com/presentation/d/1Hn4PqJ8kLw2Xr6TmB3fVcYsN0dA5oR7jE9iK1gWuZx/edit',
    emoji: '📋',
  },
  {
    id: '4',
    title: 'The Suites Experience Report',
    tldr: 'Users value the platform but struggle with the experience. Critical blockers: login recovery, CSV import, guided onboarding, accessible support.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Feb 24, 2026',
    tags: ['onboarding', 'smb-lifecycle'],
    docUrl: 'https://docs.google.com/presentation/d/1Qw5RtY8uI3oP6aS9dF2gH7jK0lZ4xC1vB8nM5eWrAq/edit',
    emoji: '🎯',
  },
  {
    id: '5',
    title: 'SlackCRM Email Campaign Concept Test',
    tldr: 'Meeting prep, account research, and email outreach are the hero use cases. Users want both step-by-step and AI-first paths for campaigns.',
    author: 'Michelle McDonald',
    date: 'Mar 27, 2026',
    tags: ['slackcrm'],
    docUrl: 'https://docs.google.com/presentation/d/1Lm7NpQ4rS8tU2vW3xY6zA0bC9dE5fG1hI2jK3lM4nO/edit',
    emoji: '📬',
  },
  {
    id: '6',
    title: 'CRM-in-LLM Experience',
    tldr: 'CRM in LLM solves acute pain — reduced context switching and streamlined data entry. Users need familiar UI patterns, flexible outputs, and data citation.',
    author: 'Michelle McDonald',
    date: 'Feb 18, 2026',
    tags: ['ai-adoption'],
    docUrl: 'https://docs.google.com/presentation/d/1Pq9RsT6uV8wX0yZ2aB3cD4eF5gH6iJ7kL8mN9oP0qR/edit',
    emoji: '🧠',
  },
  {
    id: '7',
    title: 'Onboarding Guidance Testing',
    tldr: 'The "Do-and-Learn" approach is a winner. Immersive tasks are more effective than passive "Show & Tell." Low visual affordance caused friction.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Mar 12, 2026',
    tags: ['onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1St3UvW4xY5zA6bC7dE8fG9hI0jK1lM2nO3pQ4rS5tU/edit',
    emoji: '🧭',
  },
  {
    id: '8',
    title: 'Relationship Intelligence Research',
    tldr: 'When sellers can manage an entire Buyer Group, they reduce late-stage deal stalls. Top skills: find people, identify problems, build momentum, remember details.',
    author: 'Susannah Lingo',
    date: 'Apr 27, 2026',
    tags: ['sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1Vw6XyZ7aB8cD9eF0gH1iJ2kL3mN4oP5qR6sT7uV8wX/edit',
    emoji: '🤝',
  },
  {
    id: '9',
    title: 'Capacity Planning Research',
    tldr: 'Cascading UI and org-based hierarchy validated as critical foundations. Key opportunities: module interconnectivity, default-on data, demand-based modeling.',
    author: 'Susannah Lingo',
    date: 'Feb 13, 2026',
    tags: ['sales-planning'],
    docUrl: 'https://docs.google.com/presentation/d/1Yz0AB1cD2eF3gH4iJ5kL6mN7oP8qR9sT0uV1wX2yZ3/edit',
    emoji: '📊',
  },
  {
    id: '10',
    title: 'Arcade Video Testing for Onboarding',
    tldr: 'Video effectively orients users and builds confidence. Primary friction: perceived length from lack of progress cues and inability to control pacing.',
    author: 'Merlyn Fraga Francis Xavier',
    date: 'Apr 16, 2026',
    tags: ['onboarding'],
    docUrl: 'https://docs.google.com/presentation/d/1aB2cD3eF4gH5iJ6kL7mN8oP9qR0sT1uV2wX3yZ4aB5/edit',
    emoji: '🎬',
  },
];

const CROSS_STUDY_CONNECTIONS = [
  {
    id: 'c1',
    pattern: 'Onboarding friction is the #1 blocker across 5 studies',
    studies: ['SMB Lifecycle Jobs Map', 'The Suites Experience Report', 'Onboarding Guidance Testing', 'Day 1 Setup', 'Day 1 in Slack'],
    insight: 'Time-to-value determines adoption. If value isn\'t obvious in the first few sessions, users churn.',
  },
  {
    id: 'c2',
    pattern: 'AI trust requires transparency + human control',
    studies: ['AI Stratification for Downmarket', 'CRM-in-LLM Experience', 'SlackCRM Email Campaign'],
    insight: '88% of SMBs engage with AI but fewer than half actively use it. They need reasoning transparency and human-in-the-loop guardrails.',
  },
  {
    id: 'c3',
    pattern: 'SMBs want power without complexity',
    studies: ['SMB Lifecycle Jobs Map', 'The Suites Experience Report', 'CRM-in-LLM Experience'],
    insight: 'Users need sophisticated tools as easy as personal apps. Consumer AI has set a high bar — customers expect the same simplicity.',
  },
];

export function KaleidoscopeHomeView() {
  const [view, setView] = useState<ViewMode>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<InsightCard[]>([]);
  const [synthesizedAnswer, setSynthesizedAnswer] = useState('');
  const [queryHistory, setQueryHistory] = useState<{ query: string; topicKey: string; resultCount: number; timestamp: string }[]>([]);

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
            <SectionHeader title="Patterns across studies" subtitle="Insights that appear in multiple reports" icon="workflow" color="var(--color-aubergine-60)" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
              {CROSS_STUDY_CONNECTIONS.map(conn => (
                <ConnectionCard key={conn.id} pattern={conn.pattern} studies={conn.studies} insight={conn.insight} />
              ))}
            </div>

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
            {studies.map(s => (
              <span key={s} style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--content-tertiary)', backgroundColor: 'var(--surface-primary)', padding: '2px 8px', borderRadius: '4px' }}>{s}</span>
            ))}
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
