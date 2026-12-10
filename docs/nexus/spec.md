# NEXUS — Multi-Model Agent Hub · spec.md (v0.1, DRAFT, awaiting Human Gate #1)

> **Status (2026-12-10): DRAFT, not approved.** Build nothing from this file until Rafael approves it. Source: the "Master Nexus" cloud session (`docs/HANDOFF-NEXUS-SESSION.md`).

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

