export const formatDateTimeInCompanyTimeZone = (
  date: string | Date | null | undefined,
  timeZone: string,
): string | undefined => {
  if (!date) return undefined
  const dateObj = typeof date === "string" ? new Date(date) : date
  if (Number.isNaN(dateObj.getTime())) return undefined
  return dateObj.toLocaleString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    timeZone,
    timeZoneName: "short",
  })
}
