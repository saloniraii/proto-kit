/**
 * Icon Component
 *
 * Wraps @tinyspeck/icons with a consistent interface
 */

import { Icon as TinyspeckIcon } from '../../vendor/tinyspeck-icons/Icon';
import '../../vendor/tinyspeck-icons/build/styles.css';

export type IconName =
  | 'home'
  | 'dm'
  | 'bell'
  | 'files'
  | 'bookmark'
  | 'agentforce'
  | 'tools'
  | 'more'
  | 'plus'
  | 'caret-down'
  | 'caret-right'
  | 'settings'
  | 'compose'
  | 'document'
  | 'threads'
  | 'send'
  | 'edit'
  | 'schedule-send'
  | 'star'
  | 'star-outline'
  | 'channel'
  | 'lock'
  | 'channel-section'
  | 'direct-messages'
  | 'arrow-left'
  | 'arrow-right'
  | 'clock'
  | 'search'
  | 'help-circle'
  | 'user'
  | 'headphones'
  | 'canvas'
  | 'pin'
  | 'workflow'
  | 'emoji'
  | 'mention'
  | 'video'
  | 'microphone'
  | 'text-format'
  | 'close'
  | 'share'
  | 'sf-account'
  | 'sf-lead'
  | 'sf-cloud'
  | 'calendar'
  | 'sidebar-left'
  | 'cogs'
  | 'building'
  | 'buildings'
  | 'plug'
  | 'apps'
  | 'user-groups'
  | 'user-add'
  | 'user-directory'
  | 'lock-filled'
  | 'key'
  | 'globe'
  | 'credit-card'
  | 'list-view'
  | 'new-window'
  | 'bolt-filled'
  | 'home-filled'
  | 'gauge'
  | 'security'
  | 'shared-channel'
  | 'ai-summary'
  | 'ai-huddle-summary'
  | 'ai-workflow'
  | 'lists';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  className?: string;
}

// Map our icon names to tinyspeck icon names
const iconNameMap: Record<IconName, string> = {
  home: 'home',
  dm: 'direct-messages',
  bell: 'mentions',
  files: 'folder',
  bookmark: 'bookmark',
  agentforce: 'agentforce',
  tools: 'wrench',
  more: 'ellipsis-horizontal-filled',
  plus: 'plus',
  'caret-down': 'caret-down',
  'caret-right': 'caret-right',
  settings: 'settings-filled',
  compose: 'compose',
  document: 'document',
  threads: 'threads',
  send: 'send',
  edit: 'edit',
  'schedule-send': 'schedule-send',
  star: 'star-filled',
  'star-outline': 'star',
  channel: 'channel',
  lock: 'lock',
  'channel-section': 'channel-section',
  'direct-messages': 'user',
  'arrow-left': 'arrow-left',
  'arrow-right': 'arrow-right',
  clock: 'clock',
  search: 'search',
  'help-circle': 'help',
  user: 'user',
  headphones: 'headphones',
  canvas: 'canvas',
  pin: 'pin',
  workflow: 'bolt',
  emoji: 'emoji',
  mention: 'mentions',
  video: 'video',
  microphone: 'microphone',
  'text-format': 'text',
  close: 'close',
  share: 'share',
  'sf-account': 'sf-account',
  'sf-lead': 'sf-lead',
  'sf-cloud': 'sf-cloud',
  'calendar': 'calendar',
  'sidebar-left': 'sidebar-left',
  cogs: 'cogs',
  building: 'building',
  buildings: 'buildings',
  plug: 'plug',
  apps: 'apps',
  'user-groups': 'user-groups',
  'user-add': 'user-add',
  'user-directory': 'user-directory',
  'lock-filled': 'lock-filled',
  key: 'key',
  globe: 'globe',
  'credit-card': 'credit-card',
  'list-view': 'list-view',
  'new-window': 'new-window',
  'bolt-filled': 'bolt-filled',
  'home-filled': 'home-filled',
  gauge: 'gauge',
  security: 'security',
  'shared-channel': 'shared-channel',
  'ai-summary': 'ai-summary',
  'ai-huddle-summary': 'ai-huddle-summary',
  'ai-workflow': 'ai-workflow',
  lists: 'lists',
};

export function Icon({
  name,
  size = 20,
  color = 'currentColor',
}: IconProps) {
  const tinyspeckName = iconNameMap[name];

  if (!tinyspeckName) {
    console.warn(`Icon "${name}" not found in iconNameMap`);
    return null;
  }

  // Map size to tinyspeck's supported sizes ('16', '18', '20', '24', or 'inherit')
  let tinyspeckSize: '16' | '18' | '20' | '24' | 'inherit' = '20';
  if (size === 16) {
    tinyspeckSize = '16';
  } else if (size === 18) {
    tinyspeckSize = '18';
  } else if (size === 20) {
    tinyspeckSize = '20';
  } else if (size === 24) {
    tinyspeckSize = '24';
  } else if (size < 17) {
    tinyspeckSize = '16';
  } else if (size < 19) {
    tinyspeckSize = '18';
  } else if (size < 22) {
    tinyspeckSize = '20';
  } else {
    tinyspeckSize = '24';
  }

  return (
    <span style={{ color, display: 'inline-flex', alignItems: 'center' }}>
      <TinyspeckIcon
        name={tinyspeckName as any}
        size={tinyspeckSize}
      />
    </span>
  );
}
