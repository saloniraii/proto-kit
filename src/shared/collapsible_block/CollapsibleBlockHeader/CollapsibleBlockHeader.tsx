import React, { ReactNode } from "react"
import { Fade } from "shared/animations/Fade"
import ChevronBottomIcon from "shared/icons/arrows/chevron-bottom.svg?react"
import { StopEventPropagationWrapper } from "utilities/StopEventPropagationWrapper"

type CollapsibleBlockHeaderProps = {
  children?: ReactNode
  collapsed: boolean
  headerContent?: ReactNode
  onClick: () => void
}

export const CollapsibleBlockHeader = ({
  children,
  collapsed,
  headerContent = null,
  onClick = () => {},
}: CollapsibleBlockHeaderProps) => {
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <header className="header" data-collapsed={collapsed} data-cy="header" onClick={onClick}>
      <div className="title">
        <h5>
          <button type="button">
            <ChevronBottomIcon
              className="dropdown-arrow"
              color="grey750"
              data-cy="dropdown-arrow"
              size="small"
            />
            {children}
          </button>
        </h5>
      </div>
      <StopEventPropagationWrapper as="div" className="header-content" data-cy="header-content">
        <Fade>{!collapsed && headerContent}</Fade>
      </StopEventPropagationWrapper>
    </header>
  )
}
