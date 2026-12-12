# Spec: the apprentice experience (Blocks 1–3)

**Status:** DRAFT, waiting for Rafael's approval (Gate #1). Nothing is built until he says yes.
**Date:** 2026-12-12 · **Branch:** `claude/student-experience`
**Built from:** `KFL-FIRST-YEAR-MEMBER-JOURNEY.md` (the five phases and the "Moments That Matters"), D-013 (weekly private class + monthly lab), D-025 (one month at a time), D-026 (two-hour lab).
**Not in this spec:** Block 4 (the monthly payment link and the waiting list). It touches Stripe and the agreement, so it waits until Rafael decides to start (D-024).

---

## The idea in one paragraph
Today the system stops the moment Rafael accepts an application. After that, everything depends on his memory. This spec adds three things:
1. A calm, personal experience for the apprentice from the day he's admitted: a welcome letter, a private welcome page, a note after every class, and a lab invitation every month.
2. A private page where Rafael runs it all from his phone in a minute or two.
3. Quiet reminders, so the "moments that matter" in the first year never slip.

**Rafael never has to remember a habit:** the system reminds him, and if he skips something, nothing breaks.

---

## Block 1: Admission and the first two weeks ("Threshold")

### What the apprentice experiences
1. **The welcome letter (email),** sent when Rafael enrolls him. It's in Rafael's voice: short, warm, serious, and an admission, not a receipt. It links to his private welcome page.
2. **His private welcome page** (a private link only he has; hidden from search engines):
   - A short letter from Rafael.
   - **His schedule:** his weekly class day and time, his first class date, and the next lab date.
   - **What to expect:** the weekly private class, and the monthly lab (about two hours: training, then tea and conversation).
   - **Before your first class:** what to wear, what to bring, when to arrive.
   - **The training hall:** etiquette and how to conduct himself.
   - **The lineage:** Yip Man → Moy Yat → Thornton Williams / Moy Don → Rafael, in Rafael's approved words.
   - **How to reach Rafael.**
3. **A reminder the day before his first class:** *"Tomorrow at 6:00 p.m. Here is what to bring."*

### What Rafael does
On his private page: **Enroll an apprentice.** He picks the person from his accepted applicants (or types name and email), sets the weekly class day and time and the first class date, then presses **Enroll**. Done.
- The page **won't allow a first class inside the 3-business-day cancellation window** (D-025). It shows the earliest allowed date.
- Until Block 4 exists, Rafael enrolls someone **after** the first month is paid and the agreement is signed.

### Reminders to Rafael (in his 7 a.m. email)
- *"First class tomorrow: [name], 6:00 p.m."*
- *"[name] starts next week. His welcome page is ready."*

---

## Block 2: Between classes ("one clear next thing")

### What the apprentice experiences
After a class, an email: **"Your practice this week"**: Rafael's words, in a calm, consistent frame, ending with the one thing to work on. Over months, these notes become his own record of his development.

### What Rafael does (voice first; Rafael asked for this, 2026-12-12)
On his private page: **Record a practice note.**
1. He picks the apprentice, taps **Record**, and talks for a minute, as he would to the student.
2. **Speech to text:** the recording becomes a transcript.
3. **AI draft:** an AI turns the transcript into a short, calm email in Rafael's voice, ending with the one thing to work on.
4. **Rafael sees the draft and must approve it.** He taps **Send**, or edits first. **Nothing is ever sent to a student without his tap.**

**Firm rules for the AI step:**
- **Only what Rafael said:** no added advice, drills, lineage facts or praise he didn't give. It may tidy, order and shorten; it may not invent. (Rulebook: never invent.)
- **The audio is deleted** once the transcript exists. Only the approved written note is kept, in the Practice notes tab.
- The transcript and draft go only to the AI service, never anywhere else. They include no student surname or contact details.

**Engine:** the OpenRouter account Rafael already has, through models that accept audio. The exact model is chosen and tested during the build; the cost is expected to be well under a cent per note (UNVERIFIED until tested). Rafael adds the OpenRouter key as an Easypanel setting (`OPENROUTER_API_KEY`), never in the code.

**Fallback:** if the AI step fails or Rafael prefers, he can type, or dictate with the phone keyboard's microphone, and send his own words as written.

### Reminders to Rafael
A gentle line in the 7 a.m. email if a class happened yesterday and no note was sent: *"No practice note yet for [name] after yesterday's class."* It's never repeated, never more than that one line.

