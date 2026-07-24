export const formatTextValue = (value: any) => {
  if (value === null || value === undefined || typeof value === "object") return ""
  return value
}
