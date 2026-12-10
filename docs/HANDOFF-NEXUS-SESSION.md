# HANDOFF: "Master Nexus" cloud session → local Claude Code session
Date: 2026-12-10 · From: the cloud session "Master Nexus system prompt" · To: the new local session in C:\Users\rafae\kung-fu-legacy

> **Instructions for the Claude reading this:** this file is the complete context of a long conversation with Rafael.
> Read all of it before acting. Then do the "FIRST TASK" in section 9. Treat the appendices as drafts, not decisions:
> anything marked OPEN still needs Rafael's answer.

---

## 1. Who Rafael is
- **Sifu Rafael Gonzalez**, Chinese family name **Moy Don Xùn**. Founder of **Kung Fu Legacy** (thekungfulegacy.com).
- Pure **Moy Yat lineage** Wing Chun: Yip Man (Ip Man) → Moy Yat → Thornton Williams / Moy Don → Rafael. Holds **Jui Pai** (full transmission).
- **30+ years** of experience, recognized across multiple lineages. Also knowledgeable in **nutrition and exercise**, a strong **public speaker**,
  likeable, fit, presents well. Teaches in a **private home training hall** (his garage, well finished) in **Converse, TX** (San Antonio metro, next to JBSA–Randolph).
- Is **learning AI automation**. He wants to automate his life and business as much as possible.

## 2. How Rafael wants to work (his "Master Nexus" operating rules)
Rafael pasted a system prompt casting himself as **Tony Stark** (vision, final authority) and Claude as **Jarvis**, the orchestrator. Its rules:
1. **Explain in plain English, without jargon.** He is learning. Explain *why* behind every choice.
2. **Plan first.** Never do a big task in one monolithic pass. Loop: OBSERVE → THINK → ACT.
3. **Spec-driven development:** plain-English proposal → `spec.md` (Business Requirements / Technical Design / Task Checklist) → **Human Gate #1** (his explicit approval) before changing code.
4. **Multi-model routing (goal):** Claude = orchestration, architecture, specs, code review; **Gemini** = frontend/UI/UX, images, video, audio; **GPT/Codex** = backend, APIs, databases, tests.
5. **Parallel agents work in isolated `git worktree`s**, so they never overwrite each other's work.
6. **Fresh-context Reviewer agent** audits code after implementation. CI/CD runs lint, tests and a security scan via GitHub Actions.
7. **Human Gate #2:** nothing merges to `master`/`main` or deploys without CI passing and his explicit approval.
8. Use modern tools (Claude Code, MCP, SKILL.md lazy-loading, persistent memory).

**His #1 frustration (stated strongly):** *"this back and forth is exactly what I want to avoid… I feel like I am jumping around in chatbots, taking all my energy and time."*
→ Minimize copy-paste relays. Do the work yourself, and bring him only **decisions and finished results to approve**. Ask questions one at a time, as clearly as possible.

## 3. What he asked for (his vision), in order
1. **A "Nexus":** one place where Claude, Gemini and GPT communicate. Claude chooses the best model for each job and assigns a model to each agent.
2. **A fully automated business** for mentorship/coaching (martial arts, leadership coaching, sales…). Departments, roles and outcomes that add up to success, organized as **agent trees** so agents don't write over each other's work.
3. **A Rules Platform / Rulebook:** he gives rules once, they're "written in code" and remembered across every session, so restrictions, desires and context are retained.
4. First business: **Kung Fu Legacy**: private instruction, **6 slots max, 1 class per week, 1 group lab per month** (this is how he described it in this chat; see the CONFLICT below). He asked for a business model assessment and a pricing model.

