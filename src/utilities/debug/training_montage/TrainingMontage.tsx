import React, {
  ComponentType,
  HTMLAttributes,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { Icon } from "shared/icons/Icon"
import NeutralIcon from "shared/icons/reactions/neutral.svg?react"
import SadIcon from "shared/icons/reactions/sad.svg?react"
import ShockedIcon from "shared/icons/reactions/shocked.svg?react"
import SmiledIcon from "shared/icons/reactions/smiled.svg?react"
import { Toolbar } from "shared/toolbar/Toolbar"
import { useTranslation } from "src/i18n"

type TrainingMontageState = {
  status: "idle" | "unmounted" | "running" | "done"
  /** Renders once */
  step: () => void
  timesRendered: number
  /** Start or stop the montage */
  toggle: () => void
  /** Mount or unmount the component */
  toggleMounted: () => void
}

type TrainingMontageProps = {
  children: ReactNode | ((trainingMontage: TrainingMontageState) => ReactNode)
  /** Number of times to re-render children */
  n?: number
}

type ToggleTrainingMontageButtonProps = HTMLAttributes<HTMLButtonElement> & {
  /** Control the type of element or component rendered */
  as?: ComponentType | string
  /** The return value of the `useTrainingMontage` hook */
  trainingMontage: TrainingMontageState
}

const DEFAULT_TIMES_TO_RERENDER = 100

/**
 * Render your component again, and again, and again, and again! It's gotta work hard if it's going
 * to get into fighting shape. Use TrainingMontage to exercise your component and find its performance
 * limits, then refactor and race past them.
 */
export const TrainingMontage = ({
  children,
  n = DEFAULT_TIMES_TO_RERENDER,
}: TrainingMontageProps) => {
  const trainingMontage = useTrainingMontage(n)
  const { t: tUtilities } = useTranslation("utilities")
  const { t: tCommon } = useTranslation("common")

  return (
    <div>
      <Toolbar>
        <Toolbar.Title
          icon={trainingMontageIcons[trainingMontage.status]}
          title={tUtilities("Training Montage")}
        />
        <Toolbar.Button onClick={trainingMontage.toggleMounted} priority="secondary">
          {trainingMontage.status === "unmounted" ? "Mount" : "Unmount"}
        </Toolbar.Button>
        <Toolbar.Button onClick={trainingMontage.step} priority="secondary">
          {tCommon("Step")}
        </Toolbar.Button>
        <ToggleTrainingMontageButton
          // @ts-ignore Ugly, needs refactor - Probs need a true Polymorphic helper instead of these naive "as" props
          as={Toolbar.Button}
          trainingMontage={trainingMontage}
        />
      </Toolbar>
      <div style={{ marginTop: "1rem" }}>
        {trainingMontage.status === "unmounted"
          ? null
          : typeof children === "function"
          ? children(trainingMontage)
          : children}
      </div>
    </div>
  )
}

const trainingMontageIcons: Record<TrainingMontageState["status"], Icon> = {
  idle: SmiledIcon,
  done: NeutralIcon,
  running: ShockedIcon,
  unmounted: SadIcon,
}

/**
 * The hook that powers a training montage. It forces the parent component to rerender.
 * @param n The number of times to rerender
 */
export const useTrainingMontage = (n: number = DEFAULT_TIMES_TO_RERENDER): TrainingMontageState => {
  const [status, setStatus] = useState<TrainingMontageState["status"]>("idle")
  const nRef = useRef(n)
  const [timesRendered, forceUpdate] = useState(0)

  useEffect(() => {
    if (status === "running" && nRef.current > 0) {
      nRef.current -= 1
      requestAnimationFrame(() => {
        forceUpdate((x) => x + 1)
      })
    } else if (status === "running") {
      // reset it
      nRef.current = n
      setStatus("done")
    }
  }, [n, status, timesRendered])

  const toggle = useCallback(
    () => setStatus((status) => (["done", "idle"].includes(status) ? "running" : "idle")),
    [],
  )

  const step = useCallback(() => {
    forceUpdate((x) => x + 1)
  }, [])

  const toggleMounted = useCallback(
    () => setStatus((status) => (status === "unmounted" ? "idle" : "unmounted")),
    [],
  )

  return { timesRendered, status, step, toggle, toggleMounted }
}

/**
 * The button that starts or stops a training montage.
 */
export const ToggleTrainingMontageButton = ({
  as: Component = "button",
  trainingMontage,
  ...rest
}: ToggleTrainingMontageButtonProps) => {
  return (
    <Component data-state={trainingMontage.status} onClick={trainingMontage.toggle} {...rest}>
      {trainingMontage.status === "running" ? "Stop" : "Start"} {trainingMontage.timesRendered}
    </Component>
  )
}
