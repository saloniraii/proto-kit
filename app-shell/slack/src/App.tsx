import './styles/tokens.css'
import { WorkspaceLayout } from './components/templates/WorkspaceLayout'
import { ConversationView } from './components/organisms/ConversationView'
import { SlackbotConversationView } from './components/organisms/SlackbotConversationView'
import { TodayView } from './components/organisms/TodayView'
import { LandingPageBuilder } from './components/organisms/LandingPageBuilder'
import { MarketingMessageBuilder } from './components/organisms/MarketingMessageBuilder'
import { DetailPanel, type LeadDetailData } from './components/organisms/DetailPanel'
import { useState } from 'react'
import {
  mockStarredChannels,
  mockChannels,
  mockDirectMessages,
  mockMultiPersonDMs,
  mockApps,
} from './data/mockSidebarData'

const carmenLead: LeadDetailData = {
  name: 'Carmen Reyes',
  company: 'FinPath AI',
  title: 'Sales & Marketing Ops',
  email: 'carmen@finpath.ai',
  status: 'New',
  statusColor: 'var(--color-ocean-50)',
  owner: 'You',
  createdDate: 'May 1, 2026',
  leadSource: 'Slack CRM Onboarding',
};

const allSidebarItems: { id: string; name: string }[] = [
  ...mockStarredChannels,
  ...mockChannels,
  ...mockDirectMessages,
  ...mockMultiPersonDMs.map((m) => ({ id: m.id, name: m.names })),
  ...mockApps,
];

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [activePage, setActivePage] = useState('today');
  const [detailLead, setDetailLead] = useState<LeadDetailData | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);

  const activeChannelName =
    allSidebarItems.find((item) => item.id === activePage)?.name ?? activePage;

  return (
    <div style={{
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-base)',
      backgroundColor: 'var(--color-aubergine-80)',
      minHeight: '100vh'
    }}>
      <WorkspaceLayout
        workspaceName="FinPath AI"
        workspaceIcon="/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png"
        workspaceBadge={0}
        userAvatar="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
        userStatus="online"
        userCustomStatus="💡"
        activeTab={activeTab}
        onTabChange={setActiveTab}
        activePage={activePage}
        onPageClick={setActivePage}
        starredChannels={mockStarredChannels}
        channels={mockChannels}
        directMessages={mockDirectMessages}
        multiPersonDMs={mockMultiPersonDMs}
        apps={mockApps}
        onChannelClick={(id) => setActivePage(id)}
        onDMClick={(id) => setActivePage(id)}
        onAppClick={(id) => setActivePage(id)}
      >
        {/* Main content + optional detail panel side by side */}
        <div style={{ display: 'flex', height: '100%', minWidth: 0 }}>

          {/* Main pane — shrinks when detail panel is open */}
          <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
            {builderOpen ? (
              <LandingPageBuilder onExit={() => setBuilderOpen(false)} />
            ) : /* TEMPORARY entry point — final placement TBD */
            activeTab === 'home' && activePage === 'marketing' ? (
              <MarketingMessageBuilder onExit={() => setActivePage('today')} />
            ) : activeTab === 'home' && activePage === 'today' ? (
              <TodayView userName="Carmen" onCreateLandingPage={() => setBuilderOpen(true)} />
            ) : activeTab === 'home' && activePage === 'slackbot' ? (
              <SlackbotConversationView onLeadClick={() => setDetailLead(carmenLead)} />
            ) : activeTab === 'home' ? (
              <ConversationView channelName={activeChannelName} />
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#ffffff',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 'var(--text-base)', color: 'rgba(255, 255, 255, 0.7)' }}>
                    Active tab: <strong>{activeTab}</strong>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Detail panel — pushes main pane */}
          {detailLead && (
            <DetailPanel
              lead={detailLead}
              onClose={() => setDetailLead(null)}
            />
          )}
        </div>
      </WorkspaceLayout>
    </div>
  )
}

export default App
