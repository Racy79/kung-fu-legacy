// Every email an apprentice receives, in one place, plus the wording of his
// welcome page.
//
// ─── WORDING: DRAFTS FOR RAFAEL'S APPROVAL (D-027) ────────────────────────────
// All the wording below is listed in docs/student-experience/copy-drafts.md for
// Rafael to approve or change before this branch merges (Rulebook:
// emails-only-to-rafael-unless-approved). Facts only Rafael can give (what to
// wear and bring, training-hall etiquette) are left out until he gives them:
// a page section with no lines is simply not shown.
// ──────────────────────────────────────────────────────────────────────────────

import type { Apprentice } from './apprentices'
import { clock, longDay } from './apprenticeCalendar'
import { config } from './config'
import { firstName } from './text'

export interface Email {
  to: string[]
  subject: string
  text: string
}

const SIGNATURE = `Sifu Rafael Gonzalez
Kung Fu Legacy
thekungfulegacy.com`

const when = (day: string, time: string) => `${longDay(day)}, at ${clock(time)}`

// ── 1. Welcome letter, sent when Rafael enrolls him ──────────────────────────
export function welcomeEmail(a: Apprentice, pageUrl: string): Email {
  return {
    to: [a.email],
    subject: 'Your apprenticeship begins',
    text: `${firstName(a.name)},

You have been accepted as my apprentice.

What you are beginning is not a class. It is a path of learning and growth, taught one person at a time, within a living lineage.

Your first class is ${when(a.firstClass, a.classTime)} After that, we meet every ${a.classDay} at ${clock(a.classTime)}

Everything you need before you arrive is on your welcome page. It is yours alone; please keep the link private:

${pageUrl}

If anything is unclear, reply to this email.

${SIGNATURE}`,
  }
}

// ── 2. The day before his first class ────────────────────────────────────────
export function firstClassReminder(a: Apprentice, pageUrl: string): Email {
  return {
    to: [a.email],
    subject: 'Tomorrow: your first class',
    text: `${firstName(a.name)},

Your first class is tomorrow, ${when(a.firstClass, a.classTime)}

Your welcome page has what you need to prepare:

${pageUrl}

${SIGNATURE}`,
  }
}

// ── 3. After a class: Rafael's practice note, in his own words ───────────────
export function practiceNoteEmail(a: Apprentice, note: string): Email {
  return {
    to: [a.email],
    subject: 'Your practice this week',
    text: `${firstName(a.name)},

${note.trim()}

${SIGNATURE}`,
  }
}

// ── 4. The lab: invitation when Rafael sets the date, then two reminders ─────
export function labInvitation(a: Apprentice, day: string, time: string): Email {
  return {
    to: [a.email],
    subject: `The next lab: ${longDay(day)}`,
    text: `${firstName(a.name)},

The next lab is ${when(day, time)} It runs about two hours: training first, then tea and conversation.

This is where the apprentices train together. Please protect the date.

${SIGNATURE}`,
  }
}

export function labReminder(a: Apprentice, day: string, time: string, daysBefore: 1 | 7): Email {
  const lead = daysBefore === 1 ? `The lab is tomorrow, ${when(day, time)}` : `The lab is one week from today, ${when(day, time)}`
  return {
    to: [a.email],
    subject: daysBefore === 1 ? 'The lab is tomorrow' : 'The lab is next week',
    text: `${firstName(a.name)},

${lead}

${SIGNATURE}`,
  }
}

// ── 5. Sign-in link for Rafael's private page (to Rafael only) ───────────────
export function signInEmail(url: string): Email {
  return {
    to: [config.sifuEmail],
    subject: 'Your sign-in link',
    text: `Sign in to your Kung Fu Legacy page:

${url}

The link works once and expires in 30 minutes. If you didn't ask for it, ignore this email.`,
  }
}

// ── The welcome page ─────────────────────────────────────────────────────────
export const WELCOME_PAGE = {
  letter: [
    'You have been accepted as my apprentice.',
    'What you are beginning is not a class. It is a path of learning and growth, taught one person at a time, within a living lineage. It asks a great deal of you: attention, practice, humility. What you bring to it shapes what it gives back.',
    'This page has what you need before your first class. Keep it; you can return to it at any time.',
  ],
  howItWorks: [
    'Each week, a private class with me.',
    'Once each month, the lab: the apprentices train together for about two hours, training first, then tea and conversation.',
    'After each class, I send you a short note: the one thing to work on until we meet again.',
  ],
  // Rafael's answers, 2026-12-12.
  beforeFirstClass: [
    'Wear comfortable clothes suited to the weather. All black is preferred, if you have it.',
    'Bring water, and a towel if you sweat a lot.',
    'You are welcome to arrive about five minutes early.',
    'Come clean, in clean clothes. We train close to one another; out of consideration for others, mind any odors.',
  ],
  etiquette: [
    'Etiquette is part of the training. I will teach it to you as we go; these are the first things you will learn.',
    'Bow before entering the training hall.',
    'Before and after class, bow to me and to the pictures.',
    'Tea follows Chinese custom: the juniors and students serve Sifu first, then the elders. The elders, in turn, look after the students and juniors.',
  ],
  // Kung fu family terms, Rafael's list, 2026-12-12. A term with no meaning yet shows on its own.
  termsIntro: 'A kung fu family has its own words. You will learn them, and use them:',
  terms: [
    ['Sifu', 'your teacher'],
    ['Sigung', "your teacher's teacher"],
    ['Sihing', 'a senior classmate, your elder kung fu brother'],
    ['Sidai', 'a junior classmate, your younger kung fu brother'],
    ['Simo', "your teacher's wife"],
    ['Sito', ''],
    ['Si Bak', "your teacher's senior kung fu brother"],
    ['Sisuk', "your teacher's junior kung fu brother"],
  ] as [string, string][],
  address: 'The training hall is in my home in Converse. I will send you the address personally before your first class.',
  // Approved site copy (app/components/Legacy.tsx).
  lineageIntro: 'The instruction offered here comes through a direct lineage.',
  lineage: ['Yip Man (Ip Man)', 'Moy Yat', 'Thornton Williams (Moy Don)', 'Rafael Gonzalez (Moy Don Xùn)'],
  reach: 'If you have a question, reply to any of my emails.',
  // Council session 7: freedom to leave is the proof (draft for Rafael's approval).
  leaving: 'If you ever need to stop, tell me directly. You will be thanked for your time here, not pursued.',
}
