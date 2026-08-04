const MOBILE_REGEX = /(Mobile|Tablet|Mobi)/i // supports Opera mobile browsers

const IOS_REGEX = /(iOS|iPhone)/i

const ANDROID_REGEX = /Android/i

export const isMobile = (userAgent: string) => {
  return MOBILE_REGEX.test(userAgent)
}

export const isIOS = (userAgent: string) => {
  return IOS_REGEX.test(userAgent)
}

export const isAndroid = (userAgent: string) => {
  return ANDROID_REGEX.test(userAgent)
}
