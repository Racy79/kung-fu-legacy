import { NextRequest, NextResponse } from 'next/server'
import { htmlPage, redirectTo, sameOrigin, useSignInLink, withSession } from '@/lib/automation/sifuPage'
import { readToken } from '@/lib/automation/signed'
import { escapeHtml } from '@/lib/automation/text'

// The sign-in link from Rafael's email opens this page.
// GET only shows a button (email scanners visit links on their own);
// POST checks the link, uses it up, and signs this phone or computer in.

const expired = () =>
  htmlPage('Link expired', `<h1>This link has expired</h1><p>Sign-in links work once, for 30 minutes.</p><p><a href="/sifu">Ask for a new one</a></p>`, 400)

export async function GET(req: NextRequest) {
  const t = req.nextUrl.searchParams.get('t') || ''
  if (!readToken('sifu-link', t)) return expired()
  return htmlPage(
    'Sign in',
    `<div class="label">Kung Fu Legacy · Sifu</div><h1>Sign in on this device</h1>
     <p class="muted">You will stay signed in here for 30 days.</p>
     <form method="POST"><input type="hidden" name="t" value="${escapeHtml(t)}"><button type="submit">Sign in</button></form>`,
  )
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 })
  const t = String((await req.formData()).get('t') || '')
  if (!useSignInLink(t)) return expired()
  return withSession(redirectTo(req, '/sifu'))
}
