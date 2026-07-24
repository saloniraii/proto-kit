// This assumes that the obligation has been normalized
// see shared/obligations/normalizeRelations for details

import { Deal, Obligation } from "types"

// TODO:
//   - move to shared/obligations/
//   - convert this to a component that requests its own data

export function headerList(obligationProps: Obligation) {
  const { lineItem } = obligationProps

  let deal: Maybe<Deal>

  if (obligationProps.deal) {
    deal = obligationProps.deal
  } else if (lineItem && lineItem.deal) {
    deal = lineItem.deal
  }

  const product = lineItem ? lineItem.product : ""
  const dealName = deal?.name ?? ""

  const title = product ? product.name : dealName
  const accountName = deal?.account?.name ?? ""
  const periodName = obligationProps.statement.statementPeriod.name

  const unfilteredList = [title, accountName, periodName]
  const filteredList = unfilteredList.filter(Boolean) // filter out any empty items

  return filteredList
}
