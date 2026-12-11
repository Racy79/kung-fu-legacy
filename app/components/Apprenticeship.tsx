'use client'

import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: 'easeOut' } },
}

const stagger = {
  show: { transition: { staggerChildren: 0.18 } },
}

// Format and price are OPEN (DECISIONS.md D-003, D-004, D-005).
// Do not add a slot count, schedule or price here until DECISIONS.md records them.
const format = [
  'Private instruction, by application only.',
  'A private training hall in Converse, Texas (San Antonio area).',
]

export default function Apprenticeship() {
  return (
    <section className="section-pad bg-espresso/10">
      <motion.div
        className="max-w-3xl mx-auto"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.p variants={fadeUp} className="label mb-14">
          The Apprenticeship
        </motion.p>

        <motion.h2 variants={fadeUp} className="heading-lg mb-8">
          A few apprentices.<br />One instructor.
        </motion.h2>

        <motion.p variants={fadeUp} className="body text-bone/70 mb-20">
          This is not a class schedule. It is a small number of people training under one instructor, for as long as the work requires.
        </motion.p>

        <motion.div variants={stagger} className="space-y-0 divide-y divide-bone/[0.06] mb-20">
          {format.map((item, i) => (
            <motion.div key={i} variants={fadeUp} className="flex gap-6 py-7">
              <div className="w-px bg-gold/25 flex-shrink-0" />
              <p className="kfl-pullquote--authority text-bone/80">{item}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.p variants={fadeUp} className="body text-bone/70 mb-20">
          The training addresses the whole practitioner: the body that carries the structure, the nutrition that sustains it, and the mind that directs it.
        </motion.p>

        {/* ── WHEN READY (Rafael): Training hall photos ──────────────────────────────
            2–3 photos of the training hall go here. Place files in
            public/images/ and uncomment, one block per photo.

        <motion.div
          variants={fadeUp}
          className="relative overflow-hidden mb-20"
          style={{ aspectRatio: '4/3' }}
        >
          <img
            src="/images/training-hall-1.jpg"
            alt="The Kung Fu Legacy training hall, Converse, Texas"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10" />
        </motion.div>
        ──────────────────────────────────────────────────────────────────── */}

        <motion.div variants={fadeUp} className="gold-line mb-10" />

        <motion.p variants={fadeUp} className="kfl-support">
          Full details shared after application review.
        </motion.p>
      </motion.div>
    </section>
  )
}
