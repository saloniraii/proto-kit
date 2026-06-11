import './styles/design-tokens/global.css'
import './styles/design-tokens/dark.css'
import { useEffect, useMemo } from 'react'
import { SalesAgentProvider, useSalesAgent } from './contexts/SalesAgentContext'
import { PlatformHeader } from './components/platform-header/platform-header'
import { SlackPlatform } from './components/platforms/SlackPlatform'
import { WebsitePlatform } from './components/platforms/WebsitePlatform'
import { ChatGPTPlatform } from './components/platforms/ChatGPTPlatform'
import { LinkedInPlatform } from './components/platforms/LinkedInPlatform'
import { TeamsPlatform } from './components/platforms/TeamsPlatform'
import { PrototypeLauncher } from './components/prototype-launcher/prototype-launcher'
import { getInstanceFromSearch } from './instances/config'
import type { PrototypeInstanceConfig } from './instances/config'
import { ContentEditorProvider } from './contexts/ContentEditorContext'

interface AppContentProps {
  appName: string;
  enabledPlatforms: Array<'website' | 'slack' | 'chatgpt' | 'linkedin' | 'teams'>;
  instanceConfig: PrototypeInstanceConfig;
}

function AppContent({ appName, enabledPlatforms, instanceConfig }: AppContentProps) {
  const { currentPlatform, switchPlatform } = useSalesAgent();
  const effectivePlatform = enabledPlatforms.includes(currentPlatform)
    ? currentPlatform
    : enabledPlatforms[0];

  useEffect(() => {
    if (!enabledPlatforms.includes(currentPlatform)) {
      switchPlatform(enabledPlatforms[0]);
    }
  }, [currentPlatform, enabledPlatforms, switchPlatform]);

  useEffect(() => {
    const desiredPlatform = instanceConfig.defaultPlatform;
    if (desiredPlatform && enabledPlatforms.includes(desiredPlatform)) {
      switchPlatform(desiredPlatform);
    }
  }, [enabledPlatforms, instanceConfig.defaultPlatform, switchPlatform]);

  return (
    <>
      <PlatformHeader appName={appName} availablePlatforms={enabledPlatforms} />
      {effectivePlatform === 'website' && <WebsitePlatform slackVariant={instanceConfig.slack.variant} />}
      {effectivePlatform === 'slack' && <SlackPlatform slackVariant={instanceConfig.slack.variant} />}
      {effectivePlatform === 'chatgpt' && <ChatGPTPlatform />}
      {effectivePlatform === 'linkedin' && <LinkedInPlatform />}
      {effectivePlatform === 'teams' && <TeamsPlatform />}
    </>
  );
}

function App() {
  const instanceConfig = useMemo(() => getInstanceFromSearch(window.location.search), []);

  if (!instanceConfig) {
    return <PrototypeLauncher />;
  }

  return (
    <SalesAgentProvider>
      <ContentEditorProvider>
        <AppContent
          appName={instanceConfig.name}
          enabledPlatforms={instanceConfig.enabledPlatforms}
          instanceConfig={instanceConfig}
        />
      </ContentEditorProvider>
    </SalesAgentProvider>
  );
}

export default App
