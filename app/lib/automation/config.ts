// All settings for the application automations, read from environment
// variables (set in Easypanel → kung-fu-legacy → Environment). Nothing secret
// lives in the code. See docs/automation/SETUP.md for what each one is.

export const config = {
  siteUrl: (process.env.SITE_URL || 'https://thekungfulegacy.com').replace(/\/$/, ''),

  // Email (Resend)
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'Kung Fu Legacy <notificaciones@kungfu.house>',
  emailReplyTo: process.env.EMAIL_REPLY_TO || 'rafaelgonzalezrosado@gmail.com',
  notifyEmails: (process.env.NOTIFY_EMAIL || 'rafaelgonzalezrosado@gmail.com')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  // When '1', emails are printed to the server log instead of being sent (for testing).
  emailDryRun: process.env.EMAIL_DRY_RUN === '1',

  // Booking link sent to accepted applicants. If empty, the email says
  // Rafael will reach out personally instead.
  bookingUrl: process.env.BOOKING_URL || '',

  // Where the sign-in link for Rafael's private page (/sifu) goes. Only this
  // address can ever receive it.
  sifuEmail: (process.env.SIFU_EMAIL || process.env.NOTIFY_EMAIL || 'rafaelgonzalezrosado@gmail.com').split(',')[0].trim(),

  // Voice practice notes: OpenRouter key and the model that turns a recording
  // into a draft (any OpenRouter model that accepts audio).
  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  noteModel: process.env.NOTE_AI_MODEL || 'google/gemini-3.8-flash',

  // Secret used to sign the Accept / Reject links so nobody can forge them.
  decisionSecret: process.env.DECISION_SECRET || '',

  // Google Sheet applicant log
  sheetId: process.env.GOOGLE_SHEET_ID || '',
  sheetTab: process.env.GOOGLE_SHEET_TAB || 'Applicants',
  googleClientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
  // Accepts the key with or without surrounding quotes, and with literal "\n".
  googlePrivateKey: (process.env.GOOGLE_PRIVATE_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\n/g, '\n'),
}

export const sheetEnabled = () =>
  Boolean(config.sheetId && config.googleClientEmail && config.googlePrivateKey)
