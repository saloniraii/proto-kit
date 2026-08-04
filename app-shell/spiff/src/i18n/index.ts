// Stub i18n for proto-kit app-shell. Real i18next wired per-project.
export const useTranslation = () => ({
  t: (key: string, opts?: Record<string, unknown>) => {
    if (opts && typeof opts === "object") {
      let s = key
      for (const [k, v] of Object.entries(opts)) {
        s = s.replace(new RegExp(`{{\\s*${k}\\s*}}`, "g"), String(v))
      }
      return s
    }
    return key
  },
  i18n: { language: "en", changeLanguage: async (_lng: string) => {} },
})
