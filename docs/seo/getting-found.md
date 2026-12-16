# Getting found on Google, and tracking visitors

Plan for thekungfulegacy.com. Written 2026-12-16 (cloud session). Plain English.

## What I found on the live site (2026-12-16)

| Item | State |
|---|---|
| Google Search Console ownership tag | **On.** The verification tag is already in the site. |
| Address on Google | City only (Converse, TX) in the site's business data. Street address is never published. |
| **Visitor tracking (Google Analytics 4, Meta Pixel)** | **Off.** The code is ready, but no tracking IDs are set in Easypanel, so the live site sends nothing. You cannot see visitors yet. |
| **Essays (12 writings)** | **Hidden from Google by mistake.** Every essay told Google "the real version of me is the homepage", so Google would skip all of them. |
| Sitemap (the list of pages handed to Google) | Listed only the homepage. |

## What this branch fixes (`claude/seo-analytics`)

1. Each essay now tells Google its own address, so each can show up in search on its own.
2. The sitemap now lists the homepage, the Writings page and all 12 essays. It updates itself when a new essay is added.
3. Each essay carries "article" data (title, date, author: Sifu Rafael Gonzalez) that Google reads.
4. Each essay gets a proper preview card when shared on Facebook, LinkedIn, text messages and so on.
5. Google is told not to look at the private journal, the Accept/Reject page or the form's back end.

Already in place and kept as is. The site records three events once tracking is switched on:
- a click on any "apply" button (`apply_click`)
- an application sent (`generate_lead` in Google, `Lead` in Meta)
- how far people scroll (50% and 90%)

## Steps only Rafael can do (about 30 minutes, once)

1. **Google Analytics 4.**
   - At analytics.google.com, create a property named "Kung Fu Legacy" and add a Web data stream for `https://thekungfulegacy.com`.
   - Copy the **Measurement ID**, which looks like `G-XXXXXXXXXX`. It is not a secret.
2. **Meta Pixel (optional, for Instagram/Facebook ads later).**
   - In Meta Events Manager, create a Pixel and copy its number.
3. **Easypanel.**
   - Open app `kungfulegacy`, then Environment.
   - Add `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX`, and `NEXT_PUBLIC_META_PIXEL_ID=...` if you made a Pixel.
   - Save, then **Deploy**. Both values are read when the site is built, so they only take effect after a deploy.
4. **Search Console** (search.google.com/search-console).
   - Under Sitemaps, submit `sitemap.xml`.
   - Under URL inspection, request indexing for the homepage and `/writings`.
5. **Mark the application as the goal in GA4.**
   - In Admin, then Events, mark `generate_lead` as a **key event**.
   - The event appears in that list after the first real application.
6. **Google Business Profile** (business.google.com). This is the biggest local win for "Wing Chun San Antonio" searches.
   - Choose **service-area business** and **do not show the address**.
   - Service area: Converse, San Antonio, Cibolo, Live Oak, Selma.
   - Category: "Martial arts school". Add the website and photos of the training hall.
   - Google mails a postcard or makes a video call to verify.
7. **Bing** (bing.com/webmasters): "Import from Google Search Console". This takes one click and also covers DuckDuckGo and ChatGPT search.

## After that (ongoing, no cost)
- Publish a new essay now and then. Each one is a new door in from Google.
- After a few weeks, Search Console shows which searches find the site.
- GA4 shows which essays lead to applications.
