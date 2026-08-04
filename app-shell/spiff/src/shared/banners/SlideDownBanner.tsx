import React from "react"
import classNames from "classnames"
import RaisedHands from "images/RaisedHands.svg?react"
import { SlideVertical } from "shared/animations/SlideVertical"
import { useCoreSelector } from "src/redux/helpers"

// Steps to implement this component:
//  - add `position: relative` to the banner's parent
//  - dispatch animateSlideDownBanner action
//  - Use margin-top on sibling element that the banner will "sit" on top of
//     - set initial margin (could be 0)
//     - add ~70px to this margin when the banner is active

type SlideDownBannerProps = {
  className?: string
  message: string
}

export const SlideDownBanner = ({ message, className }: SlideDownBannerProps) => {
  const displaySlideDownBanner = useCoreSelector(
    (state) => state.notifications.displaySlideDownBanner,
  )
  return (
    <SlideVertical in={displaySlideDownBanner} slideLength="15px" transitionDuration={110}>
      <div className={classNames("slide-down-banner", { className })}>
        <RaisedHands />
        <p className="message">{message}</p>
      </div>
    </SlideVertical>
  )
}