---

## Block 3: The year ("moments that matter") and the monthly lab

### The monthly lab
- On his private page, Rafael sets **the next lab's date and time**, ideally a month or more ahead. Busy men protect dates they know early (council session #3).
- **Every active apprentice gets an invitation** right away. The lab is treated as a ritual, not a calendar entry.
- **Reminders to apprentices:** 7 days before and the day before.
- **Reminder to Rafael:** if, two weeks before month's end, no lab is set for next month: *"No lab date set for January yet."*

### Milestones: quiet nudges to Rafael (never shown to the apprentice)
From the First-Year Member Journey's "Moments That Matter":
| When | The 7 a.m. email says |
|---|---|
| After his first month | *"[name]: one month. Ask him what has landed so far."* |
| Month 3 | *"[name] is entering month three, the plateau. A word from you matters more than technique this month."* |
| Every 3 months | *"[name]: time for a development review."* |
| Month 6 | *"[name]: six months. Watch for the first time he helps someone newer."* |
| Month 12 | *"[name]: one year. The review this month can talk about direction, not just progress."* |

**Why month 3 matters most:** with month-to-month tuition (D-025), months 3 to 6 are where students quietly leave. The journey document calls it the "Friction" phase. One personal word at the right moment keeps the right people.

### Monday summary (already exists): a new "Apprentices" section
Who is active and how many months in, the next lab, practice notes sent last week, and milestones coming this week.

---

## Rafael's private page: how he gets in
- Address: **thekungfulegacy.com/sifu**. It's not linked anywhere, and search engines are told to ignore it.
- **No password to remember:** he presses "Email me a sign-in link". The link goes **only to Rafael's own email address**, works once, and expires in 30 minutes. His phone then stays signed in for 30 days.
- It uses the same kind of signed links as the Accept/Reject links (D-006).
- The Monday summary also carries a fresh sign-in link.

## Where the information lives
In the **same Google Sheet**, three new tabs (created automatically):
- **Apprentices:** name, email, phone, class day and time, first class date, status (active / paused / ended), months, next milestone.
- **Practice notes:** date, apprentice, the note.
- **Labs:** date, time, invitations sent.

Rafael can read or correct anything directly in the Sheet, as he does with applicants now.

He can **pause** an apprentice (medical pause, D-025) or **end** one. A paused or ended apprentice gets no emails, and milestone counting pauses too.

---

## Words that need Rafael (no placeholders on the site)
The site rule says no unfinished text goes into the code (D-007). So **before building**, I draft every piece of wording in `docs/student-experience/copy-drafts.md` and Rafael approves it. Only facts he gives me go in:
1. The welcome letter.
2. The welcome page: what to wear, what to bring, when to arrive, training-hall etiquette, the lineage wording.
3. The practice-note frame (the short opening and closing around his words).
4. The lab invitation and the two lab reminders.
5. The first-class reminder.

Rafael's nudges to himself (the milestone lines above) are internal and can be adjusted any time.

## One question for Rafael, answered before building
**The training hall's address.** The rule is never to publish the street address. New apprentices still need it.
- **My recommendation:** the system never stores or sends the address. The welcome page says *"I will send you the address personally"*, and Rafael texts it once.
- The alternative: the address goes into a private setting on the server and appears only on each apprentice's private page, never on the public site.

---

## How it's built and checked
- New code sits next to the existing automation (`app/lib/automation/`), using the same email sender, Sheet connection and 7 a.m. / Monday scheduler.
- Test mode first (`EMAIL_DRY_RUN=1`): I run the full flow locally, from enrolling a test apprentice through the welcome email, a practice note, a lab invite and the reminders, and show Rafael real screenshots.
- `npm run check` (Rulebook, typecheck) and the build must pass. Nothing merges without Rafael's OK (Gate #2), and he deploys as usual.
- **Settings Rafael adds in Easypanel:** `OPENROUTER_API_KEY` for the voice notes (Block 2). Plus the address setting, only if he picks that alternative.

## Also updated as part of this work
`KFL-FIRST-YEAR-MEMBER-JOURNEY.md` gets a banner noting that the format changed. It describes the old Saturday group session and the 45-minute weeknight sessions. The current format is a weekly private class plus a monthly lab (D-013, D-026), paid month to month (D-025). The document is reconciled, not deleted.
