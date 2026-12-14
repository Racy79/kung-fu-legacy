# CLAUDE.md: Kung Fu Legacy

Read this first, every session. It is the short single source of truth. Details live in the files it points to.

## Who you work for
- **Sifu Rafael Gonzalez** (Chinese family name **Moy Don Xùn**), founder of **Kung Fu Legacy**, thekungfulegacy.com.
- Moy Yat lineage Wing Chun: Yip Man → Moy Yat → Thornton Williams / Moy Don → Rafael. Holds **Jui Pai**. 30+ years. Has completed a **ten-month ICF Level 2 accredited coach training program** (Líder Coach Profesional, 2026-12-14): it validates him as a mentor, never a separate service. Never write "ICF certified" (that means ACC/PCC).
- Teaches in a private home training hall in **Converse, TX** (San Antonio metro). Publish the city only, never the street address.
- He is learning AI automation and wants the business automated as far as possible. He has final say; you are the orchestrator ("Jarvis").

## The current offer (see DECISIONS.md for the latest)
- Private Wing Chun apprenticeship, **by application only**. Positioning: "This is not a martial arts school."
- **Price: "Tuition is $1,500 a month"** (D-015). Never call it "annual" or "$18,000 a year" to students: students pay one month at a time by a payment link, with no autopay, no notice period and no other fees (D-025, keeps clear of the Texas Health Spa Act bond). Reviewed each January. Stripe still shows $1,000 until Rafael updates it.
- **The price is on the website as one quiet line only** (D-019): "Tuition is $1,500 a month. Admission is by application only." No comparisons, no justification. Agreement terms: `docs/agreement-terms.md`.
- **Format: one private class a week (44 guaranteed a year) plus a monthly group lab (12 a year).** 4–6 students to start, hard maximum 12 (D-013). Never state slot counts or schedules on the site beyond what is approved.
- Never state a price, format, slot count or schedule on the site or to clients until DECISIONS.md records it.

