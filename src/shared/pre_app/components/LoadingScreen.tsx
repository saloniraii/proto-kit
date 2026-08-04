import React, { useEffect } from "react"
import SpiffIcon from "shared/icons/brands/spiff.svg?react"
import { ErrorBackground } from "./ErrorBackground"
import styles from "./LoadingScreen.module.scss"

const LOGO_APPEARANCE_DELAY = 1_000
const APOLOGY_APPEARANCE_DELAY = 10_000

/**
 * Loading screen component to let users know that *something* is happening.
 *
 * While waiting for the graph to respond with the user's logged in status, it
 * displays a logo for a loading indicator if nothing happens for a few seconds.
 * If the graph takes too long to respond, it displays a message apologizing for
 * the unexpected delay.
 */
export const LoadingScreen = () => {
  const [showLogo, setShowLogo] = React.useState(false)
  const [showApology, setShowApology] = React.useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setShowLogo(true), LOGO_APPEARANCE_DELAY)
    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => setShowApology(true), APOLOGY_APPEARANCE_DELAY)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className={styles.container}>
      {showLogo && (
        <div>
          <SpiffIcon aria-hidden="true" className={styles.logo} size="x-large" />
        </div>
      )}
      {showApology && (
        <div className={styles.apology}>
          <div className={styles.apologyMessage}>
            <ErrorBackground />
            <p>Sorry, this is taking longer than expected.</p>
          </div>
          <p className={styles.apologyPrompt}>
            If the problem persists, please{" "}
            <button onClick={() => window.location.reload()}>refresh the page</button>
          </p>
        </div>
      )}
    </div>
  )
}
