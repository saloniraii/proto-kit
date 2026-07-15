interface UnreadDotProps {
  className?: string;
  dataQa?: string;
}

export function UnreadDot({ className = '', dataQa }: UnreadDotProps) {
  return <div className={`p-unread_dot ${className}`.trim()} data-qa={dataQa} />;
}
