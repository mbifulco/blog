import type { MarkdownDocument } from '@data/content-types';
import type { Work } from '@lib/work-types';

import { kindAction, kindLabel, workPath } from '@lib/work-types';
import { isoCalendarDate } from '@utils/calendar-date';
import { getCloudinaryImageUrl } from '@utils/images';
import { BASE_SITE_URL } from '@/config';
import { escapeMdx, linkDestination } from './escape';

const WORK_URL = `${BASE_SITE_URL}/work`;

/** Not "Written by": some of this is press coverage or a shared stage. */
export const workAttribution = ({ slug, frontmatter }: Work) =>
  `Collected by Mike Bifulco at ${BASE_SITE_URL}${workPath(slug)}. Originally published at ${frontmatter.url}`;

/**
 * Work shaped for the Markdown renderers: the body opens with what the page
 * header shows (the type, where it appeared, the summary, and the link out).
 */
export const toWorkExportDocument = (work: Work): MarkdownDocument => {
  const { kind, venue, url, excerpt, coverImagePublicId, coverImageAlt } =
    work.frontmatter;

  const intro = [
    `**Type:** ${kindLabel(kind)}`,
    ...(venue ? [`**Appeared on:** ${escapeMdx(venue)}`] : []),
    escapeMdx(excerpt),
    `[${kindAction(kind)}](${linkDestination(url)})`,
    ...(coverImagePublicId
      ? [
          `![${escapeMdx(coverImageAlt ?? '')}](${getCloudinaryImageUrl(coverImagePublicId)})`,
        ]
      : []),
  ];

  return { ...work, content: [...intro, work.content].join('\n\n') };
};

const indexEntry = ({ slug, frontmatter }: Work) => {
  const { title, excerpt, kind, venue, url, date } = frontmatter;

  const facts = [
    `- Type: ${kindLabel(kind)}`,
    ...(venue ? [`- Appeared on: ${venue}`] : []),
    `- Published: ${isoCalendarDate(date)}`,
    `- Original: ${url}`,
    `- Details: ${BASE_SITE_URL}${workPath(slug)}.md`,
  ];

  return [`## ${title}`, excerpt, facts.join('\n')].join('\n\n');
};

/** The Markdown version of /work: everything on the list, newest first. */
export const renderWorkIndex = (items: Work[]): string => {
  const sections = [
    `---\ntitle: 'My work from around the web'\ncanonical: ${WORK_URL}\n---`,
    '# My work from around the web',
    'Articles, videos, talks, podcasts, code, and press from other sites, newest first.',
    ...items.map(indexEntry),
    `---\n\nCollected by Mike Bifulco at ${WORK_URL}`,
  ];

  return `${sections.join('\n\n')}\n`;
};
