// What the 7 a.m. run does for apprentices (spec Blocks 1–3):
//   • lines for Rafael's daily email: first classes, missing practice notes,
//     milestones, lab reminders, long pauses
//   • emails to apprentices: first-class reminder, lab reminders
//   • a section for the Monday summary
// Pure functions: they take the rows and today's date and return text and
// emails, so they can be tested without the Sheet.

import type { Apprentice, Lab, PracticeNote } from './apprentices'
import { APPRENTICE_STATUS } from './apprentices'
import {
  addDays, addMonths, anniversaryToday, clock, daysBetween, hadClassOn, longDay, milestoneLines, monthEnd,
  monthName, monthsIn, upcomingLabs,
} from './apprenticeCalendar'
import { Email, firstClassReminder, labReminder } from './apprenticeEmails'
import { config } from './config'

const PAUSE_HOLD_DAYS = 42 // the seat is held up to six weeks (D-025)

export interface ApprenticeDaily {
  rafaelLines: string[]
  emails: Email[]
}

export function buildApprenticeDaily(
  apprentices: Apprentice[],
  notes: PracticeNote[],
  labs: Lab[],
  today: string,
  pageUrl: (id: string) => string | null,
): ApprenticeDaily {
  const lines: string[] = []
  const emails: Email[] = []
  const active = apprentices.filter((a) => a.status === APPRENTICE_STATUS.active)
  const tomorrow = addDays(today, 1)
  const yesterday = addDays(today, -1)

  for (const a of active) {
    if (a.firstClass === tomorrow) {
      lines.push(`First class tomorrow: ${a.name}, ${clock(a.classTime)} His reminder has been sent. Have you texted him the address?`)
      const url = pageUrl(a.id)
      if (url) emails.push(firstClassReminder(a, url))
    }
    if (a.firstClass === addDays(today, 7)) lines.push(`${a.name} starts next week. His welcome page is ready.`)

    if (hadClassOn(a, yesterday)) {
      const noted = notes.some((n) => n.apprenticeId === a.id && n.sent.slice(0, 10) >= yesterday)
      if (!noted) lines.push(`No practice note yet for ${a.name} after yesterday's class.`)
    }

    const n = anniversaryToday(a, today)
    if (n) lines.push(...milestoneLines(a.name, n))
  }

  for (const a of apprentices.filter((x) => x.status === APPRENTICE_STATUS.paused)) {
    if (a.pausedSince && daysBetween(a.pausedSince, today) === PAUSE_HOLD_DAYS) {
      lines.push(`${a.name} has been paused for six weeks, the most his seat is held each year.`)
    }
  }

  // Lab reminders: 7 days and 1 day before.
  for (const lab of upcomingLabs(labs, today)) {
    const before = daysBetween(today, lab.date)
    if (before !== 1 && before !== 7) continue
    for (const a of active) emails.push(labReminder(a, lab.date, lab.time, before))
    if (before === 1) lines.push(`The lab is tomorrow, ${clock(lab.time)} ${active.length} active apprentices reminded.`)
  }

  // Two weeks before month's end with nothing set for next month.
  if (active.length && today === addDays(monthEnd(today), -14)) {
    const next = addMonths(today.slice(0, 8) + '01', 1).slice(0, 7)
    if (!labs.some((l) => l.date.startsWith(next))) lines.push(`No lab date set for ${monthName(next + '-01')} yet.`)
  }

  return { rafaelLines: lines, emails }
}

export function buildApprenticeWeekly(
  apprentices: Apprentice[],
  notes: PracticeNote[],
  labs: Lab[],
  today: string,
): string[] {
  const current = apprentices.filter((a) => a.status !== APPRENTICE_STATUS.ended)
  if (!current.length) return []
  const weekAgo = addDays(today, -7)
  const lab = upcomingLabs(labs, today)[0]

  const coming: string[] = []
  for (let i = 0; i < 7; i++) {
    const day = addDays(today, i)
    for (const a of current.filter((x) => x.status === APPRENTICE_STATUS.active)) {
      if (a.firstClass === day) coming.push(`  • ${longDay(day)}: ${a.name}'s first class`)
      const n = anniversaryToday(a, day)
      if (n) coming.push(`  • ${longDay(day)}: ${a.name}, month ${n}`)
    }
  }

  const sentThisWeek = notes.filter((n) => n.sent.slice(0, 10) > weekAgo).length
  const active = current.filter((a) => a.status === APPRENTICE_STATUS.active).length

  return [
    `APPRENTICES: ${active} active${current.length > active ? `, ${current.length - active} paused` : ''}`,
    ...current.map((a) => {
      const m = monthsIn(a, today)
      const state = a.status === APPRENTICE_STATUS.paused ? 'paused' : today < a.firstClass ? `starts ${longDay(a.firstClass)}` : `${m} ${m === 1 ? 'month' : 'months'} in`
      return `  • ${a.name}: ${state} (${a.classDay}s, ${clock(a.classTime)})`
    }),
    '',
    `NEXT LAB: ${lab ? `${longDay(lab.date)}, ${clock(lab.time)}` : 'not set'}`,
    `PRACTICE NOTES SENT LAST WEEK: ${sentThisWeek}`,
    ...(coming.length ? ['', 'COMING THIS WEEK', ...coming] : []),
    '',
    `Your page: ${config.siteUrl}/sifu`,
  ]
}
