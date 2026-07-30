import './styles/design-tokens/global.css'
import './styles/design-tokens/dark.css'
import { Client } from '@slack/components/client/client'
import ChannelView from '@slack/components/channel-view/channel-view'
import { SlackbotConversationView } from '@slack/components/slackbot-conversation-view/slackbot-conversation-view'
import { SkillsbotConversationView } from '@slack/components/skillsbot-conversation-view/skillsbot-conversation-view'
import { ComplianceConversationView } from '@slack/components/compliance-conversation-view/compliance-conversation-view'
import { TodayView } from '@slack/components/today-view/today-view'
import { AppHomeView } from '@slack/components/app-home-view/app-home-view'
import { ListView } from '@slack/components/list-view/list-view'
import { Modal } from '@slack/components/modal/modal'
import { DetailPanel, type LeadDetailData } from '@slack/components/detail-panel/detail-panel'
import { salesforceCrmHomeBlocks } from './data/mockAppHomeData'
import {
  leadsColumns, leadsRows,
  accountsColumns, accountsRows,
  opportunitiesColumns, opportunitiesRows,
} from './data/mockListData'
import { useState } from 'react'
import type { MessageBlock } from './components/block-kit'
import {
  mockSalesforceItems,
  mockChannels,
  mockDirectMessages,
  mockApps,
} from './data/mockSidebarData'
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon'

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

const pageItems = [
  { id: 'unreads', name: 'Unreads' },
  { id: 'threads', name: 'Threads' },
  { id: 'drafts', name: 'Drafts & Sent' },
];

const allSidebarItems: { id: string; name: string; icon?: IconName }[] = [
  ...pageItems,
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
  const [activeTab, setActiveTab] = useState('home');
  const [activePage, setActivePage] = useState('general');
  const [detailLead, setDetailLead] = useState<LeadDetailData | null>(null);
  const [isSplitViewOpen, setIsSplitViewOpen] = useState(false);
  const [modalBlocks, setModalBlocks] = useState<MessageBlock[] | null>(null);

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
        onTabChange={setActiveTab}
        activePage={activePage}
        onPageClick={setActivePage}
        channels={mockChannels}
        directMessages={mockDirectMessages}
        salesforceItems={mockSalesforceItems}
        apps={mockApps}
        onChannelClick={(id) => setActivePage(id)}
        onDmClick={(id) => setActivePage(id)}
        onSalesforceClick={(id) => setActivePage(id)}
        onAppClick={(id) => setActivePage(id)}
        isSplitViewOpen={isSplitViewOpen}
        onSlackbotAiClick={() => setIsSplitViewOpen((prev) => !prev)}
        splitView={<SlackbotConversationView onLeadClick={() => setDetailLead(carmenLead)} />}
      >
        {/* Main content + optional detail panel side by side */}
        <div style={{ display: 'flex', height: '100%', minWidth: 0 }}>

          {/* Main pane — shrinks when detail panel is open */}
          <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
            {activeTab === 'today' && (
              <TodayView />
            )}

            {activeTab === 'home' && activePage === 'slackbot' && (
              <SlackbotConversationView onLeadClick={() => setDetailLead(carmenLead)} />
            )}

            {activeTab === 'home' && activePage === 'skillsbot' && (
              <SkillsbotConversationView />
            )}

            {activeTab === 'home' && activePage === 'salesforce-crm' && (
              <AppHomeView
                appName="Salesforce CRM"
                appAvatar="images/avatar-apps/Salesforce.png"
                blocks={salesforceCrmHomeBlocks}
              />
            )}

            {activeTab === 'home' && activePage === 'agent-compliance' && (
              <ComplianceConversationView />
            )}

            {activeTab === 'home' && activePage === 'sf-leads' && (
              <ListView title="Leads" columns={leadsColumns} rows={leadsRows} />
            )}

            {activeTab === 'home' && activePage === 'sf-accounts' && (
              <ListView title="Accounts" columns={accountsColumns} rows={accountsRows} />
            )}

            {activeTab === 'home' && activePage === 'sf-opportunities' && (
              <ListView title="Opportunities" columns={opportunitiesColumns} rows={opportunitiesRows} />
            )}

            {activeTab === 'home' && !['slackbot', 'skillsbot', 'salesforce-crm', 'sf-leads', 'sf-accounts', 'sf-opportunities', 'agent-compliance'].includes(activePage) && (
              <ChannelView channelId={activePage} channelName={activeChannelName} icon={activeIcon} avatarSrc={activeAvatarSrc} />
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
              onClose={() => setDetailLead(null)}
            />
          )}
        </div>
      </Client>

      {modalBlocks && (
        <Modal
          title="Add New Lead"
          blocks={modalBlocks}
          submitLabel="Create"
          onSubmit={() => setModalBlocks(null)}
          onClose={() => setModalBlocks(null)}
        />
      )}
    </div>
  )
}

export default App
