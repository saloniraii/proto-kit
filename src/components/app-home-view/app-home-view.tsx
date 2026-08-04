import { useState } from 'react';
import { ViewHeader } from '@slack/components/view-header/view-header';
import { BlockRenderer, type MessageBlock } from '@slack/components/block-kit';
import styles from './app-home-view.module.css';

interface AppHomeViewProps {
  appName: string;
  appAvatar: string;
  blocks: MessageBlock[];
  onAction?: (actionId: string) => void;
}

export function AppHomeView({ appName, appAvatar, blocks }: AppHomeViewProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'messages' | 'about'>('home');

  return (
    <div className={styles.root}>
      <ViewHeader channelName={appName} avatarSrc={appAvatar} hideBorder>
        <div className={styles.tabBar}>
          <button
            className={`${styles.tab} ${activeTab === 'home' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('home')}
          >
            Home
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'messages' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            Messages
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'about' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('about')}
          >
            About
          </button>
        </div>
      </ViewHeader>

      <div className={styles.content}>
        {activeTab === 'home' && (
          <div className={styles.blocksArea}>
            <BlockRenderer blocks={blocks} />
          </div>
        )}
        {activeTab === 'messages' && (
          <div className={styles.placeholder}>
            <p className={styles.placeholderText}>Send a message to start a conversation with {appName}.</p>
          </div>
        )}
        {activeTab === 'about' && (
          <div className={styles.aboutArea}>
            <img className={styles.aboutAvatar} src={appAvatar} alt={appName} />
            <h2 className={styles.aboutName}>{appName}</h2>
            <p className={styles.aboutDesc}>Connect your Salesforce data directly in Slack. Track leads, manage pipeline, and close deals faster without leaving your conversations.</p>
          </div>
        )}
      </div>
    </div>
  );
}
