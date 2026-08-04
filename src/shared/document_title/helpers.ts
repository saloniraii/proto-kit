import { flatten, isArray } from "lodash"

const SEPARATOR = " | "
const OBJECT_MATCHER = String({})

export function formatDocumentTitle(title: string | number | Array<string | number>): string {
  // Wrap the title in an array if it's not already one since we're going to be
  // mapping and filtering quite a bit
  const arrTitle = isArray(title) ? title : [title]

  // //////////////////////////////////////////////////////////////
  // It's worth documenting the order these transformations run in:
  // First we flatten the array, just in case it's nested. I don't expect this
  // to ever happen, but still!
  const formatted = flatten(arrTitle)
    // Remove nulls, undefineds, etc. If we don't do it here, they will turn into
    // strings like "null" in the following step
    .filter((segment) => Boolean(segment))
    // Ensure each segment is a string and remove leading and trailing whitespace
    .map((segment) => String(segment).trim())
    // Now that the segments have been trimmed, we might have blank strings, which
    // we want to remove
    .filter((segment) => Boolean(segment))
    // Any sneaky `[object Object]`s in here? Be gone!
    .filter((segment) => segment !== OBJECT_MATCHER)
    // finish up with our branding
    .concat("Spiff")
    .join(SEPARATOR)

  // And one last final check. We are absolutely NOT returning anything but a string!
  return String(formatted)
}
