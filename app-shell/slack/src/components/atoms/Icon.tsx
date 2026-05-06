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
  | 'calendar'
  | 'sidebar-left'
  | 'mountain';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  className?: string;
}

// Map our icon names to tinyspeck icon names
// Note: 'mountain' is handled as a custom icon in the Icon component
const iconNameMap: Record<Exclude<IconName, 'mountain'>, string> = {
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
  'calendar': 'calendar',
  'sidebar-left': 'sidebar-left',
};

// Custom mountain icon SVG component
function MountainIcon({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 16L7.5 6L11 12L14.5 7L18 16H2Z"
        fill={color}
      />
      <path
        d="M7.5 6L11 12L14.5 7L18 16H2L7.5 6Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Icon({
  name,
  size = 20,
  color = 'currentColor',
}: IconProps) {
  // Handle custom mountain icon
  if (name === 'mountain') {
    return (
      <span style={{ color, display: 'inline-flex', alignItems: 'center' }}>
        <MountainIcon size={size} color={color} />
      </span>
    );
  }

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
