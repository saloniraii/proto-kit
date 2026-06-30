import { MentionBadge } from '@lib/slack-kit/mention-badge/mention-badge';

interface AccountSwitcherProps {
  teamIcon: string;
  teamName: string;
  otherWorkspaces?: number;
  totalMentionsCount?: number;
  hasUnreadWorkspaces?: boolean;
}

export function AccountSwitcher({
  teamIcon,
  teamName,
  otherWorkspaces = 2,
  totalMentionsCount = 0,
  hasUnreadWorkspaces = false,
}: AccountSwitcherProps) {
  const phantomIcons = Array.from({ length: Math.min(otherWorkspaces, 2) }, (_, i) => (
    <div className="p-account_switcher__phantom_team_icon" key={i} role="none" />
  ));

  return (
    <button
      className="p-account_switcher"
      aria-label={`Switch workspaces. Current: ${teamName}`}
      aria-haspopup="menu"
      data-qa="account_switcher_team_icon"
    >
      {phantomIcons}
      <div className="p-account_switcher__team_icon">
        <img src={teamIcon} alt="" aria-hidden />
      </div>
      {totalMentionsCount > 0 ? (
        <MentionBadge count={totalMentionsCount} />
      ) : (
        hasUnreadWorkspaces && <span className="p-unread_dot" />
      )}
    </button>
  );
}
