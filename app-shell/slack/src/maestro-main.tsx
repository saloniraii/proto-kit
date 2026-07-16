/**
 * maestro-main.tsx
 * Entry point for the Maestro marketing orchestration prototype
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MaestroConversationView } from '@slack/components/maestro-conversation-view/maestro-conversation-view';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <MaestroConversationView />
    </div>
  </StrictMode>
);
