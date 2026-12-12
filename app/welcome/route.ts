import { NextRequest } from 'next/server'
import { APPRENTICE_STATUS, findApprentice, readLabs } from '@/lib/automation/apprentices'
import { clock, longDay, upcomingLabs } from '@/lib/automation/apprenticeCalendar'
import { WELCOME_PAGE } from '@/lib/automation/apprenticeEmails'
import { centralNow } from '@/lib/automation/digest'
import { htmlPage } from '@/lib/automation/sifuPage'
import { readWelcomeToken } from '@/lib/automation/signed'
import { escapeHtml, firstName } from '@/lib/automation/text'

// An apprentice's private welcome page. Only the signed link in his welcome
// letter opens it; it closes when the apprenticeship ends.

const closed = () =>
  htmlPage('Kung Fu Legacy', '<div class="label">Kung Fu Legacy</div><h1>This page is not available</h1><p class="muted">The link is not valid, or the page has been closed.</p>', 404)

const para = (lines: string[]) => lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('')
const list = (lines: string[]) => `<ul class="plain">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`

export async function GET(req: NextRequest) {
  const id = readWelcomeToken(req.nextUrl.searchParams.get('t'))
  if (!id) return closed()
  let a
  try {
    a = await findApprentice(id)
  } catch (err) {
    console.error('Welcome page lookup failed:', err)
    return htmlPage('Kung Fu Legacy', '<h1>Please try again in a moment</h1>', 503)
  }
  if (!a || a.status === APPRENTICE_STATUS.ended) return closed()

  const today = centralNow().day
  const lab = upcomingLabs(await readLabs().catch(() => []), today)[0]
  const p = WELCOME_PAGE

  const schedule = [
    today <= a.firstClass ? `Your first class: ${longDay(a.firstClass)}, at ${clock(a.classTime)}` : '',
    `Your weekly class: every ${a.classDay} at ${clock(a.classTime)}`,
    lab ? `The next lab: ${longDay(lab.date)}, at ${clock(lab.time)}` : '',
  ].filter(Boolean)

  const body = `
    <div class="label">Kung Fu Legacy</div>
    <h1>Welcome, ${escapeHtml(firstName(a.name))}.</h1>
    ${para(p.letter)}
    <p style="font-family:Georgia,serif">Sifu Rafael Gonzalez</p>

    <h2>Your schedule</h2>${list(schedule)}

    <h2>How the training works</h2>${list(p.howItWorks)}

    ${p.beforeFirstClass.length ? `<h2>Before your first class</h2>${list(p.beforeFirstClass)}` : ''}

    <h2>The training hall</h2>
    <p>${escapeHtml(p.address)}</p>
    ${p.etiquette.length ? list(p.etiquette) : ''}

    <h2>Words you will hear</h2>
    <p>${escapeHtml(p.termsIntro)}</p>
    <ul class="plain">${p.terms.map(([term, meaning]) => `<li><strong>${escapeHtml(term)}</strong>${meaning ? `: ${escapeHtml(meaning)}` : ''}</li>`).join('')}</ul>

    <h2>The lineage</h2>
    <p>${escapeHtml(p.lineageIntro)}</p>
    <p style="font-family:Georgia,serif">${p.lineage.map(escapeHtml).join('<br><span class="muted">↓</span><br>')}</p>

    <h2>Reaching me</h2><p>${escapeHtml(p.reach)}</p><p>${escapeHtml(p.leaving)}</p>
    <p class="muted" style="margin-top:36px">This page is private to you. Please don't share the link.</p>`

  return htmlPage('Welcome', body)
}
