import type { ReactElement, SVGProps } from 'react'

export type IconName =
  | 'plus'
  | 'send'
  | 'attach'
  | 'tool'
  | 'slash'
  | 'chevron-down'
  | 'chevron-right'
  | 'sidebar'
  | 'search'
  | 'settings'
  | 'more'
  | 'copy'
  | 'thumb-up'
  | 'thumb-down'
  | 'refresh'
  | 'star'
  | 'folder'
  | 'sparkle'
  | 'close'
  | 'edit'
  | 'stop'
  | 'chat'
  | 'cowork'
  | 'code'
  | 'mic'
  | 'sliders'
  | 'artifacts'
  | 'clock'
  | 'sunrise'
  | 'shuffle'

interface Props extends SVGProps<SVGSVGElement> {
  name: IconName
  size?: number
}

const paths: Record<IconName, ReactElement> = {
  'plus': <path d="M12 5v14M5 12h14" />,
  'send': <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7Z" />,
  'attach': <path d="M21.44 11.05l-9.19 9.19a5.5 5.5 0 01-7.78-7.78l9.19-9.19a3.67 3.67 0 015.19 5.19l-9.2 9.19a1.83 1.83 0 01-2.59-2.59l8.49-8.49" />,
  'tool': <path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 005.4-5.4l-2.8 2.8-2.4-2.4 2.8-2.8z" />,
  'slash': <path d="M17 3L7 21" />,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
  'chevron-right': <path d="M9 6l6 6-6 6" />,
  'sidebar': <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>,
  'search': <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  'settings': <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></>,
  'more': <><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /><circle cx="5" cy="12" r="1.2" /></>,
  'copy': <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></>,
  'thumb-up': <path d="M7 22V11m0 0V5a3 3 0 016 0v6h5.5a2 2 0 012 2.3l-1.5 8a2 2 0 01-2 1.7H7z" />,
  'thumb-down': <path d="M17 2v11m0 0v6a3 3 0 01-6 0v-6H5.5a2 2 0 01-2-2.3l1.5-8A2 2 0 017 2h10z" />,
  'refresh': <><path d="M21 12a9 9 0 11-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  'star': <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1L12 2z" />,
  'folder': <path d="M3 6a2 2 0 012-2h4l2 3h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V6z" />,
  'sparkle': <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />,
  'close': <path d="M18 6L6 18M6 6l12 12" />,
  'edit': <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" /></>,
  'stop': <rect x="6" y="6" width="12" height="12" rx="2" />,
  'chat': <path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-6.4A8 8 0 1121 12z" />,
  'cowork': <><path d="M4 6h8" /><path d="M4 12h6" /><path d="M4 18h10" /><circle cx="17" cy="6" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="19" cy="18" r="1.6" /></>,
  'code': <><path d="M9 8l-5 4 5 4" /><path d="M15 8l5 4-5 4" /></>,
  'mic': <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0014 0" /><path d="M12 18v3" /></>,
  'sliders': <><path d="M4 6h9" /><path d="M17 6h3" /><circle cx="15" cy="6" r="2" /><path d="M4 12h3" /><path d="M11 12h9" /><circle cx="9" cy="12" r="2" /><path d="M4 18h11" /><path d="M19 18h1" /><circle cx="17" cy="18" r="2" /></>,
  'artifacts': <><circle cx="12" cy="12" r="3" /><path d="M12 3v3" /><path d="M12 18v3" /><path d="M3 12h3" /><path d="M18 12h3" /><path d="M5.6 5.6l2.1 2.1" /><path d="M16.3 16.3l2.1 2.1" /><path d="M5.6 18.4l2.1-2.1" /><path d="M16.3 7.7l2.1-2.1" /></>,
  'clock': <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  'sunrise': <><path d="M17 18a5 5 0 00-10 0" /><path d="M12 2v3" /><path d="M4.2 10.2l2.1 2.1" /><path d="M1 18h3" /><path d="M20 18h3" /><path d="M17.7 12.3l2.1-2.1" /><path d="M3 22h18" /></>,
  'shuffle': <><path d="M16 3h5v5" /><path d="M4 20l17-17" /><path d="M21 16v5h-5" /><path d="M15 15l6 6" /><path d="M4 4l5 5" /></>,
}

export function SvgIcon({ name, size = 16, ...rest }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}
