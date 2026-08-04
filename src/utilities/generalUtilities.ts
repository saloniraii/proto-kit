export const isPresent = (value: any) => {
  return value !== null && value !== undefined
}

export const allPresent = (values: any[]) => values.every((value) => isPresent(value))
