// Emails to Rafael built from the Applicants Sheet:
//   • Monday summary (every Monday morning)
//   • Daily "today" email (only when something needs him): call briefs for
//     calls booked today, and nudges for people waiting 3 days.
//
// These go to Rafael only, never to applicants.
// The functions here are pure: they take the rows and today's date and
// return the emails, so they can be tested without the real Sheet.

import { config } from './config'
import type { Applicant } from './sheet'
import { STATUS } from './sheet'

export interface DigestEmail {
  to: string[]
  subject: string
  text: string
}

const NUDGE_AFTER_DAYS = 3

// ── Dates ────────────────────────────────────────────────────────────────────

/** Today's date in San Antonio time, as "YYYY-MM-DD", plus weekday and hour. */
export function centralNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', hour12: false, weekday: 'short',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return {
    day: `${get('year')}-${get('month')}-${get('day')}`,
    weekday: get('weekday'), // "Mon", "Tue", …
    hour: Number(get('hour')) % 24,
  }
}

/**
 * Reads a date typed in the Sheet and returns "YYYY-MM-DD", or null.
 * Accepts "2026-12-15", "2026-12-15 17:00", "12/15/2026", "12/15/26",
 * "12/15" (this year) and "Dec 15, 2026 5:00 PM".
 */
export function parseDay(text: string, today: string): string | null {
  const s = text.trim()
  if (!s) return null
  const pad = (n: number) => String(n).padStart(2, '0')
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`
  m = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/)
  if (m) {
    let y = m[3] ? +m[3] : +today.slice(0, 4)
    if (y < 100) y += 2000
    return `${y}-${pad(+m[1])}-${pad(+m[2])}`
  }
  if (!/\d/.test(s) || !/[a-z]{3}/i.test(s)) return null // must look like "Dec 15"
  const d = new Date(/\d{4}/.test(s) ? s : `${s} ${today.slice(0, 4)}`)
  if (!isNaN(d.getTime())) return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return null
}

/** Whole days from day a to day b (both "YYYY-MM-DD"). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)
}

function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const sheetLink = () =>
  config.sheetId ? `https://docs.google.com/spreadsheets/d/${config.sheetId}/edit` : ''

const line = (a: Applicant, extra = '') => `  • ${a.name}${a.email ? ` (${a.email})` : ''}${extra}`

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function brief(a: Applicant, today: string): string {
  const applied = parseDay(a.appliedOn, today)
  return [
    `${a.name}`,
    `Call: ${a.callBookedFor}`,
    `Email: ${a.email}   Phone: ${a.phone}`,
    applied ? `Applied: ${applied} (${plural(daysBetween(applied, today), 'day')} ago), via ${a.source || 'direct'}` : '',
    '',
    `Experience: ${a.experience}`,
    `What they do / are building: ${a.profession}`,
    '',
    `Why they want to train:`,
    `  ${a.whyTrain}`,
    '',
    `What they bring:`,
    `  ${a.whatTheyBring}`,
    '',
    `Goals: ${a.goals}`,
    `When someone they respected corrected them:`,
    `  ${a.readyToBeLed}`,
    '',
    `Can commit: ${a.canCommit} · Will travel: ${a.willTravel} · Understands community: ${a.understandsCommunity}`,
    a.notes ? `\nYour notes: ${a.notes}` : '',
  ]
    .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
    .join('\n')
}

// ── Daily "today" email ──────────────────────────────────────────────────────

/** Returns the daily email, or null when nothing needs Rafael today. */
export function buildDaily(apps: Applicant[], today: string): DigestEmail | null {
  const callsToday = apps.filter((a) => parseDay(a.callBookedFor, today) === today)

  const waitingOnYou = apps.filter((a) => {
    if (a.status !== STATUS.applied) return false
    const d = parseDay(a.appliedOn, today)
    return d !== null && daysBetween(d, today) === NUDGE_AFTER_DAYS
  })

  const acceptedNoCall = apps.filter((a) => {
    if (a.status !== STATUS.accepted || a.callBookedFor) return false
    const d = parseDay(a.statusUpdated, today)
    return d !== null && daysBetween(d, today) === NUDGE_AFTER_DAYS
  })

  if (!callsToday.length && !waitingOnYou.length && !acceptedNoCall.length) return null

  const parts: string[] = []
  if (callsToday.length) {
    parts.push(`CALLS TODAY (${callsToday.length})`)
    callsToday.forEach((a) => parts.push('', '─'.repeat(40), brief(a, today)))
    parts.push('', '─'.repeat(40))
  }
  if (waitingOnYou.length) {
    parts.push('', `WAITING ON YOUR DECISION FOR ${NUDGE_AFTER_DAYS} DAYS`)
    waitingOnYou.forEach((a) => parts.push(line(a)))
    parts.push('  Their application emails have the Accept / Reject buttons.')
  }
  if (acceptedNoCall.length) {
    parts.push('', `ACCEPTED ${NUDGE_AFTER_DAYS} DAYS AGO: HAVE YOU SET UP THEIR CALL?`)
    acceptedNoCall.forEach((a) => parts.push(line(a, a.phone ? `, ${a.phone}` : '')))
  }
  if (sheetLink()) parts.push('', `Applicants sheet: ${sheetLink()}`)

  const subjectBits = [
    callsToday.length ? plural(callsToday.length, 'call') + ' today' : '',
    waitingOnYou.length || acceptedNoCall.length ? 'follow-ups' : '',
  ].filter(Boolean)

  return {
    to: config.notifyEmails,
    subject: `Kung Fu Legacy today: ${subjectBits.join(', ')}`,
    text: parts.join('\n').trim(),
  }
}

// ── Monday summary ───────────────────────────────────────────────────────────

export function buildWeekly(apps: Applicant[], today: string): DigestEmail {
  const weekAgo = addDays(today, -7)
  const nextWeek = addDays(today, 7)
  const dayOf = (s: string) => parseDay(s, today)

  const newThisWeek = apps.filter((a) => {
    const d = dayOf(a.appliedOn)
    return d !== null && d > weekAgo && d <= today
  })
  const waiting = apps.filter((a) => a.status === STATUS.applied)
  const acceptedThisWeek = apps.filter((a) => {
    const d = dayOf(a.statusUpdated)
    return a.status === STATUS.accepted && d !== null && d > weekAgo && d <= today
  })
  const upcoming = apps
    .filter((a) => {
      const d = dayOf(a.callBookedFor)
      return d !== null && d >= today && d <= nextWeek
    })
    .sort((a, b) => (dayOf(a.callBookedFor)! < dayOf(b.callBookedFor)! ? -1 : 1))

  const count = (s: string) => apps.filter((a) => a.status === s).length
  const since = (s: string) => {
    const d = dayOf(s)
    return d ? `, ${plural(daysBetween(d, today), 'day')}` : ''
  }

  const parts = [
    `Week of ${today}`,
    '',
    `NEW APPLICATIONS THIS WEEK: ${newThisWeek.length}`,
    ...newThisWeek.map((a) => line(a, a.source && a.source !== 'direct / — / —' ? `, via ${a.source}` : '')),
    '',
    `WAITING ON YOUR DECISION: ${waiting.length}`,
    ...waiting.map((a) => line(a, since(a.appliedOn))),
    '',
    `ACCEPTED THIS WEEK: ${acceptedThisWeek.length}`,
    ...acceptedThisWeek.map((a) => line(a, a.phone ? `, ${a.phone}` : '')),
    '',
    ...(upcoming.length ? [`CALLS IN THE NEXT 7 DAYS: ${upcoming.length}`,
      ...upcoming.map((a) => line(a, `: ${a.callBookedFor}`)), ''] : []),
    `ALL TIME: ${apps.length} applied · ${count(STATUS.accepted)} accepted · ${count(STATUS.rejected)} not accepted · ${count(STATUS.applied)} undecided`,
  ]
  if (sheetLink()) parts.push('', `Applicants sheet: ${sheetLink()}`)

  return {
    to: config.notifyEmails,
    subject: `Kung Fu Legacy weekly: ${plural(newThisWeek.length, 'new application')}, ${waiting.length} waiting on you`,
    text: parts.join('\n'),
  }
}

// ── Call brief, sent to Rafael the moment he clicks Accept ───────────────────

export function callBriefEmail(a: Applicant, today: string): DigestEmail {
  const parts = [
    `You accepted ${a.name}. Here is their application on one page for your call.`,
    '',
    brief(a, today).replace(/^Call: .*\n/m, '').trim(),
    '',
    '─'.repeat(40),
    'Your line for the call (D-029):',
    '"I don\'t promise forever, and I won\'t ask it of you. I promise that while we\'re here, we won\'t waste each other\'s time."',
  ]
  if (sheetLink()) parts.push('', `Applicants sheet: ${sheetLink()}`)
  return { to: config.notifyEmails, subject: `Call brief: ${a.name}`, text: parts.join('\n') }
}
