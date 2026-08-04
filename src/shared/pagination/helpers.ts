/* If an item was removed from the last page, now there are less pages */
export const getIsPageIndexTooLarge = (index: number, totalItemCount: number) => {
  const number = index + 1

  return number > totalItemCount
}
