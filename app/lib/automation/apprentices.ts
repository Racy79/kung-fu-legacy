// Apprentices, practice notes and labs, kept in three tabs of the same Google
// Sheet as the applicants. The tabs are created automatically the first time
// they are needed, with a header row, so Rafael can read or correct anything
// by hand.
//
// For local testing, set APPRENTICE_STORE_FILE to a file path: the same data
// is then kept in that JSON file instead of the Sheet, so tests never touch
// Rafael's real Sheet.

import { randomBytes } from 'crypto'
import { config, sheetEnabled } from './config'
import { sheetsFetch } from './sheet'

export const APPRENTICE_STATUS = { active: 'Active', paused: 'Paused', ended: 'Ended' } as const

const TABS = {
  apprentices: {
    name: 'Apprentices',
    header: ['ID', 'Name', 'Email', 'Phone', 'Status', 'Class day', 'Class time', 'First class',
      'Agreement signed', 'Enrolled on', 'Paused since', 'Days paused', 'Notes'],
  },
  notes: { name: 'Practice notes', header: ['Sent', 'Apprentice ID', 'Name', 'Note'] },
  labs: { name: 'Labs', header: ['Date', 'Time', 'Set on', 'Invitations sent', 'Notes'] },
} as const
type TabKey = keyof typeof TABS
const width = (t: TabKey) => TABS[t].header.length
const lastCol = (t: TabKey) => String.fromCharCode(64 + width(t))

// ── Storage: the Google Sheet, or a local JSON file for tests ────────────────

const storeFile = () => process.env.APPRENTICE_STORE_FILE || ''
// The test store loads the file system at run time only, so the production
// build does not try to package files from a path it cannot know.
const testFs = () =>
  (process as unknown as { getBuiltinModule: (m: string) => typeof import('fs') }).getBuiltinModule('fs')

export const apprenticeStoreEnabled = () => Boolean(storeFile()) || sheetEnabled()

function fileRead(): Record<TabKey, string[][]> {
  const empty = { apprentices: [], notes: [], labs: [] }
  const fs = testFs()
  if (!fs.existsSync(storeFile())) return empty
  return { ...empty, ...JSON.parse(fs.readFileSync(storeFile(), 'utf8')) }
}
function fileWrite(data: Record<TabKey, string[][]>) {
  testFs().writeFileSync(storeFile(), JSON.stringify(data, null, 2))
}

let tabsReady = false
async function ensureTabs() {
  if (tabsReady) return
  const meta = (await sheetsFetch('?fields=sheets.properties.title')) as {
    sheets?: { properties: { title: string } }[]
  }
  const have = new Set((meta.sheets ?? []).map((s) => s.properties.title))
  for (const t of Object.keys(TABS) as TabKey[]) {
    const { name, header } = TABS[t]
    if (have.has(name)) continue
    await sheetsFetch(':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title: name, gridProperties: { frozenRowCount: 1 } } } }] }),
    })
    await sheetsFetch(`/values/${encodeURIComponent(name)}!A1?valueInputOption=RAW`, {
      method: 'PUT',
      body: JSON.stringify({ values: [header] }),
    })
  }
  tabsReady = true
}

const range = (t: TabKey, r: string) => `${encodeURIComponent(TABS[t].name)}!${r}`

/** Every data row of a tab (row 2 onward), each padded to the tab's width. */
async function readRows(t: TabKey): Promise<string[][]> {
  let rows: string[][]
  if (storeFile()) rows = fileRead()[t]
  else if (sheetEnabled()) {
    await ensureTabs()
    const data = (await sheetsFetch(`/values/${range(t, `A2:${lastCol(t)}`)}`)) as { values?: string[][] }
    rows = data.values ?? []
  } else rows = []
  return rows.map((r) => Array.from({ length: width(t) }, (_, i) => (r[i] ?? '').toString().trim()))
}

