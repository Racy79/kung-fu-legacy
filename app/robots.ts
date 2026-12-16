import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/vlog', '/decide', '/api/'],
    },
    sitemap: 'https://thekungfulegacy.com/sitemap.xml',
  }
}
