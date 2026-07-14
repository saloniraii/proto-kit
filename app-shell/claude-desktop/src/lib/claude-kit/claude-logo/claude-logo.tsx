interface Props {
  size?: number
  title?: string
}

/** Stylized Claude asterisk mark. */
export function ClaudeLogo({ size = 20, title = 'Claude' }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={title}
      fill="currentColor"
    >
      <path d="M12 3.2c.5 0 .9.4.9.9v6l4.2-4.2a.9.9 0 111.2 1.3l-4.1 4.2h6a.9.9 0 010 1.8h-6l4.2 4.2a.9.9 0 11-1.3 1.3l-4.1-4.2v6a.9.9 0 01-1.8 0v-6l-4.2 4.2a.9.9 0 01-1.3-1.3l4.2-4.2h-6a.9.9 0 010-1.8h6L5.8 7.2a.9.9 0 011.2-1.3l4.1 4.2V4.1c0-.5.4-.9.9-.9z" />
    </svg>
  )
}
