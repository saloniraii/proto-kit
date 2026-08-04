/**
 * Custom Sensors that don't trigger when interacting with buttons or inputs.
 * https://github.com/clauderic/dnd-kit/issues/863
 * https://github.com/clauderic/dnd-kit/blob/master/packages/core/src/sensors/keyboard/KeyboardSensor.ts#L277
 * https://github.com/clauderic/dnd-kit/blob/master/packages/core/src/sensors/pointer/PointerSensor.ts#L30
 */
import { PointerEvent } from "react"
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core"

/**
 * Quick, opinionated defaults for use with @dnd-kit. These sensors allow clicks
 * on buttons and inputs without triggering drag events.
 */
export const usePermissiveSensors = () => {
  const pointerSensor = useSensor(PermissivePointerSensor, {
    activationConstraint: { distance: 5 },
  })
  const keyboardSensor = useSensor(PermissiveKeyboardSensor)
  return useSensors(pointerSensor, keyboardSensor)
}

/**
 * Returns `true` if the element is interactable.
 * Feel free to expand the list of elements that are considered interactive!
 */
const isInteractiveElement = (element: EventTarget | null) => {
  if (!(element instanceof Element)) return false
  return element?.closest("button, input, select, textarea") !== null
}

/**
 * @dnd-kit sensor that doesn't trigger drag events when interacting with buttons or inputs.
 */
export class PermissiveKeyboardSensor extends KeyboardSensor {
  static activators: (typeof KeyboardSensor)["activators"] = [
    {
      eventName: "onKeyDown",
      handler: (event: KeyboardEvent, options, context) => {
        if (isInteractiveElement(event.target)) return false
        return KeyboardSensor.activators[0].handler(event, options, context)
      },
    },
  ]
}

/**
 * @dnd-kit sensor that doesn't trigger drag events when interacting with buttons or inputs.
 */
export class PermissivePointerSensor extends PointerSensor {
  static activators: (typeof PointerSensor)["activators"] = [
    {
      eventName: "onPointerDown",
      handler: (event: PointerEvent<Element>, options) => {
        if (isInteractiveElement(event.target)) return false
        return PointerSensor.activators[0].handler(event, options)
      },
    },
  ]
}
