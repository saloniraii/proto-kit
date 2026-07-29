/**
 * maestro-main.tsx
 * Entry point for the Maestro marketing orchestration prototype
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/design-tokens/global.css';
import './styles/design-tokens/dark.css';
import './index.css';
import { Client } from '@slack/components/client/client';
import { FakeChannelConversation } from '@slack/components/fake-channel-conversation/fake-channel-conversation';
import { MaestroSplitPanel } from '@slack/components/maestro-split-panel/maestro-split-panel';

const mockChannels = [
  { id: 'marketing-campaigns', name: 'marketing-campaigns', isActive: true, isBold: true },
  { id: 'general', name: 'general', isActive: false },
  { id: 'random', name: 'random', isActive: false },
];

const mockDirectMessages = [
  { id: 'slackbot', name: 'Slackbot', isActive: false },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={{
      fontFamily: 'var(--font-family-default)',
      fontSize: 'var(--dt_static_type-size-base)',
      backgroundColor: 'rgb(var(--dt_color-plt-aubergine-80))',
      minHeight: '100vh'
    }}>
      <Client
        workspaceName="Marketing Cloud"
        workspaceIcon="images/workspaces/workspace-04.png"
        workspaceBadge={0}
        userAvatar="images/avatar-photo/Carmen Vega.png"
        userStatus="online"
        activeTab="home"
        activePage="marketing-campaigns"
        channels={mockChannels}
        directMessages={mockDirectMessages}
        apps={[]}
        salesforceItems={[]}
        isSplitViewOpen={true}
        splitView={<MaestroSplitPanel />}
      >
        <FakeChannelConversation />
      </Client>
    </div>
  </StrictMode>
);