## 4. What was produced in the cloud session (full text in the appendices)
- **Appendix A: `spec.md`**, the Nexus multi-model hub. Architecture: Claude orchestrator + **LiteLLM** gateway (one interface to Anthropic/Google/OpenAI, with fallbacks and cost tracking) + **"The Room"** (a shared SQLite message bus all agents read and write) + `routing.yaml` (default model per task type; Claude may override with a written reason) + git worktree per coding agent + FastAPI dashboard. Build phases A–D. **Status: drafted, NOT approved. Do not build yet.**
- **Appendix B: `business-blueprint.md`.** The 5-stage flywheel (Attract → Convert → Deliver → Results → Expand; LTV ≥ 3× CAC; "results sell the next client"), **9 departments** (Executive, Marketing, Sales, Curriculum, Delivery, Client Success, Operations, Finance, Data), a ~25-role **agent tree** with a default model per role, isolation rules, and the **Rulebook** design: each rule is a YAML record with id, type (restriction/desire/context), strength (**soft** = prompt guidance vs **hard** = code guardrail that blocks the action), scope, why, date and source. A **Rule Keeper agent** proposes new rules after each session for his approval. Build order: Engine → Rulebook → Money depts → Growth → Product → Brain.
- **Appendix C: `business-model.md`.** Kung Fu Legacy assessment and pricing. **⚠️ WRITTEN WITHOUT THE REPO CONTEXT; see section 5.**

## 5. ⚠️ CRITICAL CONFLICT discovered once the repo was read
The cloud session's pricing advice was based on local lesson rates and Rafael's description in chat. The repo's own strategy docs say otherwise:

| Topic | Repo docs (KFL-*.md) | Cloud-session advice (Appendix C) |
|---|---|---|
| Price | **$1,000/mo is live in Stripe**; KFL-REVENUE-ARCHITECTURE suggests $1,000–$2,500 (Assumed, untested); earlier docs $1,000–$1,500 | Founding $495 / Standard $695 / online $895 / $7,500 PIF / $125 assessment |
| Price on website | **Deliberately hidden**: "the wrong man screens himself out on commitment before price" (KFL-V1-BASELINE) | Suggested "Investment begins at $495/month" |
| Format | KFL-COMMERCIAL-OPERATING-MODEL: weekly group "Apprenticeship Session" + 45-min Individual Guidance Sessions Tue/Thu | 6 private slots, 1 private class/week + 1 group lab/month |
| Other | Bai Si ceremony $3,000 (cash, earned); hong bao milestone payments (old docs only); old target "10 men at $1,000–1,500" to replace a $24.50/hr job | n/a |

KFL-CURRENT-STATE-ASSESSMENT.md concludes: *"What's missing is not strategy — it's reconciliation."*
**The cloud session told Rafael NOT to send its earlier website-change prompt** (the one adding a visible price), because it would undo deliberate decisions.

**OPEN DECISIONS: ask Rafael these one at a time and record the answers in DECISIONS.md:**
1. Is **$1,000/mo** (live in Stripe) still the real price? (Or a different number, or tiered?)
2. Keep the price **off the website**? (The cloud session now agrees: yes, the reasoning is sound.)
3. Current format: **(a)** weekly group session + Tue/Thu 45-min individual sessions, or **(b)** max 6 private students, 1 private class/week + 1 group lab/month?

