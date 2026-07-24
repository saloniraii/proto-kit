import { Index } from "./selectionHelpers"

export type ClipboardExtraValues = {
  fromSelection: Index[]
  isCutting: boolean
  values: Array<Record<string, any>>
}

export type ClipboardValues = {
  json?: ClipboardExtraValues
  text: string
}

// This constant is used as a key to support extra data in the copy/cut and paste
const CUSTOM_CLIPBOARD_TYPE = "web text/plain"

/**
 * Sets the clipboard value including the extra values if supported
 * @param text string
 * @param extra object containing meta data to allow rich copy/cut and paste across screens and tab
 */
export const setClipboard = async (text: string, extra?: ClipboardExtraValues) => {
  if (!extra) return navigator.clipboard.writeText(text)

  const type = "text/plain"
  const blob = new Blob([text || ""], { type })
  const jsonBlob = new Blob([JSON.stringify(extra)], { type: CUSTOM_CLIPBOARD_TYPE })
  const options = {
    [type]: blob,
    [CUSTOM_CLIPBOARD_TYPE]: jsonBlob,
  }

  const data = [new ClipboardItem(options)]
  await navigator.clipboard.write(data)
}

/**
 * Returns the clipboard values including the extra values if supported
 */
export const getClipboardContents = async () => {
  try {
    const [clipboardItem] = await navigator.clipboard?.read()

    let text = ""
    let json: ClipboardExtraValues | undefined

    try {
      text = await clipboardItem.getType("text/plain").then((blob) => blob.text())
    } catch {
      text = await navigator.clipboard.readText()
    }

    try {
      const jsonGetter = clipboardItem.getType(CUSTOM_CLIPBOARD_TYPE)
      json = await jsonGetter.then((blob) => blob.text()).then(JSON.parse)
    } catch {
      json = undefined
    }

    return {
      text,
      json,
    }
  } catch {
    return {
      text: await navigator.clipboard.readText(),
    }
  }
}
