// Signed Accept / Reject links.
//
// Each link carries the applicant's name and email plus a signature made with
// DECISION_SECRET. Only the site knows the secret, so nobody can make a link
// that accepts or rejects someone. Links expire after 60 days.

import { createHmac, timingSafeEqual } from 'crypto'
import { config } from './config'

export type Decision = 'accept' | 'reject'

export interface DecisionPayload {
  name: string
  email: string
  decision: Decision
  exp: number // expiry, in seconds since 1970
}

const LIFETIME_SECONDS = 60 * 24 * 60 * 60

function sign(data: string): string {
  return createHmac('sha256', config.decisionSecret).update(data).digest('base64url')
}

export function makeDecisionToken(name: string, email: string, decision: Decision): string | null {
  if (!config.decisionSecret) return null
  const payload: DecisionPayload = {
    name,
    email,
    decision,
    exp: Math.floor(Date.now() / 1000) + LIFETIME_SECONDS,
  }
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${data}.${sign(data)}`
}

export function readDecisionToken(token: string | null | undefined): DecisionPayload | null {
  if (!token || !config.decisionSecret) return null
  const [data, signature] = token.split('.')
  if (!data || !signature) return null

  const expected = Buffer.from(sign(data))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as DecisionPayload
    if (payload.decision !== 'accept' && payload.decision !== 'reject') return null
    if (!payload.email || payload.exp < Date.now() / 1000) return null
    return payload
  } catch {
    return null
  }
}

export function decisionUrl(name: string, email: string, decision: Decision): string | null {
  const token = makeDecisionToken(name, email, decision)
  return token ? `${config.siteUrl}/decide?t=${encodeURIComponent(token)}` : null
}
