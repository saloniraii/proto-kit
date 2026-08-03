import { tables } from "../library"

type TableName = keyof typeof tables
export type Table = (typeof tables)[TableName]
export type Tier = Table[number]

// This function adds several keys to the provided table that are used
// to show the different stages of a marginal_payout calculation

export const addCalculationValuesToTable = (
  table: Table,
  amountToAllocate = 0,
  initialValue = 0,
) => {
  return table.map((tier) => {
    const { lowerBound, upperBound } = calculateAllocationBounds(
      tier,
      amountToAllocate + initialValue,
      initialValue,
    )
    const allocation = Math.abs(upperBound - lowerBound)
    return {
      ...tier,
      allocation,
      amountToAllocate,
      lowerAllocationBound: lowerBound,
      payoutValue: allocation * tier.rate,
      upperAllocationBound: upperBound,
    }
  })
}

export const calculateAllocationBounds = (
  tier: Tier,
  amountToAllocate: number,
  initialValue: number,
) => {
  const tierLowerBound = tier.lowerBound || 0 // lowerBound can be nil

  // If the overall start and stop doesn't include tier, return null
  if (amountToAllocate < tier.lowerBound || initialValue > tier.upperBound) {
    return { lowerBound: 0, upperBound: 0 }
  }
  return {
    lowerBound: Math.max(initialValue, tierLowerBound),
    upperBound: Math.min(amountToAllocate, tier.upperBound),
  }
}
