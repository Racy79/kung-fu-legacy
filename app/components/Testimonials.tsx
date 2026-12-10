'use client'

import { motion } from 'framer-motion'

// ─────────────────────────────────────────────────────────────────────────────
// FROM STUDENTS — PLACEHOLDER SCAFFOLD
// Real quotes only. Never invent or polish a quote.
// Set SHOW_TESTIMONIALS to true only once all three cards hold real quotes;
// until then the placeholders never appear on the live site.
// ─────────────────────────────────────────────────────────────────────────────

const SHOW_TESTIMONIALS = false

const testimonials = [
  {
    // TODO (Rafael): real student quote, 1–3 sentences, in their own words.
    quote: '[TODO: student quote]',
    // TODO: first name or initials only, e.g. 'M.R.' or 'David'
    name: '[TODO: name]',
    // TODO: one short descriptor, e.g. 'Apprentice since 2026'. Leave out profession if they prefer privacy.
    descriptor: '[TODO: descriptor]',
  },
  {
    // TODO (Rafael): real student quote
    quote: '[TODO: student quote]',
    name: '[TODO: name]',
    descriptor: '[TODO: descriptor]',
  },
  {
    // TODO (Rafael): real student quote
    quote: '[TODO: student quote]',
    name: '[TODO: name]',
    descriptor: '[TODO: descriptor]',
  },
]

// ─────────────────────────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: 'easeOut' } },
}

const stagger = {
  show: { transition: { staggerChildren: 0.2 } },
}

export default function Testimonials() {
  if (!SHOW_TESTIMONIALS) return null

  return (
    <section className="section-pad bg-espresso/15">
      <motion.div
        className="max-w-5xl mx-auto"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.p variants={fadeUp} className="label mb-14">
          From Students
        </motion.p>

        <div className="w-px h-12 bg-gold/30 mb-14" />

        <motion.div variants={stagger} className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              className="flex flex-col justify-between border border-gold/20 bg-matte-black/40 p-8"
            >
              {/* Quote */}
              <p className="kfl-pullquote text-bone/80 mb-10">
                {t.quote}
              </p>

              {/* Attribution */}
              <div className="flex items-center gap-4">
                <div className="w-5 h-px bg-gold/40 flex-shrink-0" />
                <p className="label text-bone/40">
                  {t.name}
                  {t.descriptor && (
                    <span className="text-bone/25"> &nbsp;·&nbsp; {t.descriptor}</span>
                  )}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="w-px h-12 bg-gold/30 mt-14" />

      </motion.div>
    </section>
  )
}
