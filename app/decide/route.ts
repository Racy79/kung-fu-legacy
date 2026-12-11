import { NextRequest, NextResponse } from 'next/server'
import { readDecisionToken } from '@/lib/automation/decisionLinks'
import { acceptedEmail, rejectedEmail, sendEmail } from '@/lib/automation/emails'
import { findApplicant, readApplicants, setStatus, STATUS } from '@/lib/automation/sheet'
import { callBriefEmail, centralNow } from '@/lib/automation/digest'
import { escapeHtml, firstName, nowCentral } from '@/lib/automation/text'

// The Accept / Reject buttons in Rafael's notification email open this page.
//
// GET  → shows a confirm page. Nothing is sent. (Email security scanners often
//        "visit" links on their own; a GET must never send anything.)
// POST → Rafael pressed Confirm: email the applicant and update the Sheet.

function page(title: string, body: string, status = 200) {
  return new NextResponse(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${escapeHtml(title)} · Kung Fu Legacy</title></head>
<body style="font-family:-apple-system,Segoe UI,sans-serif;max-width:480px;margin:72px auto;padding:0 20px;text-align:center;color:#1a1a1a">
<h2 style="color:#C6A962;font-weight:600">${escapeHtml(title)}</h2>${body}</body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  )
}

const invalid = () =>
  page('Link not valid', '<p>This link is invalid or has expired.</p>', 400)

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('t')
  const p = readDecisionToken(token)
  if (!p || !token) return invalid()

  const accept = p.decision === 'accept'
  return page(
    accept ? 'Accept this applicant?' : 'Decline this applicant?',
    `<p style="font-size:17px"><strong>${escapeHtml(p.name)}</strong><br><span style="color:#666">${escapeHtml(p.email)}</span></p>
     <p style="color:#444">${accept ? 'They will receive the invitation email.' : 'They will receive the respectful decline email.'}</p>
     <form method="POST" style="margin-top:28px">
       <input type="hidden" name="t" value="${escapeHtml(token)}">
       <button type="submit" style="background:${accept ? '#C6A962' : '#444'};color:${accept ? '#0B0B0B' : '#fff'};border:0;padding:14px 32px;font-size:15px;font-weight:bold;cursor:pointer">
         Confirm: ${accept ? 'Accept' : 'Decline'}
       </button>
     </form>`,
  )
}

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const p = readDecisionToken(String(form.get('t') || ''))
  if (!p) return invalid()

  const accept = p.decision === 'accept'
  const newStatus = accept ? STATUS.accepted : STATUS.rejected

  // Don't email the same person twice.
  let found: { row: number; status: string } | null = null
  try {
    found = await findApplicant(p.email)
  } catch (err) {
    console.error('Sheet lookup failed:', err)
  }
  if (found && (found.status === STATUS.accepted || found.status === STATUS.rejected)) {
    return page(
      'Already decided',
      `<p>${escapeHtml(p.name)} is already marked <strong>${escapeHtml(found.status)}</strong>. No email was sent.</p>`,
    )
  }

  try {
    await sendEmail(accept ? acceptedEmail(p.email, firstName(p.name)) : rejectedEmail(p.email, firstName(p.name)))
  } catch (err) {
    console.error('Decision email failed:', err)
    return page('Email not sent', '<p>Something went wrong sending the email. Nothing was changed. Please try again later.</p>', 500)
  }

  let sheetNote = ''
  try {
    if (found) {
      await setStatus(found.row, newStatus, nowCentral())
      sheetNote = '<p style="color:#666;font-size:14px">The Applicants sheet is updated.</p>'
    } else {
      sheetNote = '<p style="color:#b00;font-size:14px">Not found in the Applicants sheet; please update it by hand.</p>'
    }
  } catch (err) {
    console.error('Sheet update failed:', err)
    sheetNote = '<p style="color:#b00;font-size:14px">The email was sent, but the sheet could not be updated.</p>'
  }

  // On Accept, email Rafael a one-page call brief (their full application).
  let briefNote = ''
  if (accept && found) {
    try {
      const row = found.row
      const a = (await readApplicants()).find((x) => x.row === row)
      if (a) {
        await sendEmail(callBriefEmail(a, centralNow().day))
        briefNote = '<p style="color:#666;font-size:14px">A call brief is on its way to your email.</p>'
      }
    } catch (err) {
      console.error('Call brief failed:', err)
    }
  }

  return page(
    accept ? 'Invitation sent' : 'Decline sent',
    `<p>${escapeHtml(p.name)} (${escapeHtml(p.email)}) has been notified.</p>${sheetNote}${briefNote}`,
  )
}
