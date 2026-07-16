import './styles/design-tokens/global.css'
import './styles/design-tokens/dark.css'
import { Client } from './components/client/client'
import ChannelView from './components/channel-view/channel-view'
import { SlackbotConversationView } from './components/slackbot-conversation-view/slackbot-conversation-view'
import { SkillsbotConversationView } from './components/skillsbot-conversation-view/skillsbot-conversation-view'
import { TodayView } from './components/today-view/today-view'
import { DetailPanel, type LeadDetailData } from './components/detail-panel/detail-panel'
import {
  mockSalesforceItems,
  mockChannels,
  mockDirectMessages,
  mockApps,
} from './data/mockSidebarData'
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon'
import { useAppStore, appStore } from './lib/appStore'

const carmenLead: LeadDetailData = {
  name: 'Carmen Vega',
  company: 'Acme Inc',
  title: 'Senior Business Operations Manager',
  email: 'cvega@acmeinc.com',
  status: 'New',
  statusColor: 'rgb(var(--dt_color-plt-ocean-50))',
  owner: 'You',
  createdDate: 'May 1, 2026',
  leadSource: 'Slack CRM Onboarding',
};

const allSidebarItems: { id: string; name: string; icon?: IconName }[] = [
  ...mockSalesforceItems,
  ...mockChannels,
  ...mockDirectMessages,
  ...mockApps,
];

const PAGE_ICONS: Record<string, { icon?: IconName; avatarSrc?: string }> = {
  unreads: { icon: 'document' },
  threads: { icon: 'threads' },
  drafts: { icon: 'send' },
};

function App() {
  const { activeTab, activePage, isSplitViewOpen, detailLeadOpen } = useAppStore();
  const detailLead: LeadDetailData | null = detailLeadOpen ? carmenLead : null;

  const activeItem = allSidebarItems.find((item) => item.id === activePage);
  const activeChannelName = activeItem?.name ?? activePage;
  const activePageMeta = PAGE_ICONS[activePage] ?? {};
  const activeIcon = activePageMeta.icon ?? activeItem?.icon;
  const activeAvatarSrc = activePageMeta.avatarSrc;

  return (
    <div style={{
      fontFamily: 'var(--font-family-default)',
      fontSize: 'var(--dt_static_type-size-base)',
      backgroundColor: 'rgb(var(--dt_color-plt-aubergine-80))',
      minHeight: '100vh'
    }}>
      <Client
        workspaceName="Acme Inc"
        workspaceIcon="images/workspaces/workspace-04.png"
        workspaceBadge={2}
        userAvatar="images/avatar-photo/Carmen Vega.png"
        userStatus="online"
        activeTab={activeTab}
        onTabChange={(t: string) => appStore.set({ activeTab: t })}
        activePage={activePage}
        onPageClick={(p: string) => appStore.set({ activePage: p })}
        channels={mockChannels}
        directMessages={mockDirectMessages}
        salesforceItems={mockSalesforceItems}
        apps={mockApps}
        onChannelClick={(id) => appStore.set({ activePage: id })}
        onDmClick={(id) => appStore.set({ activePage: id })}
        onSalesforceClick={(id) => appStore.set({ activePage: id })}
        onAppClick={(id) => appStore.set({ activePage: id })}
        isSplitViewOpen={isSplitViewOpen}
        onSlackbotAiClick={() => appStore.set({ isSplitViewOpen: !isSplitViewOpen })}
        splitView={<SlackbotConversationView onLeadClick={() => appStore.set({ detailLeadOpen: true })} />}
      >
        {/* Main content + optional detail panel side by side */}
        <div style={{ display: 'flex', height: '100%', minWidth: 0 }}>

          {/* Main pane — shrinks when detail panel is open */}
          <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
            {activeTab === 'today' && (
              <TodayView />
            )}

            {activeTab === 'home' && activePage === 'slackbot' && (
              <SlackbotConversationView onLeadClick={() => appStore.set({ detailLeadOpen: true })} />
            )}

            {activeTab === 'home' && activePage === 'skillsbot' && (
              <SkillsbotConversationView />
            )}

            {activeTab === 'home' && activePage !== 'slackbot' && activePage !== 'skillsbot' && (
              <ChannelView channelName={activeChannelName} icon={activeIcon} avatarSrc={activeAvatarSrc} />
            )}

            {activeTab !== 'home' && activeTab !== 'today' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: 'var(--dt_color-constants-white)',
              }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 'var(--dt_static_type-size-base)', color: 'var(--dt_color-content-inv-sec)' }}>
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
              onClose={() => appStore.set({ detailLeadOpen: false })}
            />
          )}
        </div>
      </Client>
    </div>
  )
}

export default App
