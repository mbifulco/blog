import { after } from 'next/server';
import { flushLogs } from '@server/logging/otel-logs';

import { getAllPosts } from '@lib/blog';
import { getAllNewsletters } from '@lib/newsletters';
import { getTopTags } from '@lib/tags';
import { getAllWork } from '@lib/work';
import { kindLabel, workPath } from '@lib/work-types';
import { ATPROTO_DID, BASE_SITE_URL } from '@/config';

// Prerender at build time, like llms-full.txt and the .md twins. Rendering on
// demand re-read and re-parsed every MDX file on each request inside a
// serverless function. Request tracking is unaffected: it happens in the proxy.
export const dynamic = 'force-static';

export async function GET() {
  const posts = await getAllPosts();
  const newsletters = await getAllNewsletters();

  const work = await getAllWork();

  // Get recent posts (last 20)
  const recentPosts = posts.slice(0, 20);
  const recentNewsletters = newsletters.slice(0, 10);

  // Get popular tags by usage count (for topic organization)
  const popularTags = await getTopTags(15);

  const content = `# mikebifulco.com

> Mike Bifulco's personal site featuring articles on React, Next.js, startup building, developer advocacy, and software engineering. Mike is a developer advocate at ElevenLabs, startup founder, Y Combinator alum, and creator of the Tiny Improvements newsletter.

## About the Author

Mike Bifulco is a software engineer, startup founder, and developer advocate at ElevenLabs. He has previously worked at Stripe, Google, and Microsoft, and was co-founder and CTO of Craftwork (Y Combinator S23). He writes about building products, React/Next.js development, and startup life.

- [About Mike](${BASE_SITE_URL}/about): Full bio and background
- [Work around the web](${BASE_SITE_URL}/work): Articles, videos, talks, podcasts, and press published on other sites
- [Integrity & Values](${BASE_SITE_URL}/integrity): What Mike believes in
- [Projects](${BASE_SITE_URL}/projects): Side projects and products Mike builds
- [Tools I Love](${BASE_SITE_URL}/tools): The tools Mike uses and recommends (some links are affiliate links)

## Newsletter

- [Tiny Improvements Newsletter](${BASE_SITE_URL}/newsletter): Weekly newsletter on building better products and becoming a better developer. ${newsletters.length}+ issues published.

## Recent Articles

${recentPosts.map((post) => `- [${post.frontmatter.title}](${BASE_SITE_URL}/posts/${post.slug})${post.frontmatter.excerpt ? `: ${post.frontmatter.excerpt}` : ''}`).join('\n')}

## Recent Newsletter Issues

${recentNewsletters.map((newsletter) => `- [${newsletter.frontmatter.title}](${BASE_SITE_URL}/newsletter/${newsletter.slug})${newsletter.frontmatter.excerpt ? `: ${newsletter.frontmatter.excerpt}` : ''}`).join('\n')}

## Work Published Elsewhere

${work.map(({ slug, frontmatter }) => `- [${frontmatter.title}](${BASE_SITE_URL}${workPath(slug)}.md) (${kindLabel(frontmatter.kind)}, original at ${frontmatter.url}): ${frontmatter.excerpt}`).join('\n')}

## Topics

Browse articles by topic:

${popularTags.map(({ tag }) => `- [${tag}](${BASE_SITE_URL}/tags/${tag})`).join('\n')}

## Markdown Versions

Every article, newsletter issue, piece of work published elsewhere, and project with its own page is available as clean Markdown by appending \`.md\` to its URL. For example, ${BASE_SITE_URL}/posts/all-about-ch is also available at ${BASE_SITE_URL}/posts/all-about-ch.md. Prefer these over the HTML pages: they are the same content without navigation, styling, or markup to strip.

- [Full content dump](${BASE_SITE_URL}/llms-full.txt): every article, newsletter issue, and piece of work published elsewhere in a single Markdown file.

## Optional

Additional resources that can be skipped for shorter context:

- [llms-full.txt](${BASE_SITE_URL}/llms-full.txt): Complete Markdown corpus
- [All Tags](${BASE_SITE_URL}/tags): Complete list of all topics covered
- [Podcast](${BASE_SITE_URL}/podcast): Tiny Improvements podcast episodes
- [RSS Feed](${BASE_SITE_URL}/rss.xml): Subscribe via RSS
- [Sitemap](${BASE_SITE_URL}/sitemap.xml): Full site structure
- [AT Protocol Publication](${BASE_SITE_URL}/.well-known/site.standard.publication): standard.site publication (\`${ATPROTO_DID}\`) — posts and newsletters are also published as structured AT Protocol records for machine-readable access
`;

  after(flushLogs);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
