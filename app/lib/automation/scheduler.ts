// Runs inside the website (started from instrumentation.ts). Wakes at the
// top of every hour, San Antonio time:
//   • 7 a.m. every day  → daily "today" email, only if something needs Rafael
//   • 8 a.m. on Mondays → Monday summary
// It waits for the next full hour after a restart, so a redeploy never
// sends the same email twice. Set DIGESTS_OFF=1 to switch it off.

import { buildDaily, buildWeekly, centralNow } from './digest'
import { sendEmail } from './emails'
import { readApplicants } from './sheet'
import { sheetEnabled } from './config'

export const DAILY_HOUR = 7
export const WEEKLY_HOUR = 8

export async function runDigests(now = new Date()): Promise<string[]> {
  const { day, weekday, hour } = centralNow(now)
  const sent: string[] = []
  const isDaily = hour === DAILY_HOUR
  const isWeekly = weekday === 'Mon' && hour === WEEKLY_HOUR
  if (!isDaily && !isWeekly) return sent

  const apps = await readApplicants()
  if (isDaily) {
    const daily = buildDaily(apps, day)
    if (daily) {
      await sendEmail(daily)
      sent.push(daily.subject)
    }
  }
  if (isWeekly) {
    const weekly = buildWeekly(apps, day)
    await sendEmail(weekly)
    sent.push(weekly.subject)
  }
  return sent
}

let started = false

export function startScheduler() {
  if (started || process.env.DIGESTS_OFF === '1' || !sheetEnabled()) return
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
