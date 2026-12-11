#!/usr/bin/env node
// THE COUNCIL MESSENGER
// Claude (the Chair, in Claude Code) uses this to put questions to the other
// AIs through OpenRouter. It only carries messages; the Chair decides who is
// asked what, and writes the verdict.
//
//   node scripts/council.mjs <request.json> <answers.json>
//
// request.json: { "system": "...", "asks": [ { "seat": "GPT", "model": "openai/...",
//                 "messages": [ { "role": "user", "content": "..." } ] } ] }
// All asks run at the same time. answers.json gets each seat's reply and cost.
//
// The key is read from C:\Users\rafae\Keys\openrouter.txt (or OPENROUTER_API_KEY)
// and is never printed, logged or saved anywhere else.

import { readFileSync, writeFileSync } from 'node:fs'

const KEY_FILE = 'C:/Users/rafae/Keys/openrouter.txt'
const MAX_COST_PER_RUN = 1.0 // dollars; refuse to continue past this

const key = ((process.env.OPENROUTER_API_KEY || readFileSync(KEY_FILE, 'utf8')).match(/sk-or-v1-[A-Za-z0-9]+/) || [''])[0]
if (!/^sk-or-/.test(key)) {
  console.error('No OpenRouter key found.')
  process.exit(1)
}

const [reqPath, outPath] = process.argv.slice(2)
if (!reqPath || !outPath) {
  console.error('Usage: node scripts/council.mjs <request.json> <answers.json>')
  process.exit(1)
}
const req = JSON.parse(readFileSync(reqPath, 'utf8'))

// Never send anything that looks like a secret to another company.
const SECRET = /sk-or-[\w-]+|sk-[\w-]{20,}|re_\w{8,}_\w{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g
const scrub = (s) => s.replace(SECRET, '[removed]')

async function ask({ seat, model, messages, max_tokens = 1200 }) {
  const started = Date.now()
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'X-Title': 'Kung Fu Legacy Council',
    },
    body: JSON.stringify({
      model,
      max_tokens,
      usage: { include: true },
      messages: [
        ...(req.system ? [{ role: 'system', content: scrub(req.system) }] : []),
        ...messages.map((m) => ({ ...m, content: scrub(m.content) })),
      ],
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) {
    return { seat, model, error: data.error?.message || `HTTP ${res.status}`, cost: 0 }
  }
  return {
    seat,
    model,
    text: data.choices?.[0]?.message?.content ?? '',
    cost: data.usage?.cost ?? 0,
    tokens: { in: data.usage?.prompt_tokens, out: data.usage?.completion_tokens },
    seconds: Math.round((Date.now() - started) / 1000),
  }
}

const answers = await Promise.all(req.asks.map(ask))
const total = answers.reduce((s, a) => s + (a.cost || 0), 0)
writeFileSync(outPath, JSON.stringify({ total_cost: total, answers }, null, 2))

for (const a of answers) {
  console.log(`${a.seat} (${a.model}): ${a.error ? 'ERROR ' + a.error : `${a.tokens.out} words-ish, $${a.cost.toFixed(4)}, ${a.seconds}s`}`)
}
console.log(`Run cost: $${total.toFixed(4)}`)
if (total > MAX_COST_PER_RUN) console.log('WARNING: this run cost more than the $1 cap. Stop and check with Rafael.')
