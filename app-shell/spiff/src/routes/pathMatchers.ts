export const matchesUserStatementPeriodPath = (path: string) => {
  const regex = /^\/statement_periods\/[^/]+\/users\/[^/]+\/statements$/
  return regex.test(path)
}
