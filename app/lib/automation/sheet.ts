// Writes to the "Kung Fu Legacy — Applicants" Google Sheet.
//
// Uses a Google service account (a robot Google user). Rafael shares the Sheet
// with the robot's email once; after that the site can add and update rows.
// Values are written RAW, so text an applicant types is never run as a formula.
//
// Columns (A–R), must match row 1 of the Sheet:
// Applied on · Name · Email · Phone · Status · Status updated · Call booked for ·
// Experience · Profession · Why they want to train · What they bring · Goals ·
// Can commit · Ready to be led (since D-021: their story of being corrected) · Will travel · Understands community · Source · Notes

import { createSign } from 'crypto'
import { config, sheetEnabled } from './config'

export const STATUS = {
  applied: 'Applied',
  accepted: 'Accepted',
  rejected: 'Not accepted',
} as const

let cachedToken: { value: string; expires: number } | null = null

async function accessToken(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.value

  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url')
  const claims = Buffer.from(
    JSON.stringify({
      iss: config.googleClientEmail,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  ).toString('base64url')
  const signer = createSign('RSA-SHA256')
  signer.update(`${header}.${claims}`)
  const signature = signer.sign(config.googlePrivateKey).toString('base64url')

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${signature}`,
    }),
  })
  if (!res.ok) throw new Error(`Google sign-in failed: ${res.status} ${await res.text()}`)
  const json = (await res.json()) as { access_token: string; expires_in: number }
  cachedToken = { value: json.access_token, expires: Date.now() + json.expires_in * 1000 }
  return json.access_token
}

export async function sheetsFetch(path: string, init?: RequestInit) {
  const token = await accessToken()
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}${path}`,
    { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } },
  )
  if (!res.ok) throw new Error(`Google Sheets error: ${res.status} ${await res.text()}`)
  return res.json()
}

const tab = () => encodeURIComponent(config.sheetTab)

/** Adds one applicant as a new row. Returns false if the Sheet isn't set up. */
export async function appendApplicant(row: string[]): Promise<boolean> {
  if (!sheetEnabled()) return false
  await sheetsFetch(`/values/${tab()}!A:R:append?valueInputOption=RAW&insertDataOption=OVERWRITE`, {
    method: 'POST',
    body: JSON.stringify({ values: [row] }),
  })
  return true
}

/** Finds the newest row for this email. Returns its row number and status, or null. */
export async function findApplicant(email: string): Promise<{ row: number; status: string } | null> {
  if (!sheetEnabled()) return null
  const data = (await sheetsFetch(`/values/${tab()}!C:E`)) as { values?: string[][] }
  const rows = data.values ?? []
  const target = email.trim().toLowerCase()
  for (let i = rows.length - 1; i >= 1; i--) {
    if ((rows[i][0] || '').trim().toLowerCase() === target) {
      return { row: i + 1, status: rows[i][2] || '' }
    }
  }
  return null
}

/** Sets Status (column E) and Status updated (column F) on a row. */
export async function setStatus(row: number, status: string, when: string): Promise<void> {
  if (!sheetEnabled()) return
  await sheetsFetch(`/values/${tab()}!E${row}:F${row}?valueInputOption=RAW`, {
    method: 'PUT',
    body: JSON.stringify({ values: [[status, when]] }),
  })
}

export interface Applicant {
  row: number
  appliedOn: string
  name: string
  email: string
  phone: string
  status: string
  statusUpdated: string
  callBookedFor: string
  experience: string
  profession: string
  whyTrain: string
  whatTheyBring: string
  goals: string
  canCommit: string
  readyToBeLed: string
  willTravel: string
  understandsCommunity: string
  source: string
  notes: string
}

export function toApplicant(r: string[], row: number): Applicant {
  const v = (i: number) => (r[i] ?? '').toString().trim()
  return {
    row,
    appliedOn: v(0), name: v(1), email: v(2), phone: v(3), status: v(4),
    statusUpdated: v(5), callBookedFor: v(6), experience: v(7), profession: v(8),
    whyTrain: v(9), whatTheyBring: v(10), goals: v(11), canCommit: v(12),
    readyToBeLed: v(13), willTravel: v(14), understandsCommunity: v(15),
    source: v(16), notes: v(17),
  }
}

/** Reads every applicant row (row 2 onward). Empty rows are skipped. */
export async function readApplicants(): Promise<Applicant[]> {
  if (!sheetEnabled()) return []
  const data = (await sheetsFetch(`/values/${tab()}!A2:R`)) as { values?: string[][] }
  return (data.values ?? [])
    .map((r, i) => toApplicant(r, i + 2))
    .filter((a) => a.name || a.email)
}
