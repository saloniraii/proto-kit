import { StateStorage } from "zustand/middleware"

/** Custom storage to save to the Origin private file system (OPFS) */
export const getOPFSStorage = (): StateStorage => ({
  getItem: async (storeName: string): Promise<string | null> => {
    try {
      const opfsRoot = await navigator.storage.getDirectory()
      const fileHandle = await opfsRoot.getFileHandle(storeName)
      const file = await fileHandle.getFile()
      const content = await file.text()
      return content
    } catch (e) {
      console.error(`Error getting store: ${e}`)
      return null
    }
  },
  setItem: async (storeName: string, value: string): Promise<void> => {
    try {
      const opfsRoot = await navigator.storage.getDirectory()
      const fileHandle = await opfsRoot.getFileHandle(storeName, { create: true })
      const writable = await fileHandle.createWritable()
      await writable.write(value)
      await writable.close()
    } catch (e) {
      console.error(`Error setting store: ${e}`)
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      const opfsRoot = await navigator.storage.getDirectory()
      await opfsRoot.removeEntry(name)
    } catch (e) {
      console.error(`Error removing store: ${e}`)
    }
  },
})
