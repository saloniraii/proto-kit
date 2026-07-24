import moment from "moment"
import momentTz from "moment-timezone"

export const withinRange = (
  date: moment.MomentInput,
  min: moment.MomentInput,
  max: moment.MomentInput,
) => {
  const greaterThanMin = min ? moment(date).isSameOrAfter(moment(min), "day") : true
  const lessThanMax = max ? moment(date).isSameOrBefore(moment(max), "day") : true

  return greaterThanMin && lessThanMax
}

export const getSecondsFromNow = (strDate: string) => {
  const startDate = new Date(strDate)
  const now = new Date()

  return (now.getTime() - startDate.getTime()) / 1000
}

export const integrationsDate = (date: Date | string) => {
  if (!date || Number.isNaN(date.valueOf())) {
    return undefined
  }
  const tZone = momentTz.tz.guess() || ""
  return `${momentTz.tz(date, tZone).format("DD MMM YYYY - hh:mm A z")}`
}
