import type { Series } from '@lib/series';
import type { MDXRemoteSerializeResult } from 'next-mdx-remote';

import { readingMinutes } from '@utils/readingTime';

/**
 * Represents a heading in MDX content with its hierarchy level,
 * display text, and URL-safe slug
 */
export type Heading = {
  level: number; // h1 = 1, h2 = 2, etc.
  text: string; // Display text
  slug: string; // URL-safe identifier
};

/**
 * Base properties that all content types share in their frontmatter
 */
export type BaseFrontmatter = {
  date: string | number | Date;
  title: string;
  slug: string;
  tags?: string[];
  published?: boolean;
};

/**
 * Additional frontmatter fields that may appear in any content type
 */
export type OptionalFrontmatter = {
  podcastUrl?: string;
  youTubeId?: string;
  series?: string;
  excerpt?: string;
  // Search result / browser tab title, written for how people search. `title`
  // stays the headline on the page; falls back to it when absent.
  seoTitle?: string;
  coverImagePublicId?: string;
  url?: string;
  content?: string;
  // Date the content was last meaningfully updated. Drives dateModified in
  // structured data and article:modified_time. Falls back to `date` when absent.
  updated?: string | number | Date;
  // Answer-first summary. Rendered as a TL;DR box near the title and emitted
  // into BlogPosting structured data (abstract) for AI/search extraction.
  tldr?: string;
};

/**
 * Complete frontmatter type that combines base and optional fields
 */
export type Frontmatter = BaseFrontmatter & OptionalFrontmatter;

/**
 * Core document structure for all markdown content
 */
export type MarkdownDocument = {
  // we add a type to the frontmatter to help with type inference
  frontmatter: Frontmatter & { type: string };
  content: string;
  tableOfContents?: Heading[];
  slug: string;
  source: MDXRemoteSerializeResult;
  // Serialized `tldr` frontmatter, so the TL;DR box can render inline markdown
  // (code spans, links, emphasis) instead of raw text.
  tldrSource?: MDXRemoteSerializeResult;
};

/**
 * A document as a card or list entry shows it: frontmatter and slug, no body.
 *
 * Everything a page returns from getStaticProps is written into its HTML and
 * its `_next/data` JSON, and Vercel bills ISR reads per 8KB served. A page that
 * lists other documents must pass summaries, or it ships the markdown and
 * compiled MDX of every document it links to.
 */
export type DocumentSummary<T extends MarkdownDocument = MarkdownDocument> =
  Pick<T, 'frontmatter' | 'slug'>;

export const toSummary = <T extends MarkdownDocument>({
  frontmatter,
  slug,
}: T): DocumentSummary<T> => ({ frontmatter, slug });

/**
 * A document as its own page renders it: the compiled `source`, without the raw
 * markdown, which would ship a second copy of the article in the page's props.
 * The reading time is the only thing the page needed the markdown for.
 */
export type RenderedDocument<T extends MarkdownDocument = MarkdownDocument> =
  Omit<T, 'content'> & { readingMinutes: number };

export const toRendered = <T extends MarkdownDocument>({
  content,
  ...document
}: T): RenderedDocument<T> => ({
  ...document,
  readingMinutes: readingMinutes(content),
});

/**
 * Newsletter-specific metadata requirements
 */
export type NewsletterMetadata = BaseFrontmatter & {
  coverImagePublicId: string;
  excerpt: string;
  // Email subject line. `title` stays the search/page title; falls back to it when absent.
  subject?: string;
  // Email client preview text. Falls back to `excerpt` when absent.
  previewText?: string;
};

/**
 * Complete Newsletter type including content and metadata
 */
export type Newsletter = MarkdownDocument & {
  frontmatter: NewsletterMetadata;
};

export type NewsletterItemProps = {
  newsletter: DocumentSummary<Newsletter>;
  series?: Series;
};

/**
 * Blog post type with specific frontmatter requirements
 */
export type BlogPost = MarkdownDocument & {
  frontmatter: {
    coverImagePublicId: string;
    excerpt: string;
    content: string;
    published: boolean;
  } & BaseFrontmatter;
};

export const ContentTypes = {
  Post: 'post',
  Newsletter: 'newsletter',
  // Work published elsewhere; see src/lib/work-types.ts
  Article: 'article',
  Project: 'project',
} as const;

/**
 * Union type of all content types on the site
 */
export type ContentType = (typeof ContentTypes)[keyof typeof ContentTypes];
