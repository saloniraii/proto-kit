export const stringToNumber = (value: string | number) => {
  return Math.trunc(typeof value === "string" ? Number(value.replace(/[^0-9.]/g, "")) : value)
}
