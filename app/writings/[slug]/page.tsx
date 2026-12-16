import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getAllWritings, getWriting } from '@/lib/writings'

export function generateStaticParams() {
  return getAllWritings().map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const w = getWriting(slug)
  if (!w) return {}

  const url = `/writings/${w.slug}`
  return {
    title: `${w.title} | Kung Fu Legacy`,
    description: w.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: w.title,
      description: w.excerpt,
      url,
      siteName: 'Kung Fu Legacy',
      images: ['/images/hero.jpg'],
      type: 'article',
      publishedTime: w.date || undefined,
      authors: ['Sifu Rafael Gonzalez'],
    },
    twitter: {
      card: 'summary_large_image',
      title: w.title,
      description: w.excerpt,
      images: ['/images/hero.jpg'],
    },
  }
}

export default async function WritingPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const w = getWriting(slug)
  if (!w) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: w.title,
    description: w.excerpt,
    datePublished: w.date || undefined,
    url: `https://thekungfulegacy.com/writings/${w.slug}`,
    author: { '@type': 'Person', name: 'Rafael Gonzalez', jobTitle: 'Sifu' },
    publisher: { '@type': 'Organization', name: 'Kung Fu Legacy', url: 'https://thekungfulegacy.com' },
  }

  return (
    <main className="section-pad min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <article className="max-w-2xl mx-auto">
        <p className="kfl-support mb-2">{w.date}</p>
        <h1 className="heading-lg mb-10">{w.title}</h1>

        <div className="body prose-vlog">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{w.content}</ReactMarkdown>
        </div>
      </article>
    </main>
  )
}
