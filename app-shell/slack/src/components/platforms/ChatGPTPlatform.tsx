import { ExternalPlatformFrame } from './external-platform-frame';
import { ChatGPTHome } from '../chatgpt-home/chatgpt-home';

export function ChatGPTPlatform() {
  const useLegacyExperience =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('nativeTabs') === 'legacy';

  if (useLegacyExperience) {
    return <ChatGPTHome />;
  }

  return (
    <ExternalPlatformFrame
      title="ChatGPT Native Prototype"
      src="vendor/record-list-details/index.html?surface=chatgpt&variant=v2&flowVersion=20260612-prospect-table-v14"
    />
  );
}
