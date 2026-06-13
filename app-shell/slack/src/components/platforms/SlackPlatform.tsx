/**
 * SlackPlatform
 *
 * Wraps the existing Slack UI and enhances it with Sales Agent features
 */

import { useEffect, useState } from 'react';
import { Client } from '../client/client';
import ChannelView from '../channel-view/channel-view';
import { SalesAgentSlackbotView } from '../sales-agent-slackbot/sales-agent-slackbot-view';
import { SalesAgentDMView } from '../sales-agent-dm/sales-agent-dm-view';
import MyLeadEscalationsSpace from '../my-lead-escalations-space/my-lead-escalations-space';
import LiveConversationWorkspace from '../my-lead-escalations-space/live-conversation-workspace';
import MyLeadFeedView from '../my-lead-feed/my-lead-feed-view';
import SalesforceAppChannelView from '../salesforce-app-channel/salesforce-app-channel-view';
import MyLeadEscalationsLeadPanel from '../my-lead-escalations-space/my-lead-escalations-lead-panel';
import { MyLeadEscalationsThreadPanel } from '../my-lead-escalations-space/my-lead-escalations-thread-panel';
import { DetailPanel, type LeadDetailData } from '../detail-panel/detail-panel';
import { UserProfilePanel } from '../user-profile-panel/user-profile-panel';
import { getUserByName, type UserProfile } from '../../data/mockUsers';
import {
  mockSalesforceItems,
  mockChannels,
  mockDirectMessages,
  mockApps,
} from '../../data/mockSidebarData';
import type { IconName } from '@lib/slack-kit/svg-icon/svg-icon';
import { useSalesAgent } from '../../contexts/SalesAgentContext';
import type { PrototypeInstanceConfig } from '../../instances/config';
import type { NotificationUseCaseId } from '../../data/payload-system';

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
  'sales-agent': { avatarSrc: 'images/avatar-apps/Slackbot.png' },
};

interface SlackPlatformProps {
  slackVariant?: PrototypeInstanceConfig['slack']['variant'];
}

interface DraftReplyTrigger {
  id: string;
}

interface MeetingPrepTrigger {
  id: string;
  useCaseId: 'meeting_booked' | 'hot_qualified_lead';
}