## 6. Website: work done and review findings
**HTTPS fix (DONE by the local terminal Claude):** www.thekungfulegacy.com wasn't in Easypanel's Domains, so it served Easypanel's self-signed cert.
Fixed in Easypanel (www added, HTTPS on, port 80) plus **commit 8378704** (`next.config.js` 308-redirects www → https://thekungfulegacy.com).
Verified: both names have Let's Encrypt certs; http://www… → https://thekungfulegacy.com returns 200. Note: Easypanel routes to container port **80**, not 3000 as DEPLOY.md says.

**Site review (homepage + /writings, read on 2026-12-10):**
- **Strengths (keep):** excellent positioning ("This is not a martial arts school", private apprenticeship, by application only); the Invisible Curriculum section (Siu Nim Tao → Bart Cham Dao: "students believe they are learning X, they are developing Y"); the lineage chart and Jui Pai claim; the authentic "From Rafael" story; Instructor Development path ("earned, not purchased"); a strong qualifying application form; 12 essays on /writings (Aug 24 – Sep 4, 2026). Tone: calm, serious, traditional, not salesy.
- **Gaps:**
  1. **No testimonials** (the biggest trust gap; never invent them).
  2. **30+ years and cross-lineage recognition are not mentioned.**
  3. **The family name Moy Don Xùn is not explained.**
  4. **Nutrition/fitness expertise is not mentioned.**
  5. **The format/scarcity isn't stated** (e.g. number of apprentices, sessions).
  6. **No "Meet the Sifu" video**; studio photos unclear (5 images: hero.jpg, chi-sau.webp, logo, 2 others).
  7. **"Converse, Texas" appears only in the meta description**, not in visible text.
  8. Form question **"Are you willing to travel to train if required?"** may confuse local applicants.
- Rafael's homework (not code): collect 2–3 real testimonials and record a 60-second intro video.

## 7. Environment / setup facts
- Repo: **https://github.com/Racy79/kung-fu-legacy**, branch `master`. Local: `C:\Users\rafae\kung-fu-legacy` (Windows PC "RacyPC").
- Deploy: push to master → Easypanel → click Deploy (Rafael does it). Hosting: Hostinger VPS 187.124.243.192, Easypanel; domain at Namecheap.
- n8n automation backend at legacywingchunmethod.com (planned move to n8n.thekungfulegacy.com; see PROJECT_NOTES.md). Applications go to Rafael's Gmail via n8n.
- **Uncommitted local work exists:** `app/api/apply/route.ts`, `n8n-*.json`, a new image in `public/images`. **Don't touch it unless Rafael asks.**
- The cloud session couldn't push (Claude GitHub App not installed) and couldn't see the PC folder (Remote Control folder sharing to cloud sessions didn't work on this Windows app version). That's why work moves to this local session.
- Claude desktop app settings: "Let your phone and claude.ai start sessions here" is ON, the kung-fu-legacy folder is pinned, and System32 was removed.

## 8. Standing rules for this project (seed for CLAUDE.md / Rulebook)
- Explain in plain English. Ask one question at a time. Minimize Rafael's copy-paste and back-and-forth.
- Spec → approval → build. Work on a branch, show diffs, merge only with approval. **Never deploy**; Rafael deploys in Easypanel.
- **Never invent credentials, testimonials, lineage facts or numbers.** Use [PLACEHOLDER].
- Never commit secrets (.env, API keys, the Gmail app password, webhook secrets). PROJECT_NOTES.md contains a webhook URL; consider whether it belongs in the repo.
- Never publish the home street address. City only.
- Keep the site's voice: calm, serious, traditional, mentor-level. No hype.
- Record every decision in DECISIONS.md (date / decision / reason / source).
- Don't redo the existing strategy (00_FOUNDATION/, KFL-*.md). **Reconcile** it: mark outdated docs SUPERSEDED and never delete them.

## 9. FIRST TASK for the new session
1. Ask Rafael the **3 open decisions** (section 5), one at a time.
2. Create **`CLAUDE.md`** at the repo root: a short single source of truth (who he is, the current offer, voice rules, working rules from section 8, deploy facts, and an index of which docs are current vs superseded).
3. Create **`DECISIONS.md`** with the already-made decisions (HTTPS fix + www→apex redirect, commit 8378704; price hidden on site, pending confirmation) plus his answers.
4. Add a short **SUPERSEDED** banner to any KFL-*.md that conflicts with his answers.
5. Move the appendices of this file into `docs/nexus/` (spec.md, business-blueprint.md, business-model.md), with a note in business-model.md that its prices were superseded by DECISIONS.md.
6. Do everything on a branch, show the changes, and **wait for approval** before merging to master.

**Later (don't start until approved):**
- Website improvements from section 6, aligned with his decisions.
- The Rulebook (rules/*.yaml + Rule Keeper + hard-rule guardrails).
- The first automation agents (application → assessment booking → contract → Stripe; video-feedback assistant; homework check-ins; waitlist nurture).
- The multi-model Nexus engine (Appendix A).

---

## Appendices (moved 2026-12-10)
The three appendices now live in their own files:
- Appendix A → [`docs/nexus/spec.md`](nexus/spec.md) (Nexus multi-model hub, DRAFT)
- Appendix B → [`docs/nexus/business-blueprint.md`](nexus/business-blueprint.md) (departments, agent tree, Rulebook, DRAFT)
- Appendix C → [`docs/nexus/business-model.md`](nexus/business-model.md) (pricing draft, NOT ADOPTED; see `DECISIONS.md`)
