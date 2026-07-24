import React from "react"
import classnames from "classnames"

export const AnimatedCheckmark = ({ animate = true, selected = false }) => (
  <span
    className={classnames("animated-checkmark", { selected, animate })}
    data-cy="animated-checkmark"
  >
    <svg
      className={classnames("checkmark", { selected, animate })}
      viewBox="0 0 52 52"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        className={classnames("checkmark__circle", { selected, animate })}
        cx="26"
        cy="26"
        r="25"
      />
      {selected && (
        <path
          className={classnames("checkmark__check", { selected, animate })}
          d="M14.1 27.2l7.1 7.2 16.7-16.8"
          fill="none"
        />
      )}
    </svg>
  </span>
)
