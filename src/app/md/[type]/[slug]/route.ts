import type { MarkdownDocument } from '@data/content-types';
import type { MarkdownExportOptions } from '@lib/markdown-export/types';
import type { MarkdownContentType } from '@lib/markdown-export/urls';
import { after } from 'next/server';
import { flushLogs } from '@server/logging/otel-logs';

import { getAllPosts, getPostBySlug } from '@lib/blog';
import { buildExportOptions } from '@lib/markdown-export/export-context';
import { renderMarkdownDocument } from '@lib/markdown-export/render-document';
import { toProjectExportDocument } from '@lib/markdown-export/render-projects';
import {
  toWorkExportDocument,
  workAttribution,
} from '@lib/markdown-export/render-work';
import {
  canonicalUrlFor,
  isMarkdownContentType,
} from '@lib/markdown-export/urls';
import { getAllNewsletters, getNewsletterBySlug } from '@lib/newsletters';
import { hasLandingPage } from '@lib/project-types';
import { getProjectBySlug, getProjectsWithLandingPages } from '@lib/projects';
import { getAllWork, getWorkBySlug } from '@lib/work';

export const dynamic = 'force-static';

type RouteParams = {
  params: Promise<{ type: string; slug: string }>;
};

const loadProject = async (slug: string) => {
  const project = await getProjectBySlug(slug);
  return hasLandingPage(project) ? toProjectExportDocument(project) : null;
};

type LoadedDocument = {
  document: MarkdownDocument;
  options: MarkdownExportOptions;
};

const loaders: Record<
  MarkdownContentType,
  (slug: string) => Promise<LoadedDocument | null>
> = {
  posts: async (slug) => {
    const document = await getPostBySlug(slug);
    return {
      document,
      options: await buildExportOptions(document, 'posts', slug),
    };
  },
  newsletter: async (slug) => {
    const document = await getNewsletterBySlug(slug);
    return {
      document,
      options: await buildExportOptions(document, 'newsletter', slug),
    };
  },
  // Related links are keyed by post slug, so projects and work sharing a slug
  // with a post would inherit that post's links. They get none.
  projects: async (slug) => {
    const document = await loadProject(slug);
    return (
      document && {
        document,
        options: { canonicalUrl: canonicalUrlFor('projects', slug) },
      }
    );
  },
  work: async (slug) => {
    const work = await getWorkBySlug(slug);
    return {
      document: toWorkExportDocument(work),
      options: {
        canonicalUrl: work.frontmatter.url,
        attribution: workAttribution(work),
      },
    };
  },
};

const loadDocument = async (
  type: MarkdownContentType,
  slug: string
): Promise<LoadedDocument | null> => {
  try {
    return await loaders[type](slug);
  } catch {
    return null;
  }
};

export const generateStaticParams = async () => {
  const [posts, newsletters, projects, work] = await Promise.all([
    getAllPosts(),
    getAllNewsletters(),
    getProjectsWithLandingPages(),
    getAllWork(),
  ]);

  return [
    ...posts.map((post) => ({ type: 'posts', slug: post.slug })),
    ...newsletters.map((newsletter) => ({
      type: 'newsletter',
      slug: newsletter.slug,
    })),
    ...projects.map((project) => ({ type: 'projects', slug: project.slug })),
    ...work.map((item) => ({ type: 'work', slug: item.slug })),
  ];
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { type, slug } = await params;

  if (!isMarkdownContentType(type)) {
    return new Response('Not found', { status: 404 });
  }

  const loaded = await loadDocument(type, slug);

  // Drafts are filtered out of generateStaticParams in production, but guard
  // here too so a direct hit on /md/... in dev behaves the same way.
  if (!loaded || loaded.document.frontmatter?.published === false) {
    return new Response('Not found', { status: 404 });
  }

  const { document, options } = loaded;
  const content = await renderMarkdownDocument(document, options);

  after(flushLogs);

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      // Search engines cannot read the YAML `canonical` field, so point them at
      // the canonical page here. Without this these files read as duplicate content
      // competing with the pages they mirror.
      Link: `<${options.canonicalUrl}>; rel="canonical"`,
    },
  });
}
