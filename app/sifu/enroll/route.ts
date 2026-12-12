import { NextRequest, NextResponse } from 'next/server'
import { addApprentice, APPRENTICE_STATUS, apprenticeStoreEnabled, readApprentices } from '@/lib/automation/apprentices'
import { centralNow } from '@/lib/automation/digest'
import { earliestFirstClass, isDay, longDay, weekdayOf } from '@/lib/automation/apprenticeCalendar'
import { sendEmail } from '@/lib/automation/emails'
import { welcomeEmail } from '@/lib/automation/apprenticeEmails'
import { readApplicants, STATUS } from '@/lib/automation/sheet'
import { isSignedIn, notSignedIn, sameOrigin, sifuPage } from '@/lib/automation/sifuPage'
import { welcomeUrl } from '@/lib/automation/signed'
import { clean, escapeHtml, isEmail, nowCentral } from '@/lib/automation/text'

// Enroll an apprentice: after his first month is paid and the agreement is signed.
// The weekly class day is the weekday of his first class.

interface Fields { applicant: string; name: string; email: string; phone: string; signed: string; first: string; time: string }

async function form(fields: Partial<Fields>, error = '') {
  const today = centralNow().day
  const signed = isDay(fields.signed || '') ? fields.signed! : today
  const earliest = earliestFirstClass(signed)

  let options = ''
  try {
    const taken = new Set((await readApprentices()).filter((a) => a.status !== APPRENTICE_STATUS.ended).map((a) => a.email.toLowerCase()))
    const accepted = (await readApplicants()).filter((a) => a.status === STATUS.accepted && a.email && !taken.has(a.email.toLowerCase()))
    options = accepted
      .map((a) => `<option value="${escapeHtml(JSON.stringify([a.name, a.email, a.phone]))}">${escapeHtml(a.name)}</option>`)
      .join('')
  } catch (err) {
    console.error('Reading accepted applicants failed:', err)
  }

  const v = (k: keyof Fields) => escapeHtml(fields[k] || '')
  return sifuPage(
    '/sifu/enroll',
    'Enroll an apprentice',
    `${error ? `<div class="warn">${escapeHtml(error)}</div>` : ''}
    <p class="muted">Enroll him once his first month is paid and the agreement is signed. He receives the welcome letter right away.</p>
    <form method="POST">
      ${options ? `<label>From your accepted applicants</label>
      <select name="applicant" id="pick"><option value="">Choose…</option>${options}</select>
      <p class="muted">Or type his details:</p>` : ''}
      <label>Full name</label><input name="name" id="name" value="${v('name')}" required>
      <label>Email</label><input name="email" id="email" type="email" value="${v('email')}" required>
      <label>Phone (optional)</label><input name="phone" id="phone" value="${v('phone')}">
      <label>Agreement signed on</label><input name="signed" id="signed" type="date" value="${escapeHtml(signed)}" required>
      <label>First class</label><input name="first" id="first" type="date" min="${earliest}" value="${v('first')}" required>
      <p class="muted" id="earliest">Earliest allowed: ${escapeHtml(longDay(earliest))}, after his three business days to cancel. He then trains every week on that same weekday.</p>
      <label>Class time</label><input name="time" type="time" value="${v('time') || '18:00'}" required>
      <p style="margin-top:22px"><button type="submit">Enroll and send the welcome letter</button></p>
    </form>
    <script>
      var pick=document.getElementById('pick');
      if(pick)pick.onchange=function(){if(!pick.value)return;var d=JSON.parse(pick.value);
        document.getElementById('name').value=d[0];document.getElementById('email').value=d[1];document.getElementById('phone').value=d[2]||'';};
      document.getElementById('signed').onchange=function(e){var s=e.target.value;if(!s)return;
        var d=new Date(s+'T00:00:00Z'),n=0;while(n<3){d.setUTCDate(d.getUTCDate()+1);var w=d.getUTCDay();if(w!==0&&w!==6)n++;}
        d.setUTCDate(d.getUTCDate()+1);var iso=d.toISOString().slice(0,10);document.getElementById('first').min=iso;
        document.getElementById('earliest').textContent='Earliest allowed: '+iso+', after his three business days to cancel.';};
    </script>`,
  )
}

export async function GET(req: NextRequest) {
  if (!isSignedIn(req)) return notSignedIn(req)
  if (!apprenticeStoreEnabled()) return sifuPage('/sifu/enroll', 'Enroll an apprentice', '<div class="warn">The Google Sheet is not connected on the server.</div>')
  return form({})
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 })
  if (!isSignedIn(req)) return notSignedIn(req)
  const f = await req.formData()
  const fields: Fields = {
    applicant: '',
    name: clean(f.get('name'), 120),
    email: clean(f.get('email'), 254).toLowerCase(),
    phone: clean(f.get('phone'), 40),
    signed: clean(f.get('signed'), 10),
    first: clean(f.get('first'), 10),
    time: clean(f.get('time'), 5),
  }

  if (!fields.name || !isEmail(fields.email)) return form(fields, 'Please give his full name and a valid email.')
  if (!isDay(fields.signed) || !isDay(fields.first) || !/^\d{2}:\d{2}$/.test(fields.time)) return form(fields, 'Please fill in the dates and the time.')
  const earliest = earliestFirstClass(fields.signed)
  if (fields.first < earliest) {
    return form(fields, `The first class can be ${longDay(earliest)} at the earliest: his three business days to cancel must pass first.`)
  }
  const existing = (await readApprentices()).find((a) => a.email.toLowerCase() === fields.email && a.status !== APPRENTICE_STATUS.ended)
  if (existing) return form(fields, `${existing.name} is already enrolled.`)

  const a = await addApprentice({
    name: fields.name, email: fields.email, phone: fields.phone, status: APPRENTICE_STATUS.active,
    classDay: weekdayOf(fields.first), classTime: fields.time, firstClass: fields.first,
    agreementSigned: fields.signed, enrolledOn: nowCentral(), pausedSince: '', daysPaused: 0, notes: '',
  })

  const page = welcomeUrl(a.id)
  let emailNote = ''
  if (!page) emailNote = '<div class="warn">No welcome letter sent: DECISION_SECRET is not set on the server.</div>'
  else {
    try {
      await sendEmail(welcomeEmail(a, page))
      emailNote = `<div class="ok">${escapeHtml(a.name)} is enrolled. The welcome letter is on its way to ${escapeHtml(a.email)}.</div>`
    } catch (err) {
      console.error('Welcome email failed:', err)
      emailNote = '<div class="warn">He is enrolled, but the welcome letter could not be sent. Please try again later or send him his page link yourself.</div>'
    }
  }
  return sifuPage(
    '/sifu/enroll',
    'Enrolled',
    `${emailNote}
     <p>First class: <strong>${escapeHtml(longDay(a.firstClass))}</strong>. Then every ${escapeHtml(a.classDay)}.</p>
     ${page ? `<p><a href="${escapeHtml(page)}" target="_blank" rel="noopener">See his welcome page</a></p>` : ''}
     <p class="muted">Remember to text him the training hall's address.</p>
     <p><a href="/sifu">Back to apprentices</a></p>`,
  )
}
