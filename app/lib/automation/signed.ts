// Signed links and cookies for Rafael's private page and the apprentices'
// welcome pages. Same idea as the Accept / Reject links: the data is signed
// with DECISION_SECRET, so nobody can make one. Each kind of token ("purpose")
// is signed separately, so one kind can never be used as another.

import { createHmac, randomBytes, timingSafeEqual } from 'crypto'
import { config } from './config'

function sign(purpose: string, data: string): string {
  return createHmac('sha256', config.decisionSecret).update(`${purpose}:${data}`).digest('base64url')
}

/** Makes a token. `lifetimeSeconds` 0 means it never expires. */
export function makeToken(purpose: string, value: string, lifetimeSeconds: number): string | null {
  if (!config.decisionSecret) return null
  const payload = {
    v: value,
    n: randomBytes(8).toString('base64url'),
    exp: lifetimeSeconds ? Math.floor(Date.now() / 1000) + lifetimeSeconds : 0,
  }
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${data}.${sign(purpose, data)}`
}

/** Returns the token's value and its one-time id, or null if forged or expired. */
export function readToken(purpose: string, token: string | null | undefined): { value: string; nonce: string } | null {
  if (!token || !config.decisionSecret) return null
  const [data, signature] = token.split('.')
  if (!data || !signature) return null
  const expected = Buffer.from(sign(purpose, data))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const p = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as { v: string; n: string; exp: number }
    if (p.exp && p.exp < Date.now() / 1000) return null
    return { value: p.v, nonce: p.n }
  } catch {
    return null
  }
}

// ── Apprentice welcome-page links (never expire; ending the apprentice closes the page) ──

export function welcomeUrl(apprenticeId: string): string | null {
  const t = makeToken('welcome', apprenticeId, 0)
  return t ? `${config.siteUrl}/welcome?t=${encodeURIComponent(t)}` : null
}

export const readWelcomeToken = (t: string | null) => readToken('welcome', t)?.value ?? null
