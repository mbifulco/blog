import type { MarkdownDocument } from '@data/content-types';
import type { MarkdownContentType } from '@lib/markdown-export/urls';
import { after } from 'next/server';
import { flushLogs } from '@server/logging/otel-logs';

import { getAllPosts, getPostBySlug } from '@lib/blog';
import { buildExportOptions } from '@lib/markdown-export/export-context';
import { renderMarkdownDocument } from '@lib/markdown-export/render-document';
import { toProjectExportDocument } from '@lib/markdown-export/render-projects';
import {
  canonicalUrlFor,
  isMarkdownContentType,
} from '@lib/markdown-export/urls';
import { getAllNewsletters, getNewsletterBySlug } from '@lib/newsletters';
import { hasLandingPage } from '@lib/project-types';
import { getProjectBySlug, getProjectsWithLandingPages } from '@lib/projects';

export const dynamic = 'force-static';

type RouteParams = {
  params: Promise<{ type: string; slug: string }>;
};

const loadProject = async (slug: string) => {
  const project = await getProjectBySlug(slug);
  return hasLandingPage(project) ? toProjectExportDocument(project) : null;
};

const loaders: Record<
  MarkdownContentType,
  (slug: string) => Promise<MarkdownDocument | null>
> = {
  posts: getPostBySlug,
  newsletter: getNewsletterBySlug,
  projects: loadProject,
};

const loadDocument = async (
  type: MarkdownContentType,
  slug: string
): Promise<MarkdownDocument | null> => {
  try {
    return await loaders[type](slug);
  } catch {
    return null;
  }
};

export const generateStaticParams = async () => {
  const [posts, newsletters, projects] = await Promise.all([
    getAllPosts(),
    getAllNewsletters(),
    getProjectsWithLandingPages(),
  ]);

  return [
    ...posts.map((post) => ({ type: 'posts', slug: post.slug })),
    ...newsletters.map((newsletter) => ({
      type: 'newsletter',
      slug: newsletter.slug,
    })),
    ...projects.map((project) => ({ type: 'projects', slug: project.slug })),
  ];
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { type, slug } = await params;

  if (!isMarkdownContentType(type)) {
    return new Response('Not found', { status: 404 });
  }

  const document = await loadDocument(type, slug);

  // Drafts are filtered out of generateStaticParams in production, but guard
  // here too so a direct hit on /md/... in dev behaves the same way.
  if (!document || document.frontmatter?.published === false) {
    return new Response('Not found', { status: 404 });
  }

  const canonicalUrl = canonicalUrlFor(type, slug);
  const content = await renderMarkdownDocument(
    document,
    // Related links are keyed by post slug, so a project sharing a slug with a
    // post would inherit that post's links.
    type === 'projects'
      ? { canonicalUrl }
      : await buildExportOptions(document, type, slug)
  );

  after(flushLogs);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      // Search engines cannot read the YAML `canonical` field, so point them at
      // the HTML page here. Without this these files read as duplicate content
      // competing with the pages they mirror.
      Link: `<${canonicalUrl}>; rel="canonical"`,
    },
  });
}
