// Small text helpers.

/** Makes applicant text safe to place inside an HTML email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Trims and caps a form value so nobody can flood the email or the Sheet. */
export function clean(value: unknown, max = 3000): string {
  const s = Array.isArray(value) ? value.join(', ') : String(value ?? '')
  return s.trim().slice(0, max)
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || ''
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254
}

/** Date and time in San Antonio time, e.g. "2026-12-10 14:05". */
export function nowCentral(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`
}
