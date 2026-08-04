/**
 *  Build query string for a URL
 *  Example: {firstName: 'Herbie', lastName: 'Hancock'} yields
 *  "firstName=Herbie&lastName=Hancock"
 */
export const buildSearchString = (params: object) => {
  return Object.entries(params)
    .map((pair) => pair.map(encodeURIComponent).join("="))
    .join("&")
}
