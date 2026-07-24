export function isNumeric(number: any) {
  return !Number.isNaN(number - parseFloat(number))
}

// TODO: this appears to be functioning like isEmpty. Look into this
export function isPresent(value: any[]) {
  return value && value.length > 0
}

export const oneLowercase = (value: string) => /^(?=.*[a-z]).{1,}$/.test(value)

export const oneUppercase = (value: string) => /^(?=.*[A-Z]).{1,}$/.test(value)

export const oneNumber = (value: string) => /^(?=.*\d).{1,}$/.test(value)

export const oneSpecialCharacter = (value: string) => /^(?=.*[#$^+=!*()@%&]).{1,}$/.test(value)

export const strongPassword = (value: string) =>
  oneLowercase(value) &&
  oneUppercase(value) &&
  oneNumber(value) &&
  oneSpecialCharacter(value) &&
  value &&
  value.length >= 8
