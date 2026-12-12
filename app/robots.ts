import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/vlog', '/sifu', '/welcome', '/decide'],
    },
    sitemap: 'https://thekungfulegacy.com/sitemap.xml',
  }
}
