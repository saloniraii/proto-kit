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
import { MaestroConversationView } from '@slack/components/maestro-conversation-view/maestro-conversation-view';

const mockChannels = [
  { id: 'general', name: 'general', isActive: false },
  { id: 'random', name: 'random', isActive: false },
];

const mockDirectMessages = [
  { id: 'maestro', name: 'Maestro', isActive: true, isBold: true },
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
        activePage="maestro"
        channels={mockChannels}
        directMessages={mockDirectMessages}
        apps={[]}
        salesforceItems={[]}
      >
        <MaestroConversationView />
      </Client>
    </div>
  </StrictMode>
);
