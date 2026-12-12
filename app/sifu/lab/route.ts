import { NextRequest, NextResponse } from 'next/server'
import { addLab, APPRENTICE_STATUS, apprenticeStoreEnabled, readApprentices, readLabs } from '@/lib/automation/apprentices'
import { addDays, clock, isDay, longDay, upcomingLabs } from '@/lib/automation/apprenticeCalendar'
import { labInvitation } from '@/lib/automation/apprenticeEmails'
import { centralNow } from '@/lib/automation/digest'
import { sendEmail } from '@/lib/automation/emails'
import { isSignedIn, notSignedIn, sameOrigin, sifuPage } from '@/lib/automation/sifuPage'
import { clean, escapeHtml, nowCentral } from '@/lib/automation/text'

// Set the next lab. Every active apprentice is invited at once; reminders go
// out automatically 7 days and 1 day before (see scheduler).

async function page(message = '', error = '') {
  const today = centralNow().day
  const labs = upcomingLabs(await readLabs(), today)
  return sifuPage(
    '/sifu/lab',
    'The lab',
    `${message ? `<div class="ok">${escapeHtml(message)}</div>` : ''}${error ? `<div class="warn">${escapeHtml(error)}</div>` : ''}
    ${labs.length
      ? `<h2>Coming up</h2>${labs.map((l) => `<div class="card"><strong>${escapeHtml(longDay(l.date))}</strong>, ${escapeHtml(clock(l.time))}<div class="muted">Invitations: ${escapeHtml(l.invitationsSent || 'not sent')}</div></div>`).join('')}`
      : '<p>No lab date set yet.</p>'}
    <h2>Set the next lab</h2>
    <p class="muted">Set it four weeks or more ahead when you can: busy men protect dates they know early. About two hours, ending well before 10 p.m.</p>
    <form method="POST" onsubmit="return confirm('Invite every active apprentice now?')">
      <label>Date</label><input name="date" type="date" min="${addDays(today, 1)}" required>
      <label>Start time</label><input name="time" type="time" value="18:00" required>
      <p style="margin-top:22px"><button type="submit">Set the date and send the invitations</button></p>
    </form>
    <p class="muted">To change or cancel a date, edit the Labs tab in the Sheet and tell the apprentices yourself.</p>`,
  )
}

export async function GET(req: NextRequest) {
  if (!isSignedIn(req)) return notSignedIn(req)
  if (!apprenticeStoreEnabled()) return sifuPage('/sifu/lab', 'The lab', '<div class="warn">The Google Sheet is not connected on the server.</div>')
  return page()
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 })
  if (!isSignedIn(req)) return notSignedIn(req)
  const f = await req.formData()
  const date = clean(f.get('date'), 10)
  const time = clean(f.get('time'), 5)
  const today = centralNow().day
  if (!isDay(date) || date <= today || !/^\d{2}:\d{2}$/.test(time)) return page('', 'Please choose a future date and a start time.')
  if (Number(time.slice(0, 2)) >= 20) return page('', 'A two-hour lab starting then would run past 10 p.m. (Converse home-business rule). Please start earlier.')
  if ((await readLabs()).some((l) => l.date === date)) return page('', `A lab is already set for ${longDay(date)}.`)

  const active = (await readApprentices()).filter((a) => a.status === APPRENTICE_STATUS.active)
  let sent = 0
  for (const a of active) {
    try {
      await sendEmail(labInvitation(a, date, time))
      sent++
    } catch (err) {
      console.error(`Lab invitation to ${a.email} failed:`, err)
    }
  }
  await addLab({ date, time, setOn: nowCentral(), invitationsSent: `${sent} of ${active.length}, ${nowCentral()}`, notes: '' })
  return page(
    `The lab is set for ${longDay(date)}, ${clock(time)} ${sent} of ${active.length} invitations sent.` +
      (sent < active.length ? ' Some could not be sent; see the server log.' : ''),
  )
}
