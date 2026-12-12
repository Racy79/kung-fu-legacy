// Date arithmetic for apprentices: the earliest allowed first class, months
// in, milestones and lab dates. Pure functions (no Sheet, no email), so they
// can be tested on their own. All days are "YYYY-MM-DD" in San Antonio time.

import type { Apprentice, Lab } from './apprentices'
import { APPRENTICE_STATUS } from './apprentices'

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const MS_DAY = 86_400_000
const toMs = (day: string) => Date.parse(`${day}T00:00:00Z`)
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(toMs(s))
export const addDays = (day: string, n: number) => fromMs(toMs(day) + n * MS_DAY)
export const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / MS_DAY)
export const weekdayOf = (day: string) => WEEKDAYS[new Date(toMs(day)).getUTCDay()]

/** Same day of the month, n months later (clamped: Jan 31 + 1 month = Feb 28). */
export function addMonths(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1 + n, 1))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  return fromMs(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last)))
}

/**
 * The first class must come after the student's three-business-day right to
 * cancel (Texas Occupations Code §702.307; D-025). Business days here are
 * Monday to Friday; federal holidays are not counted out, so around a holiday
 * Rafael should allow one more day.
 */
export function earliestFirstClass(signedDay: string): string {
  let day = signedDay
  let business = 0
  while (business < 3) {
    day = addDays(day, 1)
    const w = new Date(toMs(day)).getUTCDay()
    if (w !== 0 && w !== 6) business++
  }
  return addDays(day, 1)
}

/** The first class date shifted by the days spent paused, so pauses don't count. */
function effectiveStart(a: Apprentice): string {
  return addDays(a.firstClass, a.daysPaused)
}

/** Whole months of training so far (0 before the first class). */
export function monthsIn(a: Apprentice, today: string): number {
  if (!isDay(a.firstClass) || today < a.firstClass) return 0
  const start = effectiveStart(a)
  let n = 0
  while (addMonths(start, n + 1) <= today) n++
  return n
}

/** If today is exactly a monthly anniversary of training, which month (1, 2, …). */
export function anniversaryToday(a: Apprentice, today: string): number | null {
  if (!isDay(a.firstClass) || a.status !== APPRENTICE_STATUS.active) return null
  const n = monthsIn(a, today)
  return n > 0 && addMonths(effectiveStart(a), n) === today ? n : null
}

/** Rafael's quiet nudges for month n (never shown to the apprentice). */
export function milestoneLines(name: string, n: number): string[] {
  const lines: string[] = []
  if (n === 1) lines.push(`${name}: one month. Ask him what has landed so far.`)
  if (n === 3) lines.push(`${name} is entering month three, the plateau. A word from you matters more than technique this month.`)
  if (n === 6) lines.push(`${name}: six months. Watch for the first time he helps someone newer.`)
  if (n === 12) lines.push(`${name}: one year. The review this month can talk about direction, not just progress.`)
  else if (n % 12 === 0) lines.push(`${name}: ${n / 12} years.`)
  if (n % 3 === 0) lines.push(`${name}: time for a development review.`)
  // Council session 7: the relationship, not only the technique.
  if (n === 3 || n === 6 || n % 12 === 0) lines.push(`${name}: what have you learned about him beyond his kung fu, and what deserves your attention?`)
  return lines
}

/** Did this apprentice have his weekly class on `day`? */
export function hadClassOn(a: Apprentice, day: string): boolean {
  return a.status === APPRENTICE_STATUS.active && isDay(a.firstClass) && day >= a.firstClass && weekdayOf(day) === a.classDay
}

export function upcomingLabs(labs: Lab[], today: string): Lab[] {
  return labs.filter((l) => isDay(l.date) && l.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1))
}

/** Last day of the month that `day` is in. */
export function monthEnd(day: string): string {
  return addDays(addMonths(day.slice(0, 8) + '01', 1), -1)
}

// ── Formatting for emails and pages ──────────────────────────────────────────

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "Tuesday, January 6" */
export function longDay(day: string): string {
  if (!isDay(day)) return day
  const [, m, d] = day.split('-').map(Number)
  return `${weekdayOf(day)}, ${MONTHS[m - 1]} ${d}`
}

/** "18:00" → "6:00 p.m." (ends with a period, so a sentence ending in a time needs no other) */
export function clock(time: string): string {
  const m = time.match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return time
  const h = Number(m[1])
  const suffix = h < 12 ? 'a.m.' : 'p.m.'
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${suffix}`
}

export function monthName(day: string): string {
  return MONTHS[Number(day.slice(5, 7)) - 1]
}
