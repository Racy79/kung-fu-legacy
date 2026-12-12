# Automation Phase 1: one-time setup (Rafael)

About 20 minutes, once. Claude can't do these steps: they involve your logins and secret keys.

## What's already built (branch `claude/automation-phase1`)
When someone applies:
1. He's added to the **"Kung Fu Legacy — Applicants"** Sheet (status *Applied*).
2. You get an email with his answers and **Accept / Reject** buttons.
3. He gets a short "application received" email.

When you click Accept or Reject, a page opens and asks you to **Confirm**. Only then does he get the invitation (or the decline) and the Sheet updates. Email scanners can't trigger it, and nobody can fake the links.

The wording of all three applicant emails is in `app/lib/automation/emails.ts`, approved by Rafael on 2026-12-10 (D-008).

---

## Step 1: Create the Google "robot" that writes to the Sheet (~10 min)
1. Go to https://console.cloud.google.com, signed in with the Google account that owns the Sheet.
2. Top bar → project picker → **New project** → name it `kung-fu-legacy` → Create.
3. Search bar: **Google Sheets API** → **Enable**.
4. Search bar: **Service accounts** → **Create service account** → name `kfl-site` → Create and continue → Done (skip the optional steps).
5. Click the new service account → **Keys** tab → **Add key → Create new key → JSON** → Create. A `.json` file downloads.
   - This file is a password. **Don't email it, don't put it in the project folder.**
6. Copy the service account's email (looks like `kfl-site@kung-fu-legacy-xxxx.iam.gserviceaccount.com`).

## Step 2: Share the Sheet with the robot (1 min)
Open the Applicants Sheet → **Share** → paste the robot's email → **Editor** → untick "Notify" → Share.

## Step 3: Make a secret for the Accept/Reject links (1 min)
Run this in PowerShell and copy the long line it prints:
```powershell
-join ((1..48) | % { [char[]]'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' | Get-Random })
```

## Step 4: Add the settings in Easypanel (~5 min)
Easypanel → kung-fu-legacy service → **Environment** → add these lines → Save:

| Name | Value |
|---|---|
| `GOOGLE_SHEET_ID` | `1JqmdvQgmkrRx7tdGV6PhsTZglG7GlzbpSkVz3soq4IA` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | the robot's email from Step 1.6 |
| `GOOGLE_PRIVATE_KEY` | from the JSON file: the text after `"private_key": "`, starting `-----BEGIN PRIVATE KEY-----` and ending `-----END PRIVATE KEY-----\n`. Paste it on one line, keep the `\n`s, wrap it in double quotes. |
| `DECISION_SECRET` | the line from Step 3 |
| `BOOKING_URL` | your booking page (e.g. Calendly). Leave out to have the email say you'll reach out personally. |

`RESEND_API_KEY` is already there. Leave it.

**Optional, later:** `EMAIL_FROM`. Today emails go out from `notificaciones@kungfu.house` (the only address verified in Resend). To send from `contact@thekungfulegacy.com`, first verify the thekungfulegacy.com domain in Resend (Resend → Domains), then set `EMAIL_FROM=Kung Fu Legacy <contact@thekungfulegacy.com>`.

## Step 5: Go live and test (~3 min)
1. Tell Claude: "merge and push". Then click **Deploy** in Easypanel.
2. Submit a test application on the live site with your own second email address.
3. Check: a row in the Sheet, the notification in your Gmail, the "received" email in the test inbox.
4. Click **Accept → Confirm**. Check the invitation arrives and the Sheet says *Accepted*.
5. Delete the test row.

If anything doesn't arrive: Easypanel → kung-fu-legacy → **Logs**, and send Claude what it says.

## Your daily and Monday emails (automatic, nothing to set up, nothing to remember)

The website emails **you** (never applicants), San Antonio time:

- **The moment you click Accept:** a **call brief**: their phone and whole application on one page, ready for your call.
- **Every Monday, 8 a.m.:** summary: new applications this week, who is waiting on your decision, who you accepted this week.
- **7 a.m., only on days something needs you:**
  - anyone **waiting on your decision for 3 days**;
  - anyone **accepted 3 days ago**: "have you set up their call?" (sent once).

Optional: if you ever type a call date in the Sheet's "Call booked for" column (e.g. `12/15/2026 5pm`), you also get the brief again that morning, and the call shows in the Monday summary. Skipping it breaks nothing.

To switch these emails off, add `DIGESTS_OFF=1` in Easypanel → Environment and redeploy.

---

## The apprentice experience: one-time setup (after the wording is approved and merged)
What it is: `docs/student-experience/spec.md` (approved, D-027). Your private page is **thekungfulegacy.com/sifu**.

**One new setting in Easypanel** (kung-fu-legacy → Environment), then Deploy:
- `OPENROUTER_API_KEY`: your OpenRouter key (the same account the council uses). It's needed only for the voice practice notes. Without it, you can still type notes.

**Optional settings** (leave them out to use the defaults):
- `SIFU_EMAIL`: where your sign-in link goes. By default, the first `NOTIFY_EMAIL` address.
- `NOTE_AI_MODEL`: which AI writes the practice-note drafts. By default `google/gemini-3.8-flash`, tested 2026-12-12: about 8 seconds a note, and it kept to your words.

**Nothing to do in the Sheet:** the Apprentices, Practice notes and Labs tabs are created automatically the first time you open /sifu.

**First use:** open thekungfulegacy.com/sifu on your phone → "Email me a sign-in link" → open the email on the same phone → Sign in. You stay signed in for 30 days. Tip: add the page to your home screen.

**Testing on a computer** (nothing is sent, and the real Sheet isn't touched): set `EMAIL_DRY_RUN=1`, `APPRENTICE_STORE_FILE=<a scratch .json path>`, `DECISION_SECRET=<anything>`, `SITE_URL=http://localhost:3005`, and run `npx next dev -p 3005`. Emails, including the sign-in link, print to the terminal.
