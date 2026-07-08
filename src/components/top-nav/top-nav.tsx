import './top-nav.css';
import { HistoryButtons } from '@slack/components/top-nav/history-buttons';
import { Search } from '@slack/components/top-nav/search';
import { SlackbotAiButton } from '@slack/components/top-nav/slackbot-ai-button';
import { HelpButton } from '@slack/components/top-nav/help-button';

interface TopNavProps {
  teamName?: string;
  onSlackbotAiClick?: () => void;
  onHelpClick?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  onHistory?: () => void;
  isSlackbotAiActive?: boolean;
  helpBadgeCount?: number;
}

export function TopNav({
  teamName = 'Acme Inc',
  onSlackbotAiClick,
  onHelpClick,
  onBack,
  onForward,
  onHistory,
  isSlackbotAiActive = false,
  helpBadgeCount = 0,
}: TopNavProps) {
  return (
    <div className="p-ia4_top_nav" role="toolbar" aria-label="Navigation" data-qa="top-nav">
      <div className="p-ia4_top_nav__container_wrapper">
        <div className="p-ia4_top_nav__left_container">
          <div className="p-ia4_top_nav__left_container--end">
            <HistoryButtons onBack={onBack} onForward={onForward} onHistory={onHistory} />
          </div>
        </div>

        <div className="p-ia4_top_nav__middle_container">
          <Search teamName={teamName} />
        </div>

        <div className="p-ia4_top_nav__right_container">
          <div className="p-ia4_top_nav__right_container--start">
            <SlackbotAiButton isActive={isSlackbotAiActive} onClick={onSlackbotAiClick} />
          </div>
          <div className="align_items_center display_flex">
            <HelpButton badgeCount={helpBadgeCount} onClick={onHelpClick} />
          </div>
        </div>
      </div>
    </div>
  );
}
