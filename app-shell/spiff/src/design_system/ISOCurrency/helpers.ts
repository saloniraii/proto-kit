export const validateCurrencyCode = (currencyCode: string) =>
  currencyCode.match(/[a-z|A-Z]{3}/) && currencyCode.length === 3
