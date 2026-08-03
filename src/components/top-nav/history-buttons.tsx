import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

interface HistoryButtonsProps {
  onBack?: () => void;
  onForward?: () => void;
  onHistory?: () => void;
  isBackDisabled?: boolean;
  isForwardDisabled?: boolean;
}

export function HistoryButtons({
  onBack,
  onForward,
  onHistory,
  isBackDisabled = false,
  isForwardDisabled = false,
}: HistoryButtonsProps) {
  return (
    <div className="p-ia4_history_buttons">
      <button
        className="p-ia4_history_buttons__button p-ia4_history_buttons__button-back"
        onClick={onBack}
        aria-disabled={isBackDisabled}
        aria-label="Back in history"
        data-qa="history_back_button"
      >
        <SvgIcon name="arrow-left" size="20" />
      </button>
      <button
        className="p-ia4_history_buttons__button p-ia4_history_buttons__button-forward"
        onClick={onForward}
        aria-disabled={isForwardDisabled}
        aria-label="Forward in history"
        data-qa="history_forward_button"
      >
        <SvgIcon name="arrow-right" size="20" />
      </button>
      <button
        className="p-ia4_history_buttons__button p-ia4_history_buttons__button-history"
        onClick={onHistory}
        aria-label="History"
        data-qa="history_menu_button"
      >
        <SvgIcon name="clock" size="20" />
      </button>
    </div>
  );
}
