# DECISIONS.md

Every business and technical decision, newest at the bottom. Never edit an old entry: add a new one that replaces it and say which ID it replaces.
**Status:** DECIDED, OPEN (asked, not yet decided) or REPLACED.

| ID | Date | Decision | Status | Reason | Source |
|---|---|---|---|---|---|
| D-001 | 2026-12-09 | Add `www.thekungfulegacy.com` to Easypanel Domains (HTTPS on, port 80) so it gets a real Let's Encrypt certificate. | DECIDED | www was serving Easypanel's self-signed certificate, so visitors saw a security warning. | Local Claude Code session, done in Easypanel; verified both names have Let's Encrypt certs. |
| D-002 | 2026-12-09 | Redirect `www.` permanently (308) to `https://thekungfulegacy.com`. | DECIDED | One canonical address is better for search engines and avoids duplicate sites. | Commit 8378704 (`next.config.js`). |
| D-003 | 2026-12-10 | **Price: not decided.** It will be set once the automation and market research is done. Stripe's live $1,000/mo is not a confirmed decision, and the cloud session's $495/$695/$895 tiers (`docs/nexus/business-model.md`) are not adopted. | OPEN | Rafael wants the number to come from research, not from a guess. Matches Assumption Register A3/A8 (price is a hypothesis to test). | Rafael, in chat, 2026-12-10: to be determined once the automation and research is done. |
| D-004 | 2026-12-10 | **Keep the price off the website.** Price is discussed only after someone applies. | DECIDED | The wrong applicant should screen himself out on commitment, before price (KFL-V1-BASELINE). Showing a price would undo that deliberate choice. | Rafael, in chat, 2026-12-10. |
| D-005 | 2026-12-10 | **Format: not decided.** Options: (a) weekly group Apprenticeship Session plus 45-min Individual Guidance Sessions Tue/Thu (KFL-COMMERCIAL-OPERATING-MODEL), or (b) max 6 private students, 1 private class per week plus 1 group lab per month (cloud session). | OPEN | To be settled together with the price, after the research. | Rafael, in chat, 2026-12-10. |
| D-006 | 2026-12-10 | **Automation engine: build into the website itself** (Resend for email, a Google Sheet "Kung Fu Legacy — Applicants" as the applicant log). GoHighLevel is dropped and its calls removed from the code; n8n and Make.com are not used. | DECIDED | GoHighLevel is no longer active (so Accept/Reject were silently doing nothing), and n8n meant hands-on node wiring Rafael wants to avoid. One system, no extra servers, Claude builds and tests it. | Rafael, in chat, 2026-12-10 ("Yes, go"). |
| D-007 | 2026-12-10 | **Site copy rule:** no placeholder text in the site code, even hidden. Unfinished lines wait in `docs/website-brief.md`. | DECIDED | Placeholders look clumsy if someone finds them. | Rafael, in chat, 2026-12-10. |
