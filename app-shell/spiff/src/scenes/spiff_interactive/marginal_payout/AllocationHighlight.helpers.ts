import { TableData } from "./AllocationHighlight"

export const getDistanceFromBottomOfTable = (value: number, table: TableData) => {
  const rowHeight = 60 // css height

  // Tier containing value

  const targetTier = table.find(
    (tier) =>
      // Return highest tier if value is greater than it's upperBound, otherwise
      // look for tier containing value

      (tier.index === table.length - 1 && value >= tier.upperBound) ||
      ((value >= tier.lowerBound || tier.lowerBound == null) &&
        (value <= tier.upperBound || tier.upperBound == null)),
  )

  const lowerBound = targetTier?.lowerBound || 0
  const upperBound = targetTier?.upperBound || 100000 // need some upperBound if null
  const targetTierRange = upperBound - lowerBound
  const targetTierAllocation = value - lowerBound
  const targetTierAllocationPercent = targetTierAllocation / targetTierRange

  // Prevent highlight from bleeding above the top of the table

  const tiersBelowValue = Math.min(
    (targetTier?.index ?? 0) + targetTierAllocationPercent,
    table.length,
  )

  return tiersBelowValue * rowHeight
}
