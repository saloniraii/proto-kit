const SLACKBOT_AVATAR = 'images/avatar-apps/Slackbot.png';

interface SlackbotAiButtonProps {
  isActive?: boolean;
  avatarSrc?: string;
  onClick?: () => void;
}

export function SlackbotAiButton({
  isActive = false,
  avatarSrc = SLACKBOT_AVATAR,
  onClick,
}: SlackbotAiButtonProps) {
  const buttonClass = `p-slackbot_ai_button${isActive ? ' p-slackbot_ai_button--active' : ''}`;

  return (
    <div className="p-slackbot_ai_button__wrapper">
      <div className="p-slackbot_ai_button__container">
        <button
          className={buttonClass}
          onClick={onClick}
          aria-label="Chat with Slackbot AI"
          data-qa="slackbot-ai-button"
        >
          <img
            className="p-slackbot_ai_button__avatar"
            src={avatarSrc}
            alt=""
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
}
