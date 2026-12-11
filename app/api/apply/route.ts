import { NextRequest, NextResponse } from 'next/server'
import { decisionUrl } from '@/lib/automation/decisionLinks'
import { notifyEmail, receivedEmail, sendEmail } from '@/lib/automation/emails'
import { appendApplicant, STATUS } from '@/lib/automation/sheet'
import { clean, firstName, isEmail, nowCentral } from '@/lib/automation/text'

// What happens when someone submits the application form:
// 1. The application is checked and cleaned.
// 2. It is added to the Applicants Google Sheet (status: Applied).
// 3. Rafael gets an email with the answers and secure Accept / Reject buttons.
// 4. The applicant gets a short "received" email.
// A failure in one step is logged and does not stop the others.

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const fullName = clean(body.fullName, 120)
  const email = clean(body.email, 254).toLowerCase()
  if (!fullName || !isEmail(email)) {
    return NextResponse.json({ error: 'Please provide your name and a valid email.' }, { status: 400 })
  }

  const a = {
    phone: clean(body.phone, 40),
    experience: clean(body.experience, 200),
    profession: clean(body.profession),
    whyTrain: clean(body.whyTrain),
    whatYouBring: clean(body.whatYouBring),
    developGoals: clean(body.developGoals, 500),
    commitToTraining: clean(body.commitToTraining, 100),
    acceptChallenge: clean(body.acceptChallenge),
    willTravel: clean(body.willTravel, 100),
    understandCommunity: clean(body.understandCommunity, 100),
    source: [body.utm_source || 'direct', body.utm_medium || '—', body.utm_campaign || '—']
      .map((v) => clean(v, 100))
      .join(' / '),
  }
  const appliedOn = nowCentral()

  // 2. Applicant log
  let loggedToSheet = false
  try {
    loggedToSheet = await appendApplicant([
      appliedOn, fullName, email, a.phone, STATUS.applied, appliedOn, '',
      a.experience, a.profession, a.whyTrain, a.whatYouBring, a.developGoals,
      a.commitToTraining, a.acceptChallenge, a.willTravel, a.understandCommunity,
      a.source, '',
    ])
  } catch (err) {
    console.error('Sheet append failed:', err)
  }

  // 3. Notify Rafael
  try {
    await sendEmail(
      notifyEmail(
        [
          ['Name', fullName],
          ['Phone', a.phone],
          ['Email', email],
          ['Experience', a.experience],
          ["Profession / What they're building", a.profession],
          ['Why they want to train', a.whyTrain],
          ['What they bring', a.whatYouBring],
          ['Goals', a.developGoals],
          ['Can commit', a.commitToTraining],
          ['When someone they respected corrected them', a.acceptChallenge],
          ['Will travel', a.willTravel],
          ['Understands community', a.understandCommunity],
          ['Source', a.source],
        ],
        fullName,
        decisionUrl(fullName, email, 'accept'),
        decisionUrl(fullName, email, 'reject'),
        loggedToSheet,
      ),
    )
  } catch (err) {
    console.error('Notify email failed:', err)
  }

  // 4. "Received" reply to the applicant
  try {
    await sendEmail(receivedEmail(email, firstName(fullName)))
  } catch (err) {
    console.error('Received email failed:', err)
  }

  return NextResponse.json({ ok: true })
}
