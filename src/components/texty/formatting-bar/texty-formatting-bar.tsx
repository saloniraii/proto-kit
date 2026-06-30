import { memo } from 'react';
import { TextyStickyFormattingBar } from '@slack/components/texty/formatting-bar/texty-sticky-formatting-bar';

interface TextyFormattingBarProps {
  useStickyComposer?: boolean;
  textyHasFocus?: boolean;
  activeFormats?: string[];
  onFormatButtonClick?: (format: string) => void;
  isDisabled?: boolean;
}

export const TextyFormattingBar = memo(function TextyFormattingBar({
  useStickyComposer = true,
  textyHasFocus = false,
  activeFormats = [],
  onFormatButtonClick,
  isDisabled = false,
}: TextyFormattingBarProps) {
  if (!useStickyComposer) {
    return null;
  }

  return (
    <TextyStickyFormattingBar
      textyHasFocus={textyHasFocus}
      activeFormats={activeFormats}
      onFormatButtonClick={onFormatButtonClick}
      isDisabled={isDisabled}
    />
  );
});

export default TextyFormattingBar;
