import { partition } from "lodash"

// RGB colors
const GRADIENT_COLORS = {
  positive: [
    [8, 231, 210],
    [143, 99, 232],
  ],
  negative: [
    [242, 33, 113],
    [143, 99, 232],
  ],
}

// Convert array of values to colors based off a gradient scale
export const mapValuesToColors = (values: Array<{ value: number }>): string[] =>
  partition(values, ({ value }) => value < 0)
    .map((values) =>
      values.map(({ value }, i) => {
        // split the gradient into segments, pick a color from each segment
        const segment = 1 / values.length
        const negative = value < 0
        return pickColor(
          negative ? GRADIENT_COLORS.negative : GRADIENT_COLORS.positive,
          negative ? 1 - segment * i : segment * (i + 1),
        )
      }),
    )
    .flat()

// Given a gradient, pick the color at a specific position (1 to 0)
export const pickColor = (gradient: number[][], position: number): string => {
  // Consider a gradient bar from color 1 (left) to color 2 (right)
  const [color1, color2] = gradient
  const weight1 = position // position from left
  const weight2 = 1 - weight1 // position from right
  // mix the two colors together at the specific position
  const rgb = [
    Math.round(color1[0] * weight1 + color2[0] * weight2),
    Math.round(color1[1] * weight1 + color2[1] * weight2),
    Math.round(color1[2] * weight1 + color2[2] * weight2),
  ]
  return `rgb(${rgb.join(", ")})`
}
