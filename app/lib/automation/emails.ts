// Every email the application process sends, in one place.
//
// ─── WORDING: DRAFT, AWAITING RAFAEL'S APPROVAL ───────────────────────────────
// The three applicant emails below (received / accepted / not accepted) are
// drafts in the site's voice: calm, serious, no hype. Rafael approves or edits
// them before this goes live. No price, format or schedule is mentioned
// (DECISIONS.md D-003 to D-005).
// ──────────────────────────────────────────────────────────────────────────────

import { Resend } from 'resend'
import { config } from './config'
import { escapeHtml } from './text'

interface Email {
  to: string[]
  subject: string
  text: string
  html?: string
}

const SIGNATURE = `Sifu Rafael Gonzalez
Kung Fu Legacy
thekungfulegacy.com`

// ── 1. Sent to the applicant the moment he applies ────────────────────────────
export function receivedEmail(to: string, first: string): Email {
  return {
    to: [to],
    subject: 'Your application has been received',
    text: `${first},

Your application to Kung Fu Legacy has been received.

Every application is read personally. You will hear from me directly once I have reviewed yours.

There is nothing else you need to do in the meantime.

${SIGNATURE}`,
  }
}

// ── 2. Sent when Rafael confirms Accept ──────────────────────────────────────
export function acceptedEmail(to: string, first: string): Email {
  const nextStep = config.bookingUrl
    ? `The next step is a conversation. Please choose a time that suits you here:

${config.bookingUrl}`
    : `The next step is a conversation. I will contact you personally to arrange a time.`

  return {
    to: [to],
    subject: 'Your application: the next step',
    text: `${first},

I have read your application, and I would like to meet you.

${nextStep}

Come with your questions. We will talk about what the training asks of you, and whether this is the right time to begin.

${SIGNATURE}`,
  }
}

// ── 3. Sent when Rafael confirms Reject ──────────────────────────────────────
export function rejectedEmail(to: string, first: string): Email {
  return {
    to: [to],
    subject: 'Your application to Kung Fu Legacy',
    text: `${first},

Thank you for applying. I read your application carefully.

At this time, I will not be moving forward.

This is not a judgment of your character or your potential. Instruction here is private and limited by design, and acceptance depends on fit as much as on intent.

I respect that you applied.

${SIGNATURE}`,
  }
}

// ── 4. Sent to Rafael for every new application ──────────────────────────────
export function notifyEmail(
  fields: [label: string, value: string][],
  fullName: string,
  acceptUrl: string | null,
  rejectUrl: string | null,
  loggedToSheet: boolean,
): Email {
  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0">${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('')

  const buttons =
    acceptUrl && rejectUrl
      ? `<div style="margin-top:32px">
          <a href="${acceptUrl}" style="background:#C6A962;color:#0B0B0B;padding:12px 28px;text-decoration:none;font-family:sans-serif;font-weight:bold;font-size:14px">Accept</a>
          <a href="${rejectUrl}" style="background:#444;color:#fff;padding:12px 28px;text-decoration:none;font-family:sans-serif;font-weight:bold;font-size:14px;margin-left:16px">Reject</a>
        </div>
        <p style="font-family:sans-serif;font-size:12px;color:#888;margin-top:16px">Each button opens a page where you confirm. Nothing is sent until you confirm.</p>`
      : `<p style="font-family:sans-serif;color:#b00">Accept/Reject buttons are off: DECISION_SECRET is not set on the server.</p>`

  const sheetNote = loggedToSheet
    ? 'Added to the Applicants sheet.'
    : 'NOT added to the Applicants sheet (sheet not connected or an error occurred; see server log).'

  return {
    to: config.notifyEmails,
    subject: `New application: ${fullName}`,
    text: fields.map(([l, v]) => `${l}: ${v}`).join('\n'),
    html: `
      <h2 style="color:#C6A962;margin:0 0 16px;font-family:sans-serif">New Application, Kung Fu Legacy</h2>
      <table style="font-family:sans-serif;font-size:15px;color:#1a1a1a;border-collapse:collapse">${rows}</table>
      ${buttons}
      <p style="font-family:sans-serif;font-size:12px;color:#888;margin-top:24px">${sheetNote}</p>`,
  }
}

// ── Sending ──────────────────────────────────────────────────────────────────
export async function sendEmail(email: Email): Promise<void> {
  if (config.emailDryRun || !config.resendApiKey) {
    console.log(
      `[email ${config.emailDryRun ? 'dry run' : 'NOT SENT: RESEND_API_KEY missing'}] to=${email.to.join(',')} subject="${email.subject}"\n${email.text}\n`,
    )
    if (config.emailDryRun && email.html) {
      console.log(`[email dry run html]\n${email.html}\n[/email dry run html]`)
    }
    return
  }
  const resend = new Resend(config.resendApiKey)
  const { error } = await resend.emails.send({
    from: config.emailFrom,
    to: email.to,
    replyTo: config.emailReplyTo,
    subject: email.subject,
    text: email.text,
    ...(email.html ? { html: email.html } : {}),
  })
  if (error) throw new Error(`Resend error: ${error.message}`)
}
