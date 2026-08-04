export const sumTwoNumbers = (a: number, b: number) => a + b

type currencyItem = {
  amount: number
}

export const sumCurrencyItems = (items: currencyItem[]) => {
  // To reduce floating-point math errors, this function converts all the
  // amounts to whole numbers, sums them, then divides the result
  // by 100 to get a decimal.
  return items.map((a) => a.amount * 100).reduce(sumTwoNumbers, 0) / 100
}
