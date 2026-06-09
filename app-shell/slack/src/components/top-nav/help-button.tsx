import { SvgIcon } from '@lib/slack-kit/svg-icon/svg-icon';

interface HelpButtonProps {
  badgeCount?: number;
  onClick?: () => void;
}

export function HelpButton({ badgeCount = 0, onClick }: HelpButtonProps) {
  const ariaLabel = badgeCount > 0
    ? `Help, with ${badgeCount} unread`
    : 'Help';

  return (
    <button
      className="p-top_nav__button p-top_nav__help"
      onClick={onClick}
      aria-label={ariaLabel}
      data-qa="top-nav-help-button"
    >
      <SvgIcon name="help" size="20" />
      {badgeCount > 0 && (
        <span className="p-top_nav__help__badge">
          {badgeCount > 9 ? '9+' : badgeCount}
        </span>
      )}
    </button>
  );
}
