export const initializeObject = ({ keys, value }: { keys: string[]; value: any }) => {
  return keys.reduce((obj: Record<string, any>, key) => {
    obj[key] = value
    return obj
  }, {})
}

// Renames an object key

export const renameKey = <T extends Record<string, any>>(
  obj: T,
  oldKey: string,
  newKey: string,
): T => {
  if (oldKey === newKey) return obj

  const result = { ...obj, [newKey]: obj[oldKey] }
  delete result[oldKey]

  return result
}

// Renames a list of object keys

export const renameKeys = <T extends Record<string, any>>(
  obj: T,
  oldKeys: string[],
  newKeys: string[],
): T => {
  return oldKeys.reduce((result, oldKey, index) => {
    return renameKey(result, oldKey, newKeys[index])
  }, obj)
}

// Returns a subset of objects keys, and renames them if provided as a hash
// i.e. transform(user, [{ name: "fullName" }, "email"])

export const transform = (
  obj: Record<string, any>,
  keyMapping: Array<string | Record<string, any>>,
) => {
  const result: Record<string, any> = {}

  keyMapping.forEach((keyMap) => {
    let existingKey
    let newKey
    if (typeof keyMap === "object") {
      existingKey = Object.keys(keyMap)[0]
      newKey = keyMap[existingKey]
    } else {
      existingKey = keyMap
      newKey = keyMap
    }

    result[newKey] = obj[existingKey]
  })

  return result
}
