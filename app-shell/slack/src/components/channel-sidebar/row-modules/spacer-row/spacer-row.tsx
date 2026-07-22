import { memo } from 'react';

interface SpacerRowProps {
  height?: number;
}

export const SpacerRow = memo(function SpacerRow({ height = 10 }: SpacerRowProps) {
  return <div style={{ height, width: '100%', flexShrink: 0 }} />;
});
