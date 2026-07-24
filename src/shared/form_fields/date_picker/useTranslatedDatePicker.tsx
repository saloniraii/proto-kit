import { es, pt, de, fr } from "date-fns/locale"
import { registerLocale } from "react-datepicker"
import { useTranslation } from "src/i18n"

// This will need to be updated whenever we add support for more languages
// The locale name should match what the i18n language returns when that language is selected
const supportedLocales = [
  { name: "es", locale: es },
  { name: "pt", locale: pt },
  { name: "de", locale: de },
  { name: "fr", locale: fr },
]
supportedLocales.forEach((locale) => registerLocale(locale.name, locale.locale))

export const useTranslatedDatePicker = () => {
  const { i18n } = useTranslation()
  return { currentLocale: i18n.language }
}
