export function encodeToBase64(value: any, parse?: boolean): string | null {
  if (!value) return null
  return window.btoa(parse ? JSON.stringify(value) : value)
}

export function decodeFromBase64<T extends any>(value: Maybe<string>, parse?: boolean): T | null {
  if (!value) return null
  try {
    const decoded = window.atob(value)
    return parse ? JSON.parse(decoded) : decoded
  } catch {
    return null
  }
}
