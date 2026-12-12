import { NextRequest, NextResponse } from 'next/server'
import {
  APPRENTICE_STATUS, apprenticeStoreEnabled, readApprentices, readLabs, readNotes, saveApprentice, sheetUrl,
} from '@/lib/automation/apprentices'
import { centralNow } from '@/lib/automation/digest'
import { clock, daysBetween, longDay, monthsIn, upcomingLabs } from '@/lib/automation/apprenticeCalendar'
import { sendEmail } from '@/lib/automation/emails'
import { signInEmail } from '@/lib/automation/apprenticeEmails'
import {
  htmlPage, isSignedIn, notSignedIn, redirectTo, sameOrigin, SESSION_COOKIE, signInUrl, sifuPage,
} from '@/lib/automation/sifuPage'
import { welcomeUrl } from '@/lib/automation/signed'
import { escapeHtml } from '@/lib/automation/text'

// Rafael's private page: the list of apprentices, and the sign-in screen.

const MESSAGES: Record<string, string> = {
  sent: 'If that was your address, a sign-in link is on its way. It works once, for 30 minutes.',
  paused: 'Paused. He receives no emails while paused, and his months stop counting.',
  resumed: 'Welcome back. His months count again from today.',
  ended: 'Ended. He receives no more emails, and his welcome page is closed. Consider a personal note thanking him for his time here, naming something specific. How people are treated when they leave is what proves the rest.',
}

function signInScreen(message = '') {
  return htmlPage(
    'Sign in',
    `<div class="label">Kung Fu Legacy · Sifu</div><h1>Sign in</h1>
     ${message ? `<div class="ok">${escapeHtml(message)}</div>` : ''}
     <p class="muted">A sign-in link will be emailed to your own address. No password to remember.</p>
     <form method="POST"><input type="hidden" name="action" value="link">
     <button type="submit">Email me a sign-in link</button></form>`,
  )
}

export async function GET(req: NextRequest) {
  const m = MESSAGES[req.nextUrl.searchParams.get('m') || ''] || ''
  if (!isSignedIn(req)) return signInScreen(req.nextUrl.searchParams.get('m') === 'sent' ? m : '')
  if (!apprenticeStoreEnabled()) {
    return sifuPage('/sifu', 'Apprentices', '<div class="warn">The Google Sheet is not connected on the server.</div>')
  }

  const today = centralNow().day
  const [apprentices, labs, notes] = await Promise.all([readApprentices(), readLabs(), readNotes()])
  const lastNote = (id: string) => notes.filter((n) => n.apprenticeId === id).map((n) => n.sent).sort().pop()

  const card = (a: (typeof apprentices)[number]) => {
    const started = a.firstClass && today >= a.firstClass
    const months = monthsIn(a, today)
    const facts = [
      a.status === APPRENTICE_STATUS.ended ? 'Ended' : `${a.classDay}s at ${clock(a.classTime)}`,
      started ? `${months} ${months === 1 ? 'month' : 'months'} in` : `First class ${longDay(a.firstClass)}`,
      a.status === APPRENTICE_STATUS.paused ? `Paused since ${a.pausedSince}` : '',
      lastNote(a.id) ? `Last note ${lastNote(a.id)!.slice(0, 10)}` : '',
    ].filter(Boolean)
    const button = (action: string, label: string, confirm = '') =>
      `<form method="POST" style="display:inline"${confirm ? ` onsubmit="return confirm('${confirm}')"` : ''}>
        <input type="hidden" name="action" value="${action}"><input type="hidden" name="id" value="${escapeHtml(a.id)}">
        <button class="plain" type="submit">${label}</button></form>`
    const actions =
      a.status === APPRENTICE_STATUS.active
        ? button('pause', 'Pause') + button('end', 'End', `End the apprenticeship of ${escapeHtml(a.name).replace(/'/g, '')}?`)
        : a.status === APPRENTICE_STATUS.paused
          ? button('resume', 'Resume') + button('end', 'End', `End the apprenticeship of ${escapeHtml(a.name).replace(/'/g, '')}?`)
          : ''
    const page = a.status !== APPRENTICE_STATUS.ended ? welcomeUrl(a.id) : null
    return `<div class="card"><strong>${escapeHtml(a.name)}</strong>
      <div class="muted">${facts.map(escapeHtml).join(' · ')}</div>
      <div class="row" style="margin-top:10px">${actions}${page ? `<a class="muted" href="${escapeHtml(page)}" target="_blank" rel="noopener">His welcome page</a>` : ''}</div></div>`
  }

  const current = apprentices.filter((a) => a.status !== APPRENTICE_STATUS.ended)
  const ended = apprentices.filter((a) => a.status === APPRENTICE_STATUS.ended)
  const next = upcomingLabs(labs, today)[0]

  const body = `
    ${m ? `<div class="ok">${escapeHtml(m)}</div>` : ''}
    <p class="muted">${next ? `Next lab: ${escapeHtml(longDay(next.date))}, ${escapeHtml(clock(next.time))}` : 'No lab date set yet.'}</p>
    ${current.length ? current.map(card).join('') : '<p>No apprentices yet. Use <a href="/sifu/enroll">Enroll</a> once his first month is paid and the agreement is signed.</p>'}
    ${ended.length ? `<h2>Ended</h2>${ended.map(card).join('')}` : ''}
    <p class="muted" style="margin-top:40px">${sheetUrl() ? `<a href="${sheetUrl()}" target="_blank" rel="noopener">Open the Sheet</a> · ` : ''}
    <form method="POST" style="display:inline"><input type="hidden" name="action" value="signout"><button class="plain" type="submit">Sign out</button></form></p>`
  return sifuPage('/sifu', 'Apprentices', body)
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 })
  const form = await req.formData()
  const action = String(form.get('action') || '')

  if (action === 'link') {
    const url = signInUrl()
    if (!url) return signInScreen('Sign-in is off: DECISION_SECRET is not set on the server.')
    try {
      await sendEmail(signInEmail(url))
    } catch (err) {
      console.error('Sign-in email failed:', err)
    }
    return redirectTo(req, '/sifu?m=sent')
  }

  if (!isSignedIn(req)) return notSignedIn(req)

  if (action === 'signout') {
    const res = redirectTo(req, '/sifu')
    res.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
    return res
  }

  const id = String(form.get('id') || '')
  const a = (await readApprentices()).find((x) => x.id === id)
  if (!a) return redirectTo(req, '/sifu')
  const today = centralNow().day

  if (action === 'pause' && a.status === APPRENTICE_STATUS.active) {
    await saveApprentice({ ...a, status: APPRENTICE_STATUS.paused, pausedSince: today })
    return redirectTo(req, '/sifu?m=paused')
  }
  if (action === 'resume' && a.status === APPRENTICE_STATUS.paused) {
    const extra = a.pausedSince ? Math.max(0, daysBetween(a.pausedSince, today)) : 0
    await saveApprentice({ ...a, status: APPRENTICE_STATUS.active, pausedSince: '', daysPaused: a.daysPaused + extra })
    return redirectTo(req, '/sifu?m=resumed')
  }
  if (action === 'end' && a.status !== APPRENTICE_STATUS.ended) {
    await saveApprentice({ ...a, status: APPRENTICE_STATUS.ended })
    return redirectTo(req, '/sifu?m=ended')
  }
  return redirectTo(req, '/sifu')
}
