export type FormatterOptions = Intl.NumberFormatOptions & {
  fractionDigits?: number
}

export const standardCurrency = (
  value: number | null | undefined,
  options?: FormatterOptions,
): string => {
  const amount = value ?? 0
  const fractionDigits = options?.fractionDigits ?? 2
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    ...options,
  }).format(amount)
}
