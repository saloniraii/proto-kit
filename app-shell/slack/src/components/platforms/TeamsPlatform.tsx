import { ExternalPlatformFrame } from './external-platform-frame';
import { TeamsHome } from '../teams-home/teams-home';

export function TeamsPlatform() {
  const useLegacyExperience =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('nativeTabs') === 'legacy';

  if (useLegacyExperience) {
    return <TeamsHome />;
  }

  return (
    <ExternalPlatformFrame
      title="Microsoft Teams Native Prototype"
      src="vendor/record-list-details/index.html?surface=msteams&variant=v2&flowVersion=20260612-prospect-table-v14"
    />
  );
}
