export const formatDateByCadence = ({
  cadence,
  currentLocale,
  value,
}: {
  cadence?: string
  currentLocale: string
  value: Date | null
}): string | number => {
  if (!value) {
    return ""
  }

  const date = new Date(value)

  if (cadence === "DAILY") {
    return date.toISOString().split("T")[0]
  }

  if (cadence === "QUARTERLY") {
    const quarter = Math.floor(date.getMonth() / 3 + 1)
    const year = date.getFullYear()

    return `Q${quarter} ${year}`
  }

  if (cadence === "MONTHLY") {
    const month = new Intl.DateTimeFormat(currentLocale, { month: "long" })
      .format(date)
      .substring(0, 3)
    const year = date.getFullYear()

    return `${month} ${year}`
  }

  if (cadence === "ANNUAL") {
    return date.getFullYear()
  }

  return ""
}
