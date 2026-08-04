export const findHorizontalMiddle = (boundingRect: DOMRect) =>
  Math.round(boundingRect.left + boundingRect.width / 2)

export const getControlPoint = (
  sourceHorizontalMiddle: number,
  targetHorizontalMiddle: number,
  arrowMiddleV: number,
) => {
  const arrowLengthH = targetHorizontalMiddle - sourceHorizontalMiddle
  const doesArrowMoveRight = arrowLengthH > 0
  const offset = arrowLengthH * 0.08
  const offsetH = doesArrowMoveRight ? offset : -offset

  return `${sourceHorizontalMiddle + offsetH},${arrowMiddleV - offset}`
}
