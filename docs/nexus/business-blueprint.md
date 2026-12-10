# NEXUS BUSINESS BLUEPRINT: Automated Mentorship & Coaching Company
(v0.1, DRAFT, awaiting Human Gate #1)

> **Status (2026-12-10): DRAFT, not approved.** Build nothing from this file until Rafael approves it. Source: the "Master Nexus" cloud session (`docs/HANDOFF-NEXUS-SESSION.md`).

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

