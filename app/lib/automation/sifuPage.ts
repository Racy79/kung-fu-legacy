// Shared pieces for Rafael's private page (/sifu) and the apprentices'
// welcome page (/welcome): the page frame, and the sign-in check.
//
// Signing in: Rafael asks for a link, which is emailed only to his own
// address (config.sifuEmail). It works once and expires in 30 minutes. Opening
// it shows a button (email scanners open links by themselves, so a plain visit
// must never sign anyone in). Pressing it sets a cookie that lasts 30 days.

import { NextRequest, NextResponse } from 'next/server'
import { makeToken, readToken } from './signed'
import { config } from './config'
import { escapeHtml } from './text'

export const SESSION_COOKIE = 'kfl_sifu'
const SESSION_DAYS = 30
export const LINK_MINUTES = 30

// One-time sign-in links already used (kept in memory; links expire in 30 minutes anyway).
const usedLinks = new Map<string, number>()

export function signInUrl(): string | null {
  const t = makeToken('sifu-link', 'sifu', LINK_MINUTES * 60)
  return t ? `${config.siteUrl}/sifu/auth?t=${encodeURIComponent(t)}` : null
}

/** Checks a sign-in link and marks it used. */
export function useSignInLink(token: string): boolean {
  const p = readToken('sifu-link', token)
  if (!p || usedLinks.has(p.nonce)) return false
  const now = Date.now()
  for (const [n, at] of usedLinks) if (now - at > LINK_MINUTES * 60_000) usedLinks.delete(n)
  usedLinks.set(p.nonce, now)
  return true
}

export function withSession(res: NextResponse): NextResponse {
  const t = makeToken('sifu-session', 'sifu', SESSION_DAYS * 86_400)
  if (t) {
    res.cookies.set(SESSION_COOKIE, t, {
      httpOnly: true,
      secure: config.siteUrl.startsWith('https://'),
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_DAYS * 86_400,
    })
  }
  return res
}

export function isSignedIn(req: NextRequest): boolean {
  return readToken('sifu-session', req.cookies.get(SESSION_COOKIE)?.value) !== null
}

/** Rejects form posts sent from another website. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'))
  } catch {
    return false
  }
}

const STYLE = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{font-family:-apple-system,"Segoe UI",sans-serif;max-width:560px;margin:0 auto;padding:28px 18px 64px;color:#1a1a1a;background:#fbfaf7;line-height:1.5}
h1{font-family:Georgia,serif;font-weight:500;font-size:26px;margin:4px 0 20px}
h2{font-family:Georgia,serif;font-weight:500;font-size:19px;margin:32px 0 10px;color:#1a1a1a}
.label{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#9a8448}
nav{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}
nav a{font-size:14px;color:#1a1a1a;text-decoration:none;border:1px solid #ddd5c2;padding:7px 12px;border-radius:6px;background:#fff}
nav a.on{background:#1a1a1a;color:#fff;border-color:#1a1a1a}
.card{background:#fff;border:1px solid #e8e2d3;border-radius:8px;padding:14px 16px;margin:10px 0}
.muted{color:#777;font-size:14px}
.ok{background:#eef5ea;border:1px solid #cfe2c6;padding:10px 14px;border-radius:6px;margin:14px 0}
.warn{background:#fbefe9;border:1px solid #efcdbd;padding:10px 14px;border-radius:6px;margin:14px 0}
label{display:block;font-size:14px;color:#555;margin:14px 0 4px}
input,select,textarea{width:100%;font:inherit;font-size:16px;padding:10px;border:1px solid #cfc8b8;border-radius:6px;background:#fff}
textarea{min-height:180px}
button{font:inherit;font-weight:600;font-size:15px;border:0;border-radius:6px;padding:12px 20px;cursor:pointer;background:#C6A962;color:#0B0B0B}
button.dark{background:#1a1a1a;color:#fff}
button.plain{background:#eee8da;color:#1a1a1a;font-weight:500;padding:8px 12px;font-size:14px}
button:disabled{opacity:.5}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
ul.plain{padding-left:18px}
`

export function htmlPage(title: string, body: string, status = 200): NextResponse {
  return new NextResponse(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${escapeHtml(title)} · Kung Fu Legacy</title><style>${STYLE}</style></head>
<body>${body}</body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'Referrer-Policy': 'same-origin', // private links never leak to other sites; forms still send their origin
      },
    },
  )
}

const NAV = [
  ['/sifu', 'Apprentices'],
  ['/sifu/note', 'Practice note'],
  ['/sifu/enroll', 'Enroll'],
  ['/sifu/lab', 'Lab'],
] as const

export function sifuPage(current: string, title: string, body: string, status = 200): NextResponse {
  const nav = NAV.map(([href, label]) => `<a href="${href}"${href === current ? ' class="on"' : ''}>${label}</a>`).join('')
  return htmlPage(title, `<div class="label">Kung Fu Legacy · Sifu</div><nav>${nav}</nav><h1>${escapeHtml(title)}</h1>${body}`, status)
}

export const redirectTo = (req: NextRequest, path: string) =>
  NextResponse.redirect(new URL(path, config.siteUrl.startsWith('http') && process.env.NODE_ENV === 'production' ? config.siteUrl : req.url), 303)

export const notSignedIn = (req: NextRequest) => redirectTo(req, '/sifu')
