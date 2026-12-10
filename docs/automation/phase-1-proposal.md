# Automation Phase 1: the basics (PROPOSAL, awaiting Rafael's approval)
Date: 2026-12-10 · Status: **not approved, nothing built yet**

## The goal in one sentence
When someone applies, everything up to "you two are sitting down to talk" should happen without Rafael typing anything except one click: Accept or Reject.

Payment, contracts and onboarding wait until price and format are decided (DECISIONS.md D-003, D-005).

## What already exists (found in the code on 2026-12-10)
| Step | What happens today | Built with |
|---|---|---|
| 1. Someone applies on the site | The site emails Rafael the application, with **Accept** and **Reject** buttons | Resend (email service), inside the website code |
| 2. Same moment | The application is also sent to **GoHighLevel** (a CRM/automation platform) | GoHighLevel webhook |
| 3. Rafael clicks Accept or Reject | The site tells GoHighLevel, which presumably sends the applicant an email | GoHighLevel webhook |
| Older, maybe unused | n8n workflows (auto-reply, accept/reject forms), a Make.com webhook, a Calendly link, a $1,000/mo Stripe link | n8n, Make.com, Calendly, Stripe |

**The problem:** the docs (PROJECT_NOTES.md) say n8n runs this; the code says GoHighLevel. Three automation tools are mentioned. We need **one** engine, or things break silently and nobody knows which one sent what.

## Problems to fix first (before adding anything)
1. **The Accept/Reject buttons can fire by themselves.** They're plain web links. Email security scanners (Gmail, Outlook) sometimes "click" links to check them, which could accept or reject someone without you. Also, anyone who guesses the link format could send an acceptance to any email address.
   *Fix:* the button opens a page with a "Confirm" button, and the link carries a secret code only the site knows.
2. **Applicant text goes into your email unfiltered.** Someone could put code into the form fields and it would land in your inbox.
   *Fix:* clean the text before building the email. Small and invisible to you.
3. **The automation addresses are written in the code**, which is on GitHub. They act like passwords.
   *Fix:* move them into Easypanel's environment settings (where the Resend key already lives).
4. **Unsaved change:** the "from" address was switched to `contact@thekungfulegacy.com` (site email and n8n files). That only works if that address is verified in Resend and set up in Gmail. If not, application emails stop arriving. **Not committed** until you confirm.

## Phase 1: the basic automations (in this order)
| # | Automation | What you'd see | Your time saved |
|---|---|---|---|
| 1 | **Applicant log** | Every application lands automatically in one list (status: Applied → Accepted/Rejected → Call booked → Decision). Replaces the blank KFL-APPLICANT-TRACKER. | No manual tracking |
| 2 | **Instant "received" reply** | The applicant gets a calm, on-voice confirmation within a minute. | Applicant isn't left wondering |
| 3 | **One-click Accept → booking link** | Accept sends the invitation with your booking link; the log updates. | No typing emails |
| 4 | **One-click Reject** | The respectful decline goes out; the log updates. | Same |
| 5 | **"Hasn't booked" nudge** | If an accepted applicant hasn't booked in 3 days, one gentle reminder. After that, it flags them to you. | No chasing |
| 6 | **Call reminder** | Reminder to the applicant 24 h before the call, and a one-page brief on him for you (his answers, summarized). | Walk in prepared |
| 7 | **Weekly summary** | Monday email: new applications, accepted, booked, waiting on you. | See everything at a glance |

All wording stays in the site's voice and gets your approval before it goes live.

**Applicant log Sheet (created 2026-12-10):** "Kung Fu Legacy — Applicants" in Rafael's Google Drive, tab "Applicants".
https://docs.google.com/spreadsheets/d/1JqmdvQgmkrRx7tdGV6PhsTZglG7GlzbpSkVz3soq4IA/edit
Columns A–R: Applied on · Name · Email · Phone · Status · Status updated · Call booked for · Experience · Profession / What they're building · Why they want to train · What they bring · Goals · Can commit · Ready to be led · Will travel · Understands community · Source · Notes.
The Sheet is private; the site will only get write access once Rafael shares it with the site's service address (one-time setup step).
(The older "n8n test leadst" Sheet was a learning exercise; not used.)

**Engine (2026-12-10):** GoHighLevel is no longer active, so the site's GHL calls currently do nothing. Recommended: build the automations into the website itself (no n8n, no GHL). Awaiting Rafael's go-ahead.

## Later phases (not now)
- Phase 2, once price and format are decided: agreement → payment → welcome/onboarding.
- Phase 3: between-session support (practice check-ins, video feedback).
- Phase 4: the Rulebook and the multi-model Nexus (`docs/nexus/`).

## Decision needed from Rafael (one at a time)
1. **Which engine?** GoHighLevel (already wired into the site, but monthly cost and it's yours to log into) or n8n (already running on your own server, free, and I can build and version the workflows here in the repo). *Before choosing: do you have an active GoHighLevel account, and is it actually sending the accept/reject emails today?*
2. Is `contact@thekungfulegacy.com` a working, verified email address?
3. Approve this Phase 1 list (or change the order).
