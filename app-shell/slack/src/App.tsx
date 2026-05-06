import './styles/tokens.css'
import { WorkspaceLayout } from './components/templates/WorkspaceLayout'
import { ConversationView } from './components/organisms/ConversationView'
import { SlackbotConversationView } from './components/organisms/SlackbotConversationView'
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
  name: 'Carmen Vega',
  company: 'Acme Inc',
  title: 'Senior Business Operations Manager',
  email: 'cvega@acmeinc.com',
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
  const [activePage, setActivePage] = useState('slackbot');
  const [detailLead, setDetailLead] = useState<LeadDetailData | null>(null);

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
        workspaceName="Acme Inc"
        workspaceIcon="/pages/a-rice/slackcrm-hg/images/workspaces/workspace-04.png"
        workspaceBadge={2}
        userAvatar="/pages/a-rice/slackcrm-hg/images/avatar-photo/Carmen Vega.png"
        userStatus="online"
        userCustomStatus="🔮"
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
            {activeTab === 'home' && activePage === 'slackbot' && (
              <SlackbotConversationView onLeadClick={() => setDetailLead(carmenLead)} />
            )}

            {activeTab === 'home' && activePage === 'yukon' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#ffffff',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 'var(--text-headline)', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '16px' }}>
                    🏔️ Yukon
                  </p>
                  <p style={{ fontSize: 'var(--text-base)', color: 'rgba(255, 255, 255, 0.7)' }}>
                    Your Yukon content testing app
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'home' && activePage !== 'slackbot' && activePage !== 'yukon' && (
              <ConversationView channelName={activeChannelName} />
            )}

            {activeTab !== 'home' && (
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
