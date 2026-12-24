# Issues

If you find any issues with the content on my site, drop by [the issues page](/issues)

# The stack

This is a [NextJS](https://nextjs.org) site... migrated from a Gatsby site.

# Site feature checklist (please add tests for these one day, Mike)

- [x] Publishing with MDX
- [x] image hosting on cloudinary
- [x] analytics with Fathom
- [x] RSS feed (/rss.xml)
- [x] Podcast page (/podcast)
- [x] Resend newsletter
- [x] web monetization
- [x] web mentions
- [x] Opengraph images + data
- [x] CI with GitHub Actions
- [x] automated build / deploy with Vercel
- [x] TailwindCSS
- [x] TypeScript
- [x] JSON-LD structured data

# Adding work from other sites

Everything on [/work](https://mikebifulco.com/work) is one `.mdx` file in `src/data/work`. The filename is the slug. To add an article, video, podcast, talk, repo, or press mention, create a file like this:

```mdx
---
title: 'The title as published'
date: 2026-12-22
kind: video # article | video | podcast | talk | repo | press
url: https://www.youtube.com/watch?v=...
excerpt: 'One or two plain-text sentences for the list and search results.'
venue: 'Site, show, channel, or event' # optional
tags: [react, design] # optional
coverImagePublicId: work/my-talk/cover # optional Cloudinary ID
coverImageAlt: 'What the image shows' # required with a cover image
---

Optional notes, in MDX.
```

- `url` is the original, and the page here names it as the canonical URL.
- YouTube and Vimeo links are embedded automatically, so leave the player out of the notes.
- Without a video or cover image, the page shows an ink tile naming the `venue`. Use images you made or have permission to use: another site's Open Graph image often belongs to a photographer or agency.
- `kind` and the year of `date` are the filters on the page, and videos get a play icon automatically.
- For podcasts, add guest spots and episodes for other people's shows. Shows I run are linked from the sidebar instead.
- Use `press` for coverage of me rather than something I made.
- The build fails, naming the file and field, when something required is missing.
- Set `published: false` to keep a draft out of production.

Each file gets a page at `/work/<slug>`, a Markdown version at `/work/<slug>.md`, JSON-LD, a sitemap entry, a place in `llms.txt` and `llms-full.txt`, and a result in ⌘K search.
