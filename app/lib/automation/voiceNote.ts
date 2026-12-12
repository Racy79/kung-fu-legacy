// Turns Rafael's spoken practice note into a written draft (spec Block 2).
//
// The recording goes to OpenRouter once, comes back as a transcript plus a
// draft, and is never stored anywhere. Rafael always sees the draft and must
// press Send himself; nothing here sends email.

import { config } from './config'

export interface VoiceDraft {
  transcript: string
  draft: string
}

const INSTRUCTIONS = `You help a Wing Chun teacher, Sifu Rafael Gonzalez, write a short note to his student after a private class.

The audio is Rafael speaking about the student's practice. Do two things:
1. "transcript": write down exactly what he said.
2. "draft": turn it into the body of a short note to the student, in Rafael's voice (first person, speaking to the student as "you"): calm, direct, serious and warm. Plain English, short paragraphs, no greeting and no sign-off (those are added later). End with the one thing to work on before the next class, as its own short paragraph.

Strict rules for the draft:
- Use ONLY what Rafael said. You may tidy, reorder and shorten. Never add advice, drills, corrections, praise, encouragement, technical terms or facts that he did not say.
- If he named more than one thing to work on, keep his priority; if he gave none, end with nothing extra.
- Keep Wing Chun terms exactly as he said them.
- No hype, no exclamation marks, no emojis.

Reply with JSON only: {"transcript": "...", "draft": "..."}`

/** `wavBase64` is a WAV recording (the page converts every phone's format to WAV). */
export async function draftFromAudio(wavBase64: string, studentFirstName: string): Promise<VoiceDraft> {
  if (!config.openrouterApiKey) throw new Error('OPENROUTER_API_KEY is not set on the server.')
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.openrouterApiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Kung Fu Legacy practice notes',
    },
    body: JSON.stringify({
      model: config.noteModel,
      temperature: 0.2,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: INSTRUCTIONS },
        {
          role: 'user',
          content: [
            { type: 'text', text: `The student's first name is ${studentFirstName}.` },
            { type: 'input_audio', input_audio: { data: wavBase64, format: 'wav' } },
          ],
        },
      ],
    }),
  })
  if (!res.ok) throw new Error(`The AI service answered ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  const raw = json.choices?.[0]?.message?.content ?? ''
  const match = raw.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('The AI service returned no draft.')
  const parsed = JSON.parse(match[0]) as Partial<VoiceDraft>
  return { transcript: String(parsed.transcript ?? '').trim(), draft: String(parsed.draft ?? '').trim() }
}
