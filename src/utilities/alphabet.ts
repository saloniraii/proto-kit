export const alphabetArray = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

export type AlphabetChar = (typeof alphabetArray)[number]

const COORDINATE_REFERENCE_REGEX = /^([A-Z]{1,2})([\d]+)$/i

/**
 * Convert a 1-based index to the corresponding letter(s) (A, B, C, ..., ZZ, etc)
 * @param num 1-based index
 * @example
 * toLetters(1) => "A"
 * toLetters(26) => "Z"
 * toLetters(27) => "AA"
 */
export const toLetters = (num: number): string => {
  const mod = num % 26
  let pow = (num / 26) | 0
  const out = mod ? String.fromCharCode(64 + mod) : (pow--, "Z")
  return pow ? toLetters(pow) + out : out
}

/**
 * Convert A-Z letters to the corresponding 1-based index
 * @param letters A, B, C, ..., ZZ, etc
 * @example
 * fromLetters("A") => 1
 * fromLetters("Z") => 26
 * fromLetters("AA") => 27
 */
export const fromLetters = (letters: string) => {
  return letters
    .toUpperCase()
    .split("")
    .reduce((acc, letter, index) => {
      const indexRight = letters.length - index - 1
      return acc + alphabetArray.length ** indexRight * (alphabetArray.indexOf(letter) + 1)
    }, 0)
}

/**
 * Convert A1 notation to row & column indexes
 * @param address 1-based index
 * @example
 * fromAddress(A1) => [0, 0]
 * fromAddress(B4) => [3, 1]
 */
export const fromAddress = (address: string): [row: number, column: number] | undefined => {
  const match = address.match(COORDINATE_REFERENCE_REGEX)

  if (match) {
    const [, letters, rowIndex] = match
    return [Number(rowIndex) - 1, fromLetters(letters) - 1]
  }
}

/**
 * Convert row & column indexes to A1 notation.
 */
export const toAddress = (row: number, column: number) => `${toLetters(column + 1)}${row + 1}`
