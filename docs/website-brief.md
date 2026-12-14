# Kung Fu Legacy: Website Brief

Saved 2026-12-09 so future sessions keep the context and the reasons behind each change.

> **⚠️ PARTLY SUPERSEDED (2026-12-10).** The "Model" and "Pricing (decided)" lines below, and gaps 1 (state the format) and 2 (show a price signal), are **not** in force.
> Per `DECISIONS.md`: price is OPEN (D-003), price stays **off** the website (D-004), format is OPEN (D-005).
> The rest of this brief (what works, the other gaps, the voice rules) still applies.

## Context: who this website is for and why we're changing it

Business: Kung Fu Legacy. Private Wing Chun apprenticeship in Converse, Texas (San Antonio area).
Instructor: Sifu Rafael Gonzalez (family name Moy Don Xùn), Moy Yat lineage, Jui Pai (full transmission).
Model: maximum 6 apprentices; one private session per week; one group lab per month;
training in a private home training hall.
Pricing (decided): Founding Disciple $495/mo (first 3 students, locked for life), Standard $695/mo,
6-month minimum, $7,500 paid in full for 12 months, $125 assessment session credited on enrollment.
Local private lessons cost $60–$100/hr, so we sell a mentorship/apprenticeship, not hourly lessons.
The website has to justify a premium price before the prospect ever speaks to Rafael.

## Site review: what works (keep it, don't water it down)

- The positioning is excellent: "This is not a martial arts school", by application only, the Invisible
  Curriculum, "Students believe they are learning X; they are developing Y". This is mentor-level copy.
  Keep the tone: calm, serious, traditional, not salesy or hype.
- The lineage chart and the "Jui Pai, full transmission" claim are strong trust signals.
- The application form's qualifying questions filter out non-serious applicants. Keep that.
- The 12 essays on the Writings page build authority and SEO.

## Site review: gaps, with the reason for each fix

1. NO FORMAT DESCRIBED. Visitors can't tell what they'd get. Stating "limited to 6 apprentices"
   makes the scarcity concrete and believable, and scarcity is what supports the premium price.
2. NO PRICE SIGNAL. Without one, people expecting $100/month will apply and waste assessment slots.
   "Investment begins at $495/month" filters them out before they apply, while the full pricing is
   kept for the conversation.
3. THE STRONGEST CREDENTIALS ARE MISSING. 30+ years, recognition across multiple lineages, and expertise
   in nutrition and fitness are not on the site. The family name Moy Don Xùn appears but isn't explained.
   In the Moy Yat tradition, a kung fu family name signals real belonging, which fits the "Legacy" brand.
   These are the proof points that justify the price over local competitors.
4. NO TESTIMONIALS. This is the biggest trust gap. A premium buyer wants to hear from other students.
   Build the section now with placeholders. Rafael will collect real quotes; NEVER invent them.
5. LOCATION IS ONLY IN THE META DESCRIPTION. "Converse, Texas" must be visible text for local trust
   and local SEO, and structured data helps Google show it. City only, never the home street address,
   because the studio is at Rafael's home.
6. ONE CONFUSING QUESTION. "Are you willing to travel to train if required?" can scare off local applicants
   and contradicts in-person training in Converse.
7. (Rafael's homework, not code) A 60-second "Meet the Sifu" video and 2–3 photos of the training hall
   are the strongest trust builders left. Leave a clearly marked spot for them.

## Tasks

Run git pull first, then show each change as a diff and wait for approval before committing.

1. Add a section "The Apprenticeship" after "Why Private Instruction" stating: limited to 6 apprentices;
   one private session weekly; monthly group lab; private training hall in Converse, Texas;
   "Investment begins at $495/month. Full details shared after application review."
2. In "From Rafael" and/or "Lineage", add: 30+ years of training, recognition across multiple lineages,
   and one sentence on the meaning of the family name Moy Don Xùn. Use [PLACEHOLDER] for any exact
   wording or fact you aren't sure of. Do NOT invent credentials, dates, teachers or titles.
3. Add one line about developing the whole practitioner: body, nutrition and mind.
4. Add a styled "Testimonials" section with 3 placeholder cards marked TODO. No fake quotes.
5. Put "Converse, Texas (San Antonio area)" in visible text, and add JSON-LD structured data
   (LocalBusiness / SportsActivityLocation) with the city, region and country only, no street address.
6. For the travel question in the form, ask Rafael whether to reword it ("Training takes place in person
   in Converse, TX. Can you attend weekly?") or remove it.
7. Add a commented placeholder spot for a "Meet the Sifu" video and studio photos.

## Rules

- Keep the existing voice and design. Match the current fonts, spacing and components.
- Do not touch the uncommitted app/api/apply/route.ts, the n8n-*.json files, or the new image in public/images.
- Do not redeploy. Rafael redeploys in Easypanel himself.
- Save this whole brief as docs/website-brief.md in the repo, so future sessions keep the context and the reasons.

## Implementation notes (2026-12-09)

- "Why Private Instruction" is `app/components/Integration.tsx`; the new section is
  `app/components/Apprenticeship.tsx`, placed right after it in `app/page.tsx`.
- JSON-LD already existed in `app/layout.tsx` (SportsActivityLocation, city/region/country only).
  Its exact GeoCoordinates were removed so no point near the home can be derived.
- Testimonials stay hidden (`SHOW_TESTIMONIALS = false` in `Testimonials.tsx`) until real quotes exist,
  so placeholder cards never show on the live site.
- Visible `[PLACEHOLDER: ...]` text in `Voice.tsx` and `Legacy.tsx` must be filled in before deploying.

## Copy waiting on Rafael (kept OUT of the site code until final)
Rule (Rafael, 2026-12-10): no placeholder text anywhere in the site code, not even hidden. A line goes in only when it is final.
- **Voice section, "From Rafael":** "I have spent more than thirty years in ___, and my training has been recognized across ___ lineages." Needs: the exact field (Wing Chun or martial arts) and which/how many lineages.
- **Legacy section, family name:** "Moy Don Xùn is his kung fu family name. In the Moy Yat tradition, a family name is given by one's Sifu and marks a student as belonging to the family, not only to the class." Needs: confirm the tradition sentence; what "Xùn" means and when it was given.
- **Coaching training (Rafael, 2026-12-14):** "He is a certified professional coach." (Rafael, 2026-12-14: only that he is certified. Accurate: certified by his school, Líder Coach Profesional. Never "ICF certified".) Training: Líder Coach Profesional, online "Carrera Level 2 ICF" (lidercoachprofesional.com), 10 months, including 3 months of ICF mentoring with PCC coaches; the program is ICF Level 2 accredited. He does not hold PCC or another ICF credential. Fact confirmed; placement (Voice or Legacy section) and final wording need Rafael's approval. Never "ICF certified" or "ICF credentialed": those mean the ACC/PCC credential, which he has not stated.
- **Testimonials:** 1–3 real student quotes (first name or initials, optional short descriptor).
