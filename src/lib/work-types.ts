import type { BaseFrontmatter, MarkdownDocument } from '@data/content-types';

// Kept free of `fs` so pages and components can import it; the loaders live in
// ./work.ts.

export const WORK_KINDS = [
  'article',
  'video',
  'podcast',
  'talk',
  'repo',
  'press',
] as const;

export type WorkKind = (typeof WORK_KINDS)[number];

export type WorkFrontmatter = BaseFrontmatter & {
  /** What it is. `press` is coverage of me, rather than something I made */
  kind: WorkKind;
  /** Where the original lives. The page here names it as the canonical URL */
  url: string;
  /** One or two plain-text sentences, shown in the list and in search results */
  excerpt: string;
  /** The site, show, channel, or event it appeared on */
  venue?: string;
  /** Falls back to the video, then to an ink tile naming the venue */
  coverImagePublicId?: string;
  /** Describes the cover; required with one */
  coverImageAlt?: string;
};

export type Work = MarkdownDocument & {
  frontmatter: WorkFrontmatter & { type: string };
};

const KIND_LABELS: Record<WorkKind, { label: string; action: string }> = {
  article: { label: 'Article', action: 'Read the article' },
  video: { label: 'Video', action: 'Watch the video' },
  podcast: { label: 'Podcast', action: 'Listen to the episode' },
  talk: { label: 'Talk', action: 'See the talk' },
  repo: { label: 'Repo', action: 'View the repo' },
  press: { label: 'Press', action: 'Read the story' },
};

export const kindLabel = (kind: WorkKind) => KIND_LABELS[kind].label;

/** Link text for the original, such as "Watch the video". */
export const kindAction = (kind: WorkKind) => KIND_LABELS[kind].action;

export const workPath = (slug: string) => `/work/${slug}`;

// Frontmatter dates are calendar days stored as UTC midnight. Formatting them
// in the reader's time zone would show the previous day west of Greenwich.
const workDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatWorkDate = (date: string | number | Date) =>
  workDateFormat.format(new Date(date));

export const workIsoDate = (date: string | number | Date) =>
  new Date(date).toISOString().slice(0, 10);

type Dated = { frontmatter: { date: string | number | Date } };

const workYear = ({ frontmatter }: Dated) =>
  new Date(frontmatter.date).getUTCFullYear();

export type WorkFilters = { kind: WorkKind | null; year: number | null };

export type WorkFilterOption<T> = { value: T; count: number };

type Filterable = { frontmatter: Pick<WorkFrontmatter, 'date' | 'kind'> };

export const filterWork = <T extends Filterable>(
  items: T[],
  { kind, year }: WorkFilters
): T[] =>
  items.filter(
    (item) =>
      (kind === null || item.frontmatter.kind === kind) &&
      (year === null || workYear(item) === year)
  );

/**
 * Every type and year in the list. Each count allows for the other filter, so
 * it is the number of entries that choosing the option would show.
 */
export const workFilterOptions = (
  items: Filterable[],
  { kind, year }: WorkFilters
): {
  kinds: WorkFilterOption<WorkKind>[];
  years: WorkFilterOption<number>[];
} => ({
  kinds: WORK_KINDS.filter((value) =>
    items.some((item) => item.frontmatter.kind === value)
  ).map((value) => ({
    value,
    count: filterWork(items, { kind: value, year }).length,
  })),
  years: [...new Set(items.map(workYear))].map((value) => ({
    value,
    count: filterWork(items, { kind, year: value }).length,
  })),
});

/** Splits a newest-first list into consecutive runs that share a year. */
export const groupByYear = <T extends Dated>(
  items: T[]
): { year: number; items: T[] }[] => {
  const groups: { year: number; items: T[] }[] = [];

  for (const item of items) {
    const year = workYear(item);
    const current = groups.at(-1);
    if (current?.year === year) current.items.push(item);
    else groups.push({ year, items: [item] });
  }

  return groups;
};

export type HostedVideo = { provider: 'youtube' | 'vimeo'; id: string };

/** The video a URL points at, or null when it is not a YouTube or Vimeo video. */
export const parseVideoUrl = (url: string): HostedVideo | null => {
  const { hostname, pathname, searchParams } = new URL(url);
  const host = hostname.replace(/^(www|m)\./, '');
  const segments = pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' && segments[0]) {
    return { provider: 'youtube', id: segments[0] };
  }

  if (host === 'youtube.com') {
    const id = ['embed', 'shorts', 'live'].includes(segments[0])
      ? segments[1]
      : segments[0] === 'watch'
        ? searchParams.get('v')
        : null;
    return id ? { provider: 'youtube', id } : null;
  }

  if (host === 'vimeo.com' && /^\d+$/.test(segments[0] ?? '')) {
    return { provider: 'vimeo', id: segments[0] };
  }

  return null;
};

export const videoEmbedUrl = ({ provider, id }: HostedVideo) =>
  provider === 'youtube'
    ? `https://www.youtube.com/embed/${id}`
    : `https://player.vimeo.com/video/${id}`;

/** Vimeo has no predictable thumbnail URL, so only YouTube videos get one. */
export const videoThumbnailUrl = ({ provider, id }: HostedVideo) =>
  provider === 'youtube' ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;

const isFilledString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

/** Throws an error naming the file and the field when frontmatter is unusable. */
export function assertWorkFrontmatter(
  document: MarkdownDocument
): asserts document is Work {
  const frontmatter = document.frontmatter as Record<string, unknown>;
  const fail = (field: string, problem: string): never => {
    throw new Error(`Work "${document.slug}": ${field} ${problem}`);
  };

  for (const field of ['title', 'excerpt']) {
    if (!isFilledString(frontmatter[field])) fail(field, 'is required');
  }

  if (isNaN(new Date(frontmatter.date as string).getTime())) {
    fail('date', 'must be a date, such as 2026-01-31');
  }

  if (!(WORK_KINDS as readonly unknown[]).includes(frontmatter.kind)) {
    fail('kind', `must be one of ${WORK_KINDS.join(', ')}`);
  }

  const { url, venue, coverImagePublicId, coverImageAlt } = frontmatter;
  if (!isFilledString(url) || !/^https?:\/\//.test(url) || !URL.canParse(url)) {
    fail('url', 'must be a full http:// or https:// URL');
  }

  if (venue !== undefined && !isFilledString(venue)) {
    fail('venue', 'must be text');
  }

  if (coverImagePublicId !== undefined && !isFilledString(coverImageAlt)) {
    fail('coverImageAlt', 'is required with coverImagePublicId');
  }
}
