declare module "countries-and-timezones" {
  export interface Country {
    id: string
    name: string
    timezones: string[]
  }
  export interface Timezone {
    name: string
  }
  const lib: {
    getAllCountries(): { [id: string]: Country }
    getCountryForTimezone(timezone: string): Country | null
    getTimezonesForCountry(countryId: string): Timezone[]
  }
  export default lib
}
