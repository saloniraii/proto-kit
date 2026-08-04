import React from "react"

type DefaultCollapsedContentProps = {
  label: String
  onClick: () => void
}

export const DefaultCollapsedContent = ({ label, onClick }: DefaultCollapsedContentProps) => {
  return (
    <button className="collapsed-content" data-cy="collapsed-content" onClick={onClick}>
      <div className="collapsed-content-label" data-cy="collapsed-content-label">
        {label}
      </div>
    </button>
  )
}
