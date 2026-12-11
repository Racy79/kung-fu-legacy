#!/usr/bin/env node
// Checks the HARD rules in rules/rulebook.yaml against every file in the repo.
// Run: npm run check:rules   (GitHub runs it on every push; see .github/workflows/ci.yml)
//
// If a line is a genuine exception, add a comment on that line:
//   rules-ok: <rule-id> <why>
// Exceptions are visible in review, so they can't slip through unnoticed.

import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean)

// What counts as "the website": everything visitors (or applicants) can read.
const SITE = (f) =>
  (/^app\/.*\.(tsx?|css|mdx?)$/.test(f) || /^content\/.*\.mdx?$/.test(f) || /^public\/.*\.(html?|txt|json|xml|svg)$/.test(f)) &&
  !f.startsWith('app/lib/automation/config.ts')

const TEXT = /\.(tsx?|jsx?|mjs|cjs|json|ya?ml|md|mdx|txt|csv|css|html?|env.*|example|toml|ini|sh|ps1)$|^[^.]*$/i

const checks = [
  {
    id: 'no-price-on-site',
    applies: SITE,
    // The one approved price line (D-019). Any other wording still fails.
    allowExact: ['Tuition is $1,500 a month. Admission is by application only.'],
    patterns: [/\$\s?\d[\d,]*(\.\d\d)?(?!\})/, /\bper month\b/i, /\/\s?mo\b/i, /\ba month\b/i, /\bUSD\b/],
  },
  {
    id: 'no-placeholders-on-site',
    applies: SITE,
    patterns: [/\[?PLACEHOLDER\b/, /lorem ipsum/i, /\bTBD\b/, /\bTODO\b/, /\bFIXME\b/, /\[insert\b/i, /coming soon/i],
  },
  {
    id: 'no-street-address',
    applies: SITE,
    patterns: [
      /\b781\d\d\b/, // San Antonio / Converse ZIP codes
      /\b\d{2,6}\s+[A-Z][a-z]+(\s[A-Z][a-z]+)?\s+(St|Street|Dr|Drive|Ln|Lane|Rd|Road|Ave|Avenue|Blvd|Ct|Court|Trail|Trl|Pkwy|Cv|Cove|Loop|Path|Pass)\b\.?/,
    ],
  },
  {
    id: 'no-format-on-site',
    applies: SITE,
    patterns: [
      /\b(\d+|one|two|three|four|five|six|seven|eight|ten|twelve)\s+(apprentices|students|slots|spots|seats|places)\b/i,
      /\b(once|twice) (a|per) (week|month)\b/i,
      /\b\d+[- ]minute (session|class|lesson)s?\b/i,
      /\bgroup lab\b/i,
    ],
  },
  {
    id: 'no-secrets-in-repo',
    applies: (f) => TEXT.test(f.split('/').pop()) && f !== 'scripts/check-rules.mjs',
    patterns: [
      /-----BEGIN [A-Z ]*PRIVATE KEY-----(\\n|\s)*[A-Za-z0-9+/]{40,}/,
      /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}/, // Resend API key
      /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{20,}/, // Anthropic / OpenAI keys
      /\bAIza[0-9A-Za-z_-]{30,}/, // Google API key
      /\bgh[pousr]_[A-Za-z0-9]{30,}/, // GitHub token
      /\bsk_live_[A-Za-z0-9]{10,}/, // Stripe live key
      /\bwhsec_[A-Za-z0-9]{10,}/, // webhook signing secret
      /services\.leadconnectorhq\.com\/hooks\/[A-Za-z0-9]/,
      /hooks\.slack\.com\/services\//,
      /hook\.[a-z0-9]+\.make\.com\/[A-Za-z0-9]{10,}/, // Make.com webhook
      /\/webhook(-test)?\/[A-Za-z0-9-]{16,}/, // n8n webhook path
      /"private_key"\s*:\s*"-----BEGIN/,
    ],
  },
]

const problems = []

// Secret files must never be tracked at all.
for (const f of files) {
  const name = f.split('/').pop()
  if (/^\.env(\..+)?$/.test(name) && name !== '.env.example') problems.push(`${f}: no-secrets-in-repo: a .env file is committed`)
  if (/\.(pem|p12|key)$/.test(name)) problems.push(`${f}: no-secrets-in-repo: a key file is committed`)
}

for (const f of files) {
  const relevant = checks.filter((c) => c.applies(f))
  if (!relevant.length) continue
  let text
  try {
    text = readFileSync(f, 'utf8')
  } catch {
    continue
  }
  if (text.includes('\u0000')) continue // binary
  text.split(/\r?\n/).forEach((line, i) => {
    for (const c of relevant) {
      if (line.includes(`rules-ok: ${c.id}`)) continue
      if (c.allowExact?.includes(line.trim())) continue
      for (const p of c.patterns) {
        const m = line.match(p)
        if (m) {
          problems.push(`${f}:${i + 1}: ${c.id}: "${m[0]}"`)
          break
        }
      }
    }
  })
}

if (problems.length) {
  console.error(`Rulebook: ${problems.length} problem(s). See rules/rulebook.yaml for each rule.\n`)
  for (const p of problems) console.error('  ' + p)
  process.exit(1)
}
console.log(`Rulebook: all hard rules pass (${files.length} files checked).`)
