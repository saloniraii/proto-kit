import './styles/tokens.css'
import { WorkspaceLayout } from './components/templates/WorkspaceLayout'
import { OnboardingChatView } from './components/organisms/OnboardingChatView'
import { OnboardingContextPanel } from './components/organisms/OnboardingContextPanel'
import { StarterPage } from './components/pages/StarterPage'
import { useState } from 'react'
import { useOnboardingFlow } from './hooks/useOnboardingFlow'

function App() {
  const [showMarketing, setShowMarketing] = useState(true);

  if (showMarketing) {
    return <StarterPage onGetStarted={() => setShowMarketing(false)} />;
  }

  return <OnboardingApp />;
}

function OnboardingApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [activePage, setActivePage] = useState('slackbot');

  const flow = useOnboardingFlow();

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
        showToday={flow.showToday}
        showChannels={flow.showChannels}
      >
        <div style={{ display: 'flex', height: '100%', minWidth: 0 }}>
          {activeTab === 'home' && activePage === 'slackbot' && (
            <>
              {flow.panelView !== 'none' && (
                <OnboardingContextPanel
                  view={flow.panelView}
                  answers={flow.answers}
                  websiteResearch={flow.websiteResearch}
                  onMeetingPrep={flow.handleMeetingPrep}
                  onRecommendUpdates={flow.handleRecommendUpdates}
                  currentObjectKey={flow.currentObjectKey}
                  todayCards={flow.todayCards}
                />
              )}
              <OnboardingChatView
                messages={flow.messages}
                richContentMap={flow.richContentMap}
                onSend={flow.handleSend}
                inputDisabled={flow.inputDisabled}
                inputPlaceholder={flow.inputPlaceholder}
              />
            </>
          )}

          {activeTab !== 'home' && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '100%',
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
      </WorkspaceLayout>
    </div>
  )
}

export default App
