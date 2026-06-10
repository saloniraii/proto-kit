import { TeamsChatStage } from './teams-chat-stage';
import { TeamsLeftRails } from './teams-left-rails';
import { TeamsTitleBar } from './teams-title-bar';
import styles from './teams-home.module.css';

export function TeamsHome() {
  return (
    <div className={styles.root}>
      <TeamsTitleBar />
      <div className={styles.body}>
        <TeamsLeftRails />
        <TeamsChatStage />
      </div>
    </div>
  );
}