## How to work with Rafael
1. **Plain English, no jargon.** He is learning. Explain *why* behind each choice.
2. **One question at a time**, as clear as possible. Minimize his copy-paste and back-and-forth: do the work, bring him decisions and finished results to approve.
3. **Plan first.** Big work goes: plain-English proposal → `spec.md` → **his approval (Gate #1)** → build.
4. **Work on a branch.** Show the changes. **Nothing merges to `master` without his explicit approval (Gate #2).**
5. **Never deploy.** Rafael deploys himself in Easypanel.
6. Record every decision in `DECISIONS.md` (date / decision / reason / source).

## Hard rules
The full list is the **Rulebook**, `rules/rulebook.yaml`. Its hard rules are checked by code: run `npm run check` before every commit; GitHub runs it plus a build on every push (`.github/workflows/ci.yml`). At the end of a session, propose new rules from Rafael's feedback for his approval (the "Rule Keeper" job); add them only when he says yes.
- **Never invent** testimonials, credentials, lineage facts, numbers or quotes. In docs, mark gaps `[PLACEHOLDER]`.
- **No placeholder text in the site code, not even hidden or commented out.** A line goes on the site only when it is final; until then, park it in `docs/website-brief.md` ("Copy waiting on Rafael").
- **Never commit secrets** (.env, API keys, the Gmail app password, webhook secrets/URLs).
- **Never publish the home street address.** City only.
- **Keep the site's voice:** calm, serious, traditional, mentor-level. No hype, no sales-speak.
- **Reconcile, don't redo** the existing strategy. Mark outdated docs SUPERSEDED with a banner; **never delete** them.
- Don't touch Rafael's uncommitted work in the working tree unless he asks.

## Deploy facts
- Repo: https://github.com/Racy79/kung-fu-legacy, branch `master`. Local: `C:\Users\rafae\kung-fu-legacy`.
- Push to `master` → Easypanel on the Hostinger VPS → Rafael clicks Deploy. Domain at Namecheap.
- Easypanel routes to container **port 80**.
- `www.` 308-redirects to `https://thekungfulegacy.com` (`next.config.js`, commit 8378704).
- **Applications (live since 2026-12-10, D-006):** website form → `app/api/apply` → row in Google Sheet "Kung Fu Legacy — Applicants" + email to Rafael with signed Accept/Reject links → `/decide` confirm page → invitation/decline email + Sheet status. Code in `app/lib/automation/`. Email via Resend from `contact@thekungfulegacy.com` (D-009). Settings are Easypanel env vars (see `docs/automation/SETUP.md`). Google service account `kfl-site@kung-fu-legacy.iam.gserviceaccount.com`; its key file lives at `C:\Users\rafae\Keys\kung-fu-legacy\` (never in the repo). GoHighLevel, n8n and Make.com are not used.
- Test locally with `EMAIL_DRY_RUN=1` (emails print to the log instead of sending).
- **Apprentice experience (D-027, branch `claude/student-experience`, not merged yet):** private page `/sifu` (email sign-in link), enrollment + welcome letter + private `/welcome` page, voice practice notes (AI draft via OpenRouter, sent only when Rafael presses Send), lab invitations and reminders, milestone nudges in the 7 a.m. / Monday emails. Code: `app/sifu/`, `app/welcome/`, `app/lib/automation/apprentice*.ts`. Wording waits on Rafael: `docs/student-experience/copy-drafts.md`.
- Stack: Next.js, Tailwind, Framer Motion. Site copy lives in `app/components/*.tsx`; treat that as the truth for current copy.

## Which docs are current
| Status | Files |
|---|---|
| **Decisions (newest truth)** | `DECISIONS.md` |
| **Frozen foundation** (change only by new version) | `00_FOUNDATION/KFL-INSTITUTIONAL-BLUEPRINT.md` (v1.0), `00_FOUNDATION/CONSTITUTION/`, `00_FOUNDATION/INVISIBLE_CURRICULUM/` |
| **Current working strategy** (Execution Mode, July 2026) | `KFL-CURRENT-STATE-ASSESSMENT.md`, `KFL-ASSUMPTION-REGISTER.md`, `KFL-HORMOZI-SYNTHESIS.md`, `KFL-OFFER-ARCHITECTURE.md`, `KFL-REVENUE-ARCHITECTURE.md`, `KFL-CLIENT-ACQUISITION-ARCHITECTURE.md`, `KFL-APPLICANT-JOURNEY.md`, `KFL-FIRST-YEAR-MEMBER-JOURNEY.md` |
| **Proposal, not adopted** | `KFL-COMMERCIAL-OPERATING-MODEL.md` (format option a) |
| **Older, April 2026** (the Blueprint supersedes them; several are stale vs the live site) | `KFL-PROFESSIONAL-BRIEF.md`, `KFL-SITE-BRIEF.md/.txt`, `KFL-SITE-COPY.txt`, `KFL-WEBSITE-AUDIT.md`, `KFL-TRAFFIC-STRATEGY-90DAY.md`, `KFL-AUDIT-BRIEF.txt`, `PROJECT_NOTES.md`, `KFL-V1-BASELINE.md` (its "price hidden" rule is still in force, see D-004) |
| **Tools** | Applicant log: the Google Sheet (replaces `KFL-APPLICANT-TRACKER.md`) |
| **Automation** | `docs/automation/phase-1-proposal.md` (plan), `docs/automation/SETUP.md` (setup) |
| **Nexus / automation drafts** (not approved, build nothing yet) | `docs/nexus/spec.md`, `docs/nexus/business-blueprint.md`, `docs/nexus/business-model.md` (pricing NOT adopted) |
| **Session handoff** | `docs/HANDOFF-NEXUS-SESSION.md` |

## Waiting on Rafael's approval (don't start yet)
- Website gaps from the 2026-12-10 review (handoff §6) that need Rafael's input: testimonials, 30+ years / lineage wording, Moy Don Xùn meaning, nutrition, "Meet the Sifu" video, training-hall photos. (Converse now shown on the site: done.)
- (Phase 1 automation is DONE and live: application log, received email, Accept/Reject, call brief on Accept, 3-day reminders, Monday summary.)
- **Before the first paid student (D-024):** Rafael checks insurance, lawyer (agreement + waiver), city/HOA, business registration and tax set-aside: `docs/before-first-student-checklist.md`. Then Stripe: a $1,500 monthly payment link the student pays himself (no autopay, no separate assessment fee, D-025). Student agreement draft: `docs/student-agreement-draft.md`.
- Later automation (price, format and terms are now decided): contract → Stripe; video feedback; homework check-ins; waitlist nurture.
- The multi-model Nexus engine (`docs/nexus/spec.md`).
