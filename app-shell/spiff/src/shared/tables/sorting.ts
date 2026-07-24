export const alphaNumericObjectSort =
  (objectField: string) =>
  (a: Record<string, any>, b: Record<string, any>, order: string, sortField: string) => {
    return alphaNumericSort(a[sortField], b[sortField], order, objectField)
  }

export const alphaNumericSort = (
  a: Record<string, any>,
  b: Record<string, any>,
  order: string,
  sortField: string,
) => {
  const aValue = a[sortField]?.toString().toLowerCase()
  const bValue = b[sortField]?.toString().toLowerCase()

  // If both values are null, keep orginal order
  if (!aValue && !bValue) return 0

  if (order === "desc") {
    // By returning -1 for null a values we move a below b
    // By returning 1 for null b value, we move a above b
    if (!aValue) return -1

    if (!bValue) return 1

    return bValue?.localeCompare(aValue, "en", { numeric: true })
  }

  // By returning 1 for null a values we move a below b
  // By returning -1 for null b value, we move a above b
  if (!aValue) return 1

  if (!bValue) return -1

  return aValue?.localeCompare(bValue, "en", { numeric: true })
}

export const sortSummedCommission = (
  a: Record<string, any>,
  b: Record<string, any>,
  order: string,
) => {
  return alphaNumericSort(a, b, order, "summedCommissionAmount")
}
