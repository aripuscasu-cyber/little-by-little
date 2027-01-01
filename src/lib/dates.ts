/** The year on screen. Each person picks their own; `setYear` keeps everything below in step with it. */
export let YEAR = 2027
export let DAYS = 365
export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
export let MONTH_LENGTH: number[] = []
export let MONTH_START: number[] = []
/** Weekday of January 1, Monday = 0. */
let first = 4
export function setYear(year: number) {
  YEAR = year
  MONTH_LENGTH = Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(year, m + 1, 0)).getUTCDate())
  MONTH_START = MONTH_LENGTH.map((_, i) => MONTH_LENGTH.slice(0, i).reduce((a, b) => a + b, 1))
  DAYS = MONTH_LENGTH.reduce((a, b) => a + b, 0)
  first = (new Date(Date.UTC(year, 0, 1)).getUTCDay() + 6) % 7
}
setYear(2027)
export const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']

/** Monday = 0. */
export const weekday = (day: number) => (((day - 1 + first) % 7) + 7) % 7
export const clampDay = (day: number) => Math.min(DAYS, Math.max(1, Math.round(day)))
export function monthOf(day: number) {
  let m = 11
  while (m > 0 && MONTH_START[m] > day) m--
  return m
}
export const dateOf = (day: number) => day - MONTH_START[monthOf(day)] + 1
export const dayOf = (month: number, date: number) => MONTH_START[month] + date - 1
export const shortDate = (day: number) => `${dateOf(day)}. ${MONTHS[monthOf(day)].slice(0, 3)}`
export const monthDate = (day: number) => `${dateOf(day)}. ${MONTHS[monthOf(day)]}`
export const longDate = (day: number) => `${WEEKDAYS[weekday(day)]}, ${monthDate(day)}`

/** The real calendar day if it lies in the year on screen, otherwise the nearest end of that year. */
export function realDay(now = new Date()) {
  if (now.getFullYear() !== YEAR) return now.getFullYear() < YEAR ? 1 : DAYS
  return dayOf(now.getMonth(), now.getDate())
}
/** Nationwide German holidays. */
export function holidays() {
  const a = YEAR % 19, b = Math.floor(YEAR / 100), c = YEAR % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7, f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114
  const easter = dayOf(Math.floor(f / 31) - 1, (f % 31) + 1)
  return [1, easter - 2, easter + 1, dayOf(4, 1), easter + 39, easter + 50, dayOf(9, 3), dayOf(11, 25), dayOf(11, 26)]
}
export const clock = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

/** Morning from six to twelve, evening from six on, and the night belongs to the evening. */
export const greeting = (hour: number, hello: string[]) => hello[hour >= 6 && hour < 12 ? 0 : hour >= 12 && hour < 18 ? 1 : 2] ?? ''
/** For date inputs: "2027-07-01" and back; out of the year gives null. */
export const isoOf = (day: number) => new Date(Date.UTC(YEAR, 0, day)).toISOString().slice(0, 10)
export const dayFromIso = (iso: string) => { const d = Math.round((Date.parse(iso) - Date.UTC(YEAR, 0, 1)) / 864e5) + 1; return d >= 1 && d <= DAYS ? d : null }
/** "13:30" -> 810 */
export const minutesOf = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 60 + (m || 0) }
/** Anna -> Annas, Max -> Max’ */
export const genitive = (name: string) => (/[sxzß]$/i.test(name) ? `${name}’` : `${name}s`)
