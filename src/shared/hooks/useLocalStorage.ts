import { useCallback, useEffect, useState } from "react"

const getValue = <T>(key: string, initialValue: T) => {
  try {
    // Get from local storage by key
    const item = window.localStorage.getItem(key)
    // Parse stored json or if none return initialValue
    return item ? JSON.parse(item) : initialValue
  } catch (error) {
    // If error also return initialValue
    console.error(error)
    return initialValue
  }
}

// https://usehooks.com/useLocalStorage
export const useLocalStorage = <T>(key: string, initialValue: T): [T, (value: T) => void] => {
  const [storedValue, setStoredValue] = useState(() => getValue(key, initialValue))

  // Return a wrapped version of useState's setter function that ...
  // ... persists the new value to localStorage.
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      setStoredValue((storedValue: T) => {
        const valueToStore = value instanceof Function ? value(storedValue) : value
        try {
          window.localStorage.setItem(key, JSON.stringify(valueToStore))
          window.dispatchEvent(new StorageEvent("storage", { key }))
        } catch (error) {
          // A more advanced implementation would handle the error case
          console.error(error)
        }

        return valueToStore
      })
    },
    [key],
  )

  useEffect(() => {
    setStoredValue(getValue(key, initialValue))
  }, [initialValue, key])

  // watch for external local storage changes to the same key
  useEffect(() => {
    const handleLocalStorageChange = (event: StorageEvent) => {
      if (event.key !== key) return
      setStoredValue(getValue(key, initialValue))
    }
    window.addEventListener("storage", handleLocalStorageChange)
    return () => window.removeEventListener("storage", handleLocalStorageChange)
  }, [initialValue, key])

  return [storedValue, setValue]
}
