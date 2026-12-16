import { MetadataRoute } from 'next'
import { getAllWritings } from '@/lib/writings'

const SITE = 'https://thekungfulegacy.com'

// Every public page Google should know about. The private journal (/vlog)
// and the Accept/Reject page (/decide) are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  const writings = getAllWritings()
  const newest = writings[0]?.date ? new Date(writings[0].date) : new Date()

  return [
    { url: SITE, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE}/writings`, lastModified: newest, changeFrequency: 'weekly', priority: 0.8 },
    ...writings.map((w) => ({
      url: `${SITE}/writings/${w.slug}`,
      lastModified: w.date ? new Date(w.date) : new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ]
}
