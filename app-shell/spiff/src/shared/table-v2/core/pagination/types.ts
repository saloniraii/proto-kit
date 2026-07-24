export interface PaginationOptions {
  /**
   * Enables/Disables the infinite scroll pagination behavior.
   */
  enableInfiniteScrollPagination: boolean
  /**
   * Indicates whether there are more items to be loaded on scroll.
   */
  hasMore?: boolean
  /**
   * If provided, this function will be called when the user has scrolled and reached the bottom of the table.
   */
  loadMore?: () => void
}