export function SlackPlatform({ slackVariant = 'engagement' }: SlackPlatformProps) {
  const { pendingSlackNavigation, clearPendingSlackNavigation } = useSalesAgent();
  const storageKey = `slack-platform-view:${slackVariant}`;
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === 'undefined') return 'home';
    const saved = window.sessionStorage.getItem(storageKey);
    if (!saved) return 'home';
    try {
      const parsed = JSON.parse(saved) as { activeTab?: string };
      return parsed.activeTab ?? 'home';
    } catch {
      return 'home';
    }
  });
  const [activePage, setActivePage] = useState(() => {
    if (typeof window === 'undefined') return 'general';
    const saved = window.sessionStorage.getItem(storageKey);
    if (!saved) return 'general';
    try {
      const parsed = JSON.parse(saved) as { activePage?: string };
      return parsed.activePage ?? 'general';
    } catch {
      return 'general';
    }
  });
  const [activeUseCaseId, setActiveUseCaseId] = useState<NotificationUseCaseId | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.sessionStorage.getItem(storageKey);
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved) as { activeUseCaseId?: NotificationUseCaseId | null };
      return parsed.activeUseCaseId ?? null;
    } catch {
      return null;
    }
  });
  const [hasEscalationBadge, setHasEscalationBadge] = useState(true);
  const [detailLead, setDetailLead] = useState<LeadDetailData | null>(null);
  const [leadEscalationRecord, setLeadEscalationRecord] = useState<LeadDetailData | null>(null);
  const [leadEscalationThreadScenario, setLeadEscalationThreadScenario] = useState<'passed' | 'claimed' | 'expired' | null>(null);
  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);
  const [isSplitViewOpen, setIsSplitViewOpen] = useState(false);
  const [draftReplyTrigger, setDraftReplyTrigger] = useState<DraftReplyTrigger | null>(null);
  const [meetingPrepTrigger, setMeetingPrepTrigger] = useState<MeetingPrepTrigger | null>(null);
  const [isLiveConversationOpen, setIsLiveConversationOpen] = useState(false);

  const activeItem = allSidebarItems.find((item) => item.id === activePage);
  const activeChannelName = activeItem?.name ?? activePage;
  const activePageMeta = PAGE_ICONS[activePage] ?? {};
  const activeIcon = activePageMeta.icon ?? activeItem?.icon;
  const activeAvatarSrc = activePageMeta.avatarSrc;
  const apps = slackVariant === 'july-september'
    ? [{ id: 'app-salesforce', name: 'Salesforce', avatarSrc: 'images/avatar-apps/Salesforce.png' }, ...mockApps]
    : mockApps;
  const salesforceItems = mockSalesforceItems.map((item) =>
    item.id === 'sf-lead-escalations'
      ? { ...item, badge: hasEscalationBadge ? 1 : undefined }
      : item
  );

  useEffect(() => {
    if (!pendingSlackNavigation) return;
    setActiveTab('home');
    setActivePage(pendingSlackNavigation.channelId);
    setActiveUseCaseId(pendingSlackNavigation.useCaseId ?? null);
    setDetailLead(null);
    setLeadEscalationRecord(null);
    setLeadEscalationThreadScenario(null);
    setProfileUser(null);
    setIsLiveConversationOpen(false);
    clearPendingSlackNavigation();
  }, [pendingSlackNavigation, clearPendingSlackNavigation]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(
      storageKey,
      JSON.stringify({ activeTab, activePage, activeUseCaseId })
    );
  }, [activePage, activeTab, activeUseCaseId, storageKey]);

  // Handle @mention clicks
  const handleMentionClick = (username: string) => {
    const user = getUserByName(username);
    if (user) {
      setProfileUser(user);
      setDetailLead(null);
      setLeadEscalationRecord(null);
      setLeadEscalationThreadScenario(null);
    }
  };

  // Enhanced sidebar with Sales Agent DM
  const enhancedDirectMessages = [
    { id: 'sales-agent', name: 'Sales Agent', badge: 2 },
    ...mockDirectMessages,
  ];

  return (
    <div style={{
      fontFamily: 'var(--font-family-default)',
      fontSize: 'var(--dt_static_type-size-base)',
      backgroundColor: 'rgb(var(--dt_color-plt-aubergine-80))',
      height: 'calc(100vh - 40px)', // Account for fixed global platform header
      marginTop: '40px',
      boxSizing: 'border-box',
      overflow: 'hidden',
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
        onPageClick={(id) => {
          setActiveUseCaseId(null);
          setActivePage(id);
        }}
        channels={mockChannels}
        directMessages={enhancedDirectMessages}
        salesforceItems={salesforceItems}
        apps={apps}
        onChannelClick={(id) => {
          setActiveUseCaseId(null);
          setActivePage(id);
        }}
        onDmClick={(id) => {
          setActiveUseCaseId(null);
          setActivePage(id);
        }}
        onSalesforceClick={(id) => {
          setActiveUseCaseId(null);
          setActivePage(id);
        }}
        onAppClick={(id) => {
          setActiveUseCaseId(null);
          setActivePage(id);
        }}
        isSplitViewOpen={isSplitViewOpen}
        onSlackbotAiClick={() => setIsSplitViewOpen((prev) => !prev)}
        splitView={<SalesAgentSlackbotView draftReplyTrigger={draftReplyTrigger} meetingPrepTrigger={meetingPrepTrigger} slackVariant={slackVariant} />}
      >
        <div style={{ display: 'flex', height: '100%', minWidth: 0 }}>
          <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
            {activeTab === 'home' && activePage === 'slackbot' && (
              <SalesAgentSlackbotView draftReplyTrigger={draftReplyTrigger} meetingPrepTrigger={meetingPrepTrigger} slackVariant={slackVariant} />
            )}

            {activeTab === 'home' && activePage === 'sales-agent' && (
              <SalesAgentDMView onLeadClick={(lead) => {
                setDetailLead({
                  name: lead.name,
                  company: lead.company,
                  title: lead.title,
                  email: lead.email,
                  status: lead.status === 'unassigned' ? 'New' : 'Active',
                  statusColor: 'rgb(var(--dt_color-plt-ocean-50))',
                  owner: lead.owner,
                  createdDate: new Date(lead.createdAt).toLocaleDateString(),
                });
                setProfileUser(null);
                setLeadEscalationRecord(null);
                setLeadEscalationThreadScenario(null);
              }} />
            )}

            {activeTab === 'home' && activePage !== 'slackbot' && activePage !== 'sales-agent' && (
              activePage === 'sf-lead-escalations' ? (
                isLiveConversationOpen ? (
                  <LiveConversationWorkspace onClose={() => setIsLiveConversationOpen(false)} />
                ) : (
                  <MyLeadEscalationsSpace
                    channelName={activeChannelName}
                    icon={activeIcon}
                    avatarSrc={activeAvatarSrc}
                    activeUseCaseId={activeUseCaseId}
                    enableLiveConversationWorkspace={slackVariant === 'vision'}
                    onMentionClick={handleMentionClick}
                    onLeadRecordClick={() => {
                      setLeadEscalationRecord({
                        name: 'Jordan Miller',
                        company: 'NonProfitCo',
                        title: 'VP, Revenue Operations',
                        email: 'jmiller@nonprofitco.org',
                        status: 'Escalated',
                        statusColor: 'rgb(var(--dt_color-plt-paprika-50))',
                        owner: 'Tanya Patel',
                        createdDate: 'Jun 8, 2026',
                        leadSource: 'Web Chat',
                        notes: 'Escalated from web chat due to pricing + human quote request.',
                      });
                      setProfileUser(null);
                      setDetailLead(null);
                      setLeadEscalationThreadScenario(null);
                    }}
                    onThreadOpen={(scenario) => {
                      setLeadEscalationThreadScenario(scenario);
                      setLeadEscalationRecord(null);
                      setProfileUser(null);
                      setDetailLead(null);
                    }}
                    onActionTaken={() => setHasEscalationBadge(false)}
                    onDraftReplyClick={() => {
                      setIsSplitViewOpen(true);
                      setDraftReplyTrigger({ id: `draft-reply-${Date.now()}` });
                    }}
                    onLiveConversationClaim={() => {
                      setIsLiveConversationOpen(true);
                      setLeadEscalationRecord(null);
                      setLeadEscalationThreadScenario(null);
                      setProfileUser(null);
                      setDetailLead(null);
                    }}
                  />
                )
              ) : activePage === 'sf-lead-feed' ? (
                <MyLeadFeedView />
              ) : activePage === 'app-salesforce' ? (
                <SalesforceAppChannelView
                  activeUseCaseId={activeUseCaseId}
                  onLeadRecordClick={() => {
                    setLeadEscalationRecord({
                      name: 'Jordan Miller',
                      company: 'NonProfitCo',
                      title: 'VP, Revenue Operations',
                      email: 'jmiller@nonprofitco.org',
                      status: 'Escalated',
                      statusColor: 'rgb(var(--dt_color-plt-paprika-50))',
                      owner: 'Tanya Patel',
                      createdDate: 'Jun 8, 2026',
                      leadSource: 'Web Chat',
                      notes: 'Escalated from web chat due to pricing + human quote request.',
                    });
                    setProfileUser(null);
                    setDetailLead(null);
                    setLeadEscalationThreadScenario(null);
                  }}
                  onMentionClick={handleMentionClick}
                  onMeetingPrepRequest={(useCaseId) => {
                    setIsSplitViewOpen(true);
                    setMeetingPrepTrigger({ id: `meeting-prep-${Date.now()}`, useCaseId });
                  }}
                />
              ) : (
                <ChannelView
                  channelName={activeChannelName}
                  icon={activeIcon}
                  avatarSrc={activeAvatarSrc}
                  onMentionClick={handleMentionClick}
                />
              )
            )}

            {activeTab !== 'home' && (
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

          {detailLead && (
            <DetailPanel
              lead={detailLead}
              onClose={() => setDetailLead(null)}
            />
          )}

          {leadEscalationRecord && (
            <MyLeadEscalationsLeadPanel
              lead={leadEscalationRecord}
              onClose={() => setLeadEscalationRecord(null)}
            />
          )}

          {leadEscalationThreadScenario && (
            <MyLeadEscalationsThreadPanel
              scenario={leadEscalationThreadScenario}
              onClose={() => setLeadEscalationThreadScenario(null)}
              onMentionClick={handleMentionClick}
            />
          )}

          {profileUser && (
            <UserProfilePanel
              user={profileUser}
              onClose={() => setProfileUser(null)}
            />
          )}
        </div>
      </Client>
    </div>
  );
}
