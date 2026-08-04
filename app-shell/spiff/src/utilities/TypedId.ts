const SEPARATOR = "-"

export class TypedId {
  static encode(typeName: string, id: number): string {
    return btoa(`${typeName}${SEPARATOR}${id}`)
  }

  static decode(typedId: string): [typeName: string, id: number] | [null, null] {
    try {
      const [typeName, idStr] = atob(typedId).split(SEPARATOR)
      return [typeName, Number(idStr)]
    } catch {
      return [null, null]
    }
  }

  /** Get the integer ID from a typed ID if the encoded type name matches. */
  static decodeIdOfType(typedId: string, typeName: string): number | null {
    const decoded = TypedId.decode(typedId)
    if (decoded[0] !== typeName) return null
    if (Number.isNaN(decoded[1])) return null
    return decoded[1]
  }

  static isTypedId(typedId: string): boolean {
    const decoded = TypedId.decode(typedId)
    return decoded[0] !== null && decoded[1] !== null && !Number.isNaN(decoded[1])
  }
}
