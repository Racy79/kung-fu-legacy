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

# APPENDIX A: spec.md (Nexus multi-model hub, DRAFT)

# NEXUS — Multi-Model Agent Hub · spec.md (v0.1, DRAFT, awaiting Human Gate #1)

## 1. Business Requirements

### Objective
One place where Claude, Gemini and GPT work together on a task. Claude is the
lead: it splits the work, picks the best model for each part, gives each agent
its model, and checks the results. Every message is visible to the human operator.

### User flow
1. The operator types a mission, for example "Build a landing page with a signup API".
2. Claude (the Orchestrator) breaks it into subtasks and writes a plan.
3. For each subtask Claude creates an agent with a role, a model and a one-line reason
   (for example "Frontend agent → Gemini: strongest at UI layout").
4. The operator approves the plan and the model assignments (Human Gate #1).
5. Agents work. They post results and questions to a shared **Room** that every
   agent and the operator can read. Agents can ask each other questions through the Room.
6. A Reviewer agent with no earlier context audits the output.
7. The operator approves the final result (Human Gate #2).

### Success metrics
- Each assignment states its model and the reason for the choice.
- 100% of agent messages are logged and can be replayed.
- The cost of each mission is shown per model.
- The operator can override any model choice before the work runs.
- A provider outage (for example GPT unavailable) falls back to another model and does not crash the mission.

## 2. Technical Design

### Architecture (hub and spoke with a shared Room)

```
            ┌───────────────── Operator (web dashboard / CLI) ─────────────────┐
            │                                                                  │
            ▼                                                                  │
   ┌──────────────────┐   spawn_agent(role, model, task)                       │
   │ ORCHESTRATOR     │──────────────┬──────────────┬───────────────┐          │
   │ Claude           │              ▼              ▼               ▼          │
   └────────┬─────────┘        Agent: UI      Agent: API      Agent: Reviewer   │
            │                  (Gemini)       (GPT/Codex)     (Claude, fresh)   │
            │                      │              │               │            │
            ▼                      ▼              ▼               ▼            │
   ┌───────────────────────────────────────────────────────────────────────┐  │
   │ THE ROOM: shared message bus (SQLite) - every post, reply and result  │──┘
   └───────────────────────────────────────────────────────────────────────┘
            │
            ▼
   MODEL GATEWAY (LiteLLM): one interface to Anthropic, Google and OpenAI,
   with retries, fallbacks and cost tracking
```

### Components
| Component | Tool | Why this tool |
|---|---|---|
| Language | Python 3.12+ | Every provider ships an official SDK for it. LiteLLM is also Python. |
| Model gateway | **LiteLLM** | One call format for all three providers, plus built-in fallbacks and cost logging. Adding a fourth model later is a one-line change. |
| Orchestrator | Claude via the Anthropic API, with tool use | Strongest at planning, routing and review. It acts by calling Nexus tools (below). |
| The Room | SQLite (later Postgres) | Zero setup and a durable log that persists across sessions. It also serves as cross-session memory. |
| Routing rules | `routing.yaml` | A plain file the operator can edit. It lists default model choices that Claude may override, with a stated reason. |
| Code isolation | `git worktree` per coding agent | Parallel agents never overwrite each other's files. |
| Dashboard | FastAPI + a simple web page (phase 2) | Shows the operator the live Room, the assignments, the costs and the approve buttons. |
| Tool access | MCP servers (GitHub, web search) | Any agent can use the same tools, whatever its model. |

### Orchestrator tools (what Claude can do)
- `spawn_agent(role, model, task, reason)`: creates an agent bound to a model.
- `post(room, message)` / `read_room(room, since)`: communication.
- `ask_agent(agent_id, question)`: sends a direct question to one agent, with the reply posted in the Room.
- `request_approval(summary)`: pauses for the human (Gate #1 or Gate #2).
- `finish(mission_id, summary)`: ends the mission.

### Default routing (`routing.yaml`)
```yaml
defaults:
  orchestration, architecture, spec, code_review: claude    # Claude Opus tier
  frontend, ui_ux, images, video, audio:          gemini    # latest Gemini Pro
  backend, api, database, tests:                  gpt       # latest GPT / Codex
fallbacks:
  gemini: [claude]
  gpt:    [claude]
rules:
  - Claude may override a default only with a written reason in the Room.
  - Reviewer is always a fresh Claude context (it never reviews its own work).
```
The exact model versions sit in one config file, so upgrading a model is a single-line edit.

### Data schema (SQLite)
- `missions(id, goal, status, created_at, cost_usd)`
- `agents(id, mission_id, role, model, reason, status, worktree_path)`
- `messages(id, mission_id, from_agent, to_agent NULL=everyone, body, tokens, cost_usd, created_at)`
- `approvals(id, mission_id, gate, summary, decision, decided_at)`

### Secrets
API keys for Anthropic, OpenAI and Google are read from environment variables and are
never stored in the repository.

## 3. Step-by-Step Task Checklist

**Phase A: Foundation (Claude builds, GPT-routed tasks marked ★)**
- [ ] A1. Create the repo skeleton, `CLAUDE.md` (your Master Nexus rules), `routing.yaml` and `.env.example`
- [ ] A2. Model gateway: one `call_model(model, messages, tools)` function via LiteLLM, with a smoke test hitting all 3 providers
- [ ] A3. ★ The Room: SQLite schema and post/read functions, with unit tests
- [ ] A4. Agent runner: an agent = role + model + system prompt + loop that reads and writes the Room
- [ ] A5. Orchestrator: Claude with the tools above, plus routing logic that respects `routing.yaml`
- [ ] A6. CLI: `nexus run "mission"` streams the Room to the terminal and asks for approvals

**Phase B: Safety and quality**
- [ ] B1. A git worktree per coding agent, merged only after review
- [ ] B2. Fresh-context Reviewer agent
- [ ] B3. GitHub Actions: lint, tests, security scan. No merge to `main` without CI passing and your approval.
- [ ] B4. Cost cap per mission (stops and asks you when it is exceeded)

**Phase C: Dashboard (Gemini-routed ☆)**
- [ ] C1. ★ FastAPI endpoints for missions, the Room and approvals
- [ ] C2. ☆ Web dashboard: live Room feed, agent cards showing model and reason, cost meter, approve buttons

**Phase D: First real mission**
- [ ] D1. Run a demo mission end-to-end and review the log together

## Open decisions for the operator
1. GitHub repo: name of a new repo, or an existing one?
2. API keys: do you have Anthropic, OpenAI and Google AI keys ready?
3. Monthly budget cap per mission (suggested default: $5).


---

# APPENDIX B: business-blueprint.md (DRAFT)

# NEXUS BUSINESS BLUEPRINT: Automated Mentorship & Coaching Company
(v0.1, DRAFT, awaiting Human Gate #1)

Works for martial arts mentorship, leadership coaching, sales training, or any
"expert teaches people for money" business.

---

## PART 1: What makes a mentorship business succeed

Every successful coaching business runs the same **5-stage flywheel**. When one
stage breaks, the whole business stalls.

```
   ┌──► 1. ATTRACT ──► 2. CONVERT ──► 3. DELIVER ──► 4. RESULTS ──► 5. EXPAND ──┐
   │    (be seen)      (get paid)     (teach)        (they win)     (refer/upgrade)
   └────────────────────────────── testimonials feed ATTRACT ◄──────────────────┘
```

| Stage | Question it answers | The number that proves it works |
|---|---|---|
| Attract | Do the right people know I exist? | Leads per week, cost per lead |
| Convert | Do they trust me enough to pay? | Call booked → client %, cost to get a client (CAC) |
| Deliver | Is the teaching great and consistent? | Session attendance %, program completion % |
| Results | Did their life actually change? | Client wins logged, NPS score, testimonials |
| Expand | Do they stay, upgrade and refer? | Retention %, lifetime value (LTV), referrals per client |

**The golden ratio:** a client's lifetime value (LTV) should be at least **3× what it cost to get them (CAC)**.

**The success rule:** *results sell the next client.* So the business is built
around making clients win, and around capturing proof that they won.

---

## PART 2: The departments needed to scale (9)

You (the founder/coach) stay human at the center. Agents automate everything *around* the coaching.

| # | Department | Outcome it owns (its ONE job) | Automation level |
|---|---|---|---|
| 0 | **Executive Office** (CEO agent) | The business hits its monthly goals | 70%: you set direction, the agent coordinates |
| 1 | **Marketing & Content** | Steady flow of qualified leads | 85% |
| 2 | **Sales & Enrollment** | Leads become paying clients | 60%: the AI qualifies and preps; a human closes high-ticket deals |
| 3 | **Curriculum & Product** | World-class programs and offers | 50%: your expertise, AI structures and produces it |
| 4 | **Delivery & Coaching Support** | Every session runs smoothly and clients practice between sessions | 60%: live coaching stays human |
| 5 | **Client Success & Community** | Clients get results, stay and refer | 75% |
| 6 | **Operations & Admin** | Scheduling, billing, onboarding and paperwork with no human touch | 95% |
| 7 | **Finance** | Profitable, cash-flow positive, taxes ready | 80%: an accountant reviews |
| 8 | **Data & Insights** | Everyone knows the numbers; problems are caught early | 95% |

**What stays human:**
- The coaching relationship itself, such as correcting a martial arts stance or building trust with a leader
- Final pricing decisions
- Closing big deals
- Anything legal or medical

---

## PART 3: The agent tree (roles → outcomes)

`[model]` is the default; Claude may reassign with a written reason.

```
YOU (Founder / Head Coach) ─── approves gates, sets rules
│
└── CEO Agent [Claude] ── plans the week, assigns work, reviews every department
    │
    ├── 1. CMO Agent [Claude]
    │   ├── Content Writer [GPT]: posts, emails, scripts in your voice
    │   ├── Visual & Video Producer [Gemini]: thumbnails, clips, carousels
    │   ├── SEO & Ads Analyst [GPT]: keywords, ad copy, A/B tests
    │   └── Lead Magnet Builder [Gemini]: free guides, quizzes, landing pages
    │
    ├── 2. Sales Director Agent [Claude]
    │   ├── Lead Qualifier [GPT]: scores leads, answers DMs 24/7
    │   ├── Follow-up Sequencer [GPT]: email/SMS nurture until booked
    │   └── Call Prep Analyst [Claude]: one-page brief on each prospect before your call
    │
    ├── 3. Head of Curriculum Agent [Claude]
    │   ├── Program Designer [Claude]: turns your knowledge into lessons
    │   ├── Course Media Producer [Gemini]: slides, diagrams, technique breakdowns from your videos
    │   └── Assessment Builder [GPT]: quizzes, belt/level tests, progress rubrics
    │
    ├── 4. Delivery Manager Agent [Claude]
    │   ├── Session Prep Assistant [GPT]: agenda and notes before each session
    │   ├── Video Feedback Analyst [Gemini]: reviews student practice videos and flags form issues for you
    │   └── Homework Coach [GPT]: daily practice reminders and check-ins
    │
    ├── 5. Client Success Agent [Claude]
    │   ├── Progress Tracker [GPT]: logs wins and spots clients going quiet (churn risk)
    │   ├── Community Moderator [GPT]: runs the group chat, challenges, events
    │   └── Testimonial Collector [Gemini]: captures wins as video/quote assets → sends to Marketing
    │
    ├── 6. Operations Agent [GPT]
    │   ├── Scheduler [GPT]: calendar, reminders, reschedules
    │   ├── Onboarding Bot [GPT]: contracts, welcome kit, intake forms
    │   └── Billing Clerk [GPT]: invoices, failed-payment recovery
    │
    ├── 7. Finance Agent [GPT]: P&L, cash forecast, expense categorizing
    │
    ├── 8. Data & Insights Agent [Claude]: weekly dashboard of the flywheel numbers + "what to fix"
    │
    └── Independent Reviewer [Claude, fresh context]: audits any department's output, never its own
```

**Why these models?**
- **Claude** runs judgment-heavy roles (strategy, managing others, reviewing).
- **Gemini** handles anything visual or video. A martial arts business has a lot of video.
- **GPT** handles high-volume structured work such as messages, data, billing and code.

### How agents avoid stepping on each other ("agent trees + isolation")
1. **Each department has its own lane:** its own folder and its own `git worktree`. A department can only write inside its lane.
2. **Departments talk only through the Room** (the shared message board). Marketing never edits Sales' files. It posts a request, and Sales does the work.
3. **Managers merge:** a worker's output goes up to its department head, then to the CEO agent, then through the Reviewer, then to you. Nothing lands on `main` without passing that chain.
4. **Agents only touch the files assigned to them.** If two agents need the same file, the CEO agent queues them so they take turns.

---

## PART 4: The Rules Platform ("the constitution that gets smarter")

You asked for a place where you give rules once, and the system remembers them
forever and gets better each session. This is the **Rulebook**.

### How it works
```
You say a rule ──► Rule Keeper agent writes it as code ──► saved to git (versioned)
                                                              │
   every agent, every session, every model ◄── loads only the rules for its scope
                                                              │
   end of each session: Rule Keeper proposes NEW rules it learned ──► you approve ──► saved
```

### Every rule is a structured record (not loose text)
```yaml
- id: R-014
  type: restriction        # restriction | desire | context
  strength: hard           # hard = enforced by code, soft = guidance in the prompt
  scope: sales             # global | department | single role
  rule: "Never offer a discount above 15% without founder approval."
  why:  "Protects premium positioning."
  added: 2026-12-10
  source: founder           # founder | learned (approved by founder)
```

### Three types of rules
| Type | Meaning | Example |
|---|---|---|
| **Restriction** | Never do this | "Never give medical or injury advice; refer to a doctor." |
| **Desire** | Aim for this | "Every post should sound like a calm sensei, not a hype bro." |
| **Context** | Know this | "Our flagship program is the 12-week Warrior Leadership course at $2,000." |

### The key idea: soft rules vs hard rules
- **Soft rules** are written into the agent's instructions. The agent *should* follow them, but it can slip.
- **Hard rules** are also written as **code checks** (guardrails) that run *before* an action happens. Example: a guardrail blocks any message containing a discount above 15%. The agent *cannot* break these.
- Rule of thumb: **anything that costs money, touches legal matters or reaches a client gets a hard rule.**

### Where it lives
- `rules/global.yaml`, `rules/sales.yaml`, `rules/marketing.yaml`, … (one per department)
- `CLAUDE.md` at the top (your Master Nexus prompt), read automatically by Claude Code
- Git history means you can see *when* and *why* every rule was added, and undo any of them

---

## PART 5: Build order (agent-tree style, each phase in its own worktree)

| Phase | What gets built | Why this order |
|---|---|---|
| **1. Engine** | Nexus core: model gateway, the Room, the Orchestrator (from `spec.md`) | Everything else runs on it |
| **2. Rulebook** | Rules registry, the Rule Keeper agent, hard-rule guardrails | Rules must exist *before* agents touch the business |
| **3. Money departments** | Ops (scheduling/billing), Sales (qualify/follow-up) | Fastest return on your time |
| **4. Growth departments** | Marketing, Client Success, Testimonials | Feeds the flywheel |
| **5. Product departments** | Curriculum, Delivery support, Video feedback | Scales your expertise |
| **6. Brain** | Data & Insights dashboard, Finance | Shows you what to fix each week |

Each phase: spec → your approval → build in isolated worktrees → fresh Reviewer → CI checks → your approval to merge.

---

## Open decisions for the founder
1. **Which business first?** Martial arts mentorship, leadership coaching, or sales training? (Start with ONE.)
2. **What already exists?** Do you have a website, a CRM, a calendar tool, a payment tool (Stripe?), social accounts? Agents plug into these.
3. **Your first 5 rules:** the things that must *never* happen, and the feel you *always* want.
4. **Repo, API keys, budget:** still needed from the last gate.


---

# APPENDIX C: business-model.md (DRAFT; prices conflict with repo docs, see section 5)

# KUNG FU LEGACY: Business Model Assessment & Pricing (v0.1, DRAFT)

## 1. The model as given
- Private instruction, **6 students maximum**
- **1 private class per week** per student (about 4 per month)
- **1 group lab per month** (all students together)
- A website already exists

**Your teaching load:** about 24 private hours + 1 lab per month, roughly 6–7 hours a week. That's a lifestyle-friendly schedule.

---

## 2. Assessment

### Strengths
| | Why it matters |
|---|---|
| **Scarcity is built in** | "6 students, ever" is a premium signal. Scarcity justifies high prices and a waitlist. |
| **The "Legacy" brand** | It sells *transmission of a lineage*, not "classes". People pay far more for identity and belonging than for exercise. |
| **The monthly lab** | It creates community and peer bonds, which cuts dropouts. It's also great for filming content. |
| **Low overhead** | No big gym is needed, so most revenue is profit. |

### Risks (honest)
| Risk | Impact | Fix |
|---|---|---|
| **Hard revenue ceiling** | Income = 6 × price, and it can never grow past that | Price as mentorship rather than as lessons, and add scalable layers (section 4) |
| **Each student = ~17% of revenue** | One dropout hurts a lot | Commitment terms (6/12-month), application process, waitlist ready to refill |
| **1 class/week is slow progress** | Students may plateau and quit | Practice support between sessions (video feedback, drills, check-ins). **This is where automation adds the most value.** |
| **Selling hours caps the price** | Market hourly rates are $40–$175 | Never quote an hourly rate. Sell a *program with an outcome*. |

### Verdict
**A strong premium foundation, but under-monetized if priced like lessons.** At market
hourly rates (around $150 × 24 hours) it caps near **$3,600/month**. Repositioned as a mentorship
program, the same 6 hours a week can reasonably earn **$5,000–$6,000/month**. A low-cost layer for
people who can't get a slot can add more without adding much coaching time.

---

## 3. Recommended pricing: "The Legacy Program" (application only)

**Model: a monthly retainer with a commitment, not pay-per-class.**

### What's included (the value stack)
| Item | Stand-alone value |
|---|---|
| 4 private sessions per month | ~$600 (4 × $150, top of the private-lesson market) |
| Monthly group lab | ~$100 |
| Video feedback between sessions (students send practice clips; you get an AI-prepared summary and reply) | ~$150 |
| Personal curriculum & progress map (forms, lineage history, level tests) | ~$100 |
| Lineage certificate / ranking ceremony | priceless (identity) |
| **Total value** | **~$950/month** |

### Price tiers
| Option | Price | Effective monthly | Who it's for |
|---|---|---|---|
| **Founding Disciple** (first 3 slots only, locked for life) | $650/mo, 6-month minimum | $650 | Fills the first slots fast and earns testimonials |
| **Standard** | $850/mo, 6-month minimum | $850 | Default |
| **Paid in full, 12 months** | $9,000 | $750 | Students who commit fully; gives you cash up front |
| **Application fee / assessment session** | $150, credited if accepted | | Filters out non-serious applicants, and you get paid for the first meeting |

### Revenue at full capacity (6 students)
- Founding phase (3 × $650 + 3 × $850): **$4,500/month (~$54k/year)**
- Full standard (6 × $850): **$5,100/month (~$61k/year)**
- For comparison, lesson pricing (6 × 4 × $150) comes to $3,600/month

---

### ⚠️ LOCAL ADJUSTMENT: Converse, TX (San Antonio metro)
Local private lessons run about **$60–$100/hour** (Universal City $60; San Antonio MMA $100),
which is below the national figures above. Adjusted recommendation:

| Option | Price | Effective monthly |
|---|---|---|
| Founding Disciple (first 3, locked for life) | $450/mo, 6-month minimum | $450 |
| **Standard** | **$595/mo**, 6-month minimum | $595 |
| Paid in full, 12 months | $6,500 | ~$540 |
| Assessment session | $100, credited if accepted | |

- Founding phase: 3 × $450 + 3 × $595 = **$3,135/month (~$37.6k/year)**
- Full standard: 6 × $595 = **$3,570/month (~$42.8k/year)**
- Local lesson pricing for comparison: 6 × 4 × $90 = $2,160/month

**Raise-the-price rule:** when the waitlist reaches 3 or more people, raise the Standard price by $50–$100 for
*new* students only. Scarcity lets the price climb toward the national range over 12–18 months.

**Escape the local price ceiling:** offer 1–2 of the 6 slots as **online private mentorship**
(Zoom + video feedback). Online, you compete nationally and can charge the national tier ($850/mo).

### ✅ FINAL PRICING (after credentials review)
Credentials: pure Moy Yat lineage (Ip Man → Moy Yat line), 30+ years, recognized across lineages,
Chinese family name, nutrition & fitness expertise, strong public speaker, private studio.
**Verdict: the price fits, and the original local price was too low.** Positioning: *a lineage
mentor who also covers nutrition and fitness*. Few local competitors can match that.

| Option | Price |
|---|---|
| Founding Disciple (first 3, locked for life) | **$495/mo**, 6-month minimum |
| **Standard (in person)** | **$695/mo**, 6-month minimum |
| Online private mentorship (1–2 slots) | **$895/mo** |
| Paid in full, 12 months (Standard) | $7,500 |
| Assessment session | $125, credited if accepted |

- Founding phase: 3 × $495 + 3 × $695 = **$3,570/month**
- Full standard: 6 × $695 = **$4,170/month (~$50k/year)**
- With 2 online slots: 4 × $695 + 2 × $895 = **$4,570/month (~$55k/year)**

**Required proof on the website** (the price only holds if it's visible):
lineage chart, certificates/photos, the meaning of your family name, a "Meet the Sifu" video,
the studio, testimonials.

**Home-studio checklist:** liability waiver, instructor liability insurance, check Converse
home-business rules, define parking/entry for students.

## 4. Scale beyond 6 slots without adding much coaching time

| Layer | Price idea | Your time | Role |
|---|---|---|---|
| **Legacy Circle** (online membership: technique library, monthly live Q&A, community) | $39–$79/mo | ~2 h/month | Holds the waitlist; fills private slots when one opens |
| **Lab drop-in for non-students** | $75 per lab | 0 extra (same lab) | Trial for future private students |
| **Seasonal intensive / seminar** (1 day, 15–20 people) | $150–$250/person | 1 day per quarter | Cash spike plus lead generation |
| **Online course** ("Foundations of [Your Style]") | $197–$497 one-time | Recorded once | Passive income; Gemini agents help produce it |

With 40 Circle members at $59 per month (about $2,360), plus one seminar each quarter, total monthly
revenue could plausibly reach **$7,000–$9,000** while private coaching stays at 6 slots.

---

## 5. How the Nexus departments apply here (the first agents to build)
| Priority | Agent | Job for Kung Fu Legacy |
|---|---|---|
| 1 | **Onboarding & Billing** [GPT] | Application form → assessment booking → contract → Stripe subscription |
| 2 | **Video Feedback Analyst** [Gemini] | Reviews student practice clips and drafts notes for you to approve |
| 3 | **Homework Coach** [GPT] | Weekly drill plans and check-ins between sessions |
| 4 | **Waitlist & Lead Nurture** [GPT] | Keeps future students warm until a slot opens |
| 5 | **Content Producer** [Gemini] | Turns lab footage into posts and reels |
| 6 | **Data & Insights** [Claude] | Monthly report: slots filled, churn risk, waitlist size, revenue |

---

## 6. Assumptions to confirm (these change the numbers)
1. **Location / city:** prices in big cities can run 20–40% above these.
2. **Credentials & lineage:** a documented lineage or titles support the top of the range.
3. **Income goal:** what monthly number would make this a success for you?
4. **Session length:** is it 60 or 90 minutes? (At 90 minutes, raise prices about 25%.)
5. **In person, online or both?**

### Market sources used
- ClassCard 2026 guide: private martial arts lessons $80–$175/hour
- Thumbtack / Lessons.com / Superprof: typical private kung fu $30–$150/hour
- Skool private coaching group: $7,800/year for a small private tier (high-ticket comparison)
- BJJ/MMA guide: premium academies $180–$275/month for *group* classes