async function appendRow(t: TabKey, row: string[]) {
  if (storeFile()) {
    const d = fileRead()
    d[t].push(row)
    return fileWrite(d)
  }
  if (!sheetEnabled()) throw new Error('The Google Sheet is not connected.')
  await ensureTabs()
  await sheetsFetch(`/values/${range(t, `A:${lastCol(t)}`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    body: JSON.stringify({ values: [row] }),
  })
}

/** Rewrites one data row. `index` is the 0-based position returned by readRows. */
async function updateRow(t: TabKey, index: number, row: string[]) {
  if (storeFile()) {
    const d = fileRead()
    d[t][index] = row
    return fileWrite(d)
  }
  if (!sheetEnabled()) throw new Error('The Google Sheet is not connected.')
  await ensureTabs()
  const n = index + 2
  await sheetsFetch(`/values/${range(t, `A${n}:${lastCol(t)}${n}`)}?valueInputOption=RAW`, {
    method: 'PUT',
    body: JSON.stringify({ values: [row] }),
  })
}

// ── Apprentices ──────────────────────────────────────────────────────────────

export interface Apprentice {
  index: number
  id: string
  name: string
  email: string
  phone: string
  status: string
  classDay: string // "Tuesday"
  classTime: string // "18:00"
  firstClass: string // "YYYY-MM-DD"
  agreementSigned: string
  enrolledOn: string
  pausedSince: string
  daysPaused: number
  notes: string
}

function toApprentice(r: string[], index: number): Apprentice {
  return {
    index, id: r[0], name: r[1], email: r[2], phone: r[3], status: r[4] || APPRENTICE_STATUS.active,
    classDay: r[5], classTime: r[6], firstClass: r[7], agreementSigned: r[8], enrolledOn: r[9],
    pausedSince: r[10], daysPaused: Number(r[11]) || 0, notes: r[12],
  }
}

function fromApprentice(a: Apprentice): string[] {
  return [a.id, a.name, a.email, a.phone, a.status, a.classDay, a.classTime, a.firstClass,
    a.agreementSigned, a.enrolledOn, a.pausedSince, a.daysPaused ? String(a.daysPaused) : '', a.notes]
}

export async function readApprentices(): Promise<Apprentice[]> {
  return (await readRows('apprentices')).map(toApprentice).filter((a) => a.id && a.email)
}

export async function findApprentice(id: string): Promise<Apprentice | null> {
  return (await readApprentices()).find((a) => a.id === id) ?? null
}

export async function addApprentice(a: Omit<Apprentice, 'index' | 'id'>): Promise<Apprentice> {
  const full: Apprentice = { ...a, index: -1, id: randomBytes(9).toString('base64url') }
  await appendRow('apprentices', fromApprentice(full))
  return full
}

export async function saveApprentice(a: Apprentice) {
  await updateRow('apprentices', a.index, fromApprentice(a))
}

// ── Practice notes ───────────────────────────────────────────────────────────

export interface PracticeNote { sent: string; apprenticeId: string; name: string; note: string }

export async function readNotes(): Promise<PracticeNote[]> {
  return (await readRows('notes')).map((r) => ({ sent: r[0], apprenticeId: r[1], name: r[2], note: r[3] }))
}

export async function addNote(n: PracticeNote) {
  await appendRow('notes', [n.sent, n.apprenticeId, n.name, n.note])
}

// ── Labs ─────────────────────────────────────────────────────────────────────

export interface Lab { index: number; date: string; time: string; setOn: string; invitationsSent: string; notes: string }

export async function readLabs(): Promise<Lab[]> {
  return (await readRows('labs'))
    .map((r, index) => ({ index, date: r[0], time: r[1], setOn: r[2], invitationsSent: r[3], notes: r[4] }))
    .filter((l) => l.date)
}

export async function addLab(l: Omit<Lab, 'index'>) {
  await appendRow('labs', [l.date, l.time, l.setOn, l.invitationsSent, l.notes])
}

export async function saveLab(l: Lab) {
  await updateRow('labs', l.index, [l.date, l.time, l.setOn, l.invitationsSent, l.notes])
}

export const sheetUrl = () =>
  config.sheetId ? `https://docs.google.com/spreadsheets/d/${config.sheetId}/edit` : ''
