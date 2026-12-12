// Runs inside the website (started from instrumentation.ts). Wakes at the
// top of every hour, San Antonio time:
//   • 7 a.m. every day  → daily "today" email, only if something needs Rafael;
//                         apprentice reminders (first class, lab)
//   • 8 a.m. on Mondays → Monday summary
// It waits for the next full hour after a restart, so a redeploy never
// sends the same email twice. Set DIGESTS_OFF=1 to switch it off.

import { buildDaily, buildWeekly, centralNow, type DigestEmail } from './digest'
import { sendEmail } from './emails'
import { readApplicants } from './sheet'
import { config, sheetEnabled } from './config'
import { apprenticeStoreEnabled, readApprentices, readLabs, readNotes } from './apprentices'
import { buildApprenticeDaily, buildApprenticeWeekly } from './apprenticeDigest'
import { welcomeUrl } from './signed'

export const DAILY_HOUR = 7
export const WEEKLY_HOUR = 8

async function apprenticeData() {
  if (!apprenticeStoreEnabled()) return null
  try {
    const [apprentices, notes, labs] = await Promise.all([readApprentices(), readNotes(), readLabs()])
    return { apprentices, notes, labs }
  } catch (err) {
    console.error('[digests] reading apprentices failed:', err)
    return null
  }
}

function withSection(email: DigestEmail | null, title: string, lines: string[], subject: string): DigestEmail | null {
  if (!lines.length) return email
  const section = `${title}\n${lines.join('\n')}`
  if (email) return { ...email, text: `${email.text}\n\n${section}` }
  return { to: config.notifyEmails, subject, text: section }
}

export async function runDigests(now = new Date()): Promise<string[]> {
  const { day, weekday, hour } = centralNow(now)
  const sent: string[] = []
  const isDaily = hour === DAILY_HOUR
  const isWeekly = weekday === 'Mon' && hour === WEEKLY_HOUR
  if (!isDaily && !isWeekly) return sent

  const apps = sheetEnabled() ? await readApplicants() : []
  const ap = await apprenticeData()

  if (isDaily) {
    let daily = buildDaily(apps, day)
    if (ap) {
      const result = buildApprenticeDaily(ap.apprentices, ap.notes, ap.labs, day, welcomeUrl)
      for (const email of result.emails) {
        try {
          await sendEmail(email)
          sent.push(`${email.subject} → ${email.to.join(',')}`)
        } catch (err) {
          console.error(`[digests] apprentice email to ${email.to.join(',')} failed:`, err)
        }
      }
      daily = withSection(
        daily,
        'APPRENTICES',
        result.rafaelLines.map((l) => `  • ${l}`),
        'Kung Fu Legacy today: apprentices',
      )
    }
    if (daily) {
      await sendEmail(daily)
      sent.push(daily.subject)
    }
  }
  if (isWeekly) {
    let weekly: DigestEmail | null = buildWeekly(apps, day)
    if (ap) weekly = withSection(weekly, '', buildApprenticeWeekly(ap.apprentices, ap.notes, ap.labs, day), weekly.subject)
    if (weekly) {
      await sendEmail(weekly)
      sent.push(weekly.subject)
    }
  }
  return sent
}

let started = false

export function startScheduler() {
  if (started || process.env.DIGESTS_OFF === '1' || !apprenticeStoreEnabled()) return
  started = true
  const scheduleNext = () => {
    const now = Date.now()
    const nextHour = Math.ceil((now + 1000) / 3_600_000) * 3_600_000 + 30_000 // 30 s past the hour
    setTimeout(async () => {
      try {
        const sent = await runDigests()
        if (sent.length) console.log(`[digests] sent: ${sent.join(' | ')}`)
      } catch (err) {
        console.error('[digests] failed:', err)
      }
      scheduleNext()
    }, nextHour - now)
  }
  scheduleNext()
  console.log('[digests] scheduler started')
}
