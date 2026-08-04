import React, { ReactNode } from "react"

interface ProgressBannerProps {
  action?: ReactNode
  show: boolean
  text: string
}

export const ProgressBanner = ({ action, text = "Hang on...", show }: ProgressBannerProps) => {
  const showClass = show ? "show" : ""

  return (
    <div className={`progress-banner ${showClass}`}>
      <div className={`progress-banner-indicator ${showClass}`} />
      <div className="progress-banner-content" data-cy="progress-banner-content">
        <div className="progress-banner-text">{text}</div>
        {action && <div className="progress-banner-action">{action}</div>}
      </div>
    </div>
  )
}
