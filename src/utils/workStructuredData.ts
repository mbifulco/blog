import type { DocumentSummary } from '@data/content-types';
import type { Work } from '@lib/work-types';
import type { StructuredDataWithType } from '@utils/generateStructuredData';

import {
  parseVideoUrl,
  videoEmbedUrl,
  videoThumbnailUrl,
  workPath,
} from '@lib/work-types';
import { isoCalendarDate } from '@utils/calendar-date';
import { getCloudinaryImageUrl } from '@utils/images';
import { BASE_SITE_URL } from '@/config';

type WorkLike = DocumentSummary<Work>;

// Shares its @id with the Person in the site-wide data, and carries a name so
// each entry still has a valid author when read on its own.
const ME = {
  '@type': 'Person',
  '@id': `${BASE_SITE_URL}/#person`,
  name: 'Mike Bifulco',
  url: BASE_SITE_URL,
};

const WORK_URL = `${BASE_SITE_URL}/work`;

const pageUrl = (slug: string) => `${BASE_SITE_URL}${workPath(slug)}`;

/** The schema.org type for a piece of work, with the fields only it has. */
const typedFields = ({ frontmatter }: WorkLike) => {
  const { kind, url, title, venue, date } = frontmatter;
  const publisher = venue
    ? { publisher: { '@type': 'Organization', name: venue } }
    : {};

  const video = parseVideoUrl(url);
  if (video && (kind === 'video' || kind === 'talk')) {
    return {
      '@type': 'VideoObject',
      uploadDate: new Date(date).toISOString(),
      embedUrl: videoEmbedUrl(video),
      author: ME,
    };
  }

  switch (kind) {
    case 'article':
      return { '@type': 'Article', headline: title, author: ME, ...publisher };
    case 'press':
      return { '@type': 'Article', headline: title, about: ME, ...publisher };
    case 'podcast':
      return {
        '@type': 'PodcastEpisode',
        contributor: ME,
        ...(venue
          ? { partOfSeries: { '@type': 'PodcastSeries', name: venue } }
          : {}),
      };
    case 'repo':
      return { '@type': 'SoftwareSourceCode', codeRepository: url, author: ME };
    case 'video':
    case 'talk':
      return { '@type': 'CreativeWork', author: ME };
  }
};

const workEntity = (work: WorkLike) => {
  const { title, excerpt, url, date, coverImagePublicId } = work.frontmatter;
  const video = parseVideoUrl(url);
  const image = coverImagePublicId
    ? getCloudinaryImageUrl(coverImagePublicId)
    : video && videoThumbnailUrl(video);
  const typed = typedFields(work);

  return {
    ...typed,
    '@id': `${pageUrl(work.slug)}#work`,
    name: title,
    description: excerpt,
    // The original, so the credit goes to the place that published it.
    url,
    datePublished: isoCalendarDate(date),
    ...(image
      ? {
          image,
          ...(typed['@type'] === 'VideoObject' ? { thumbnailUrl: image } : {}),
        }
      : {}),
  };
};

/** Structured data for the work list: a collection in page order. */
export const generateWorkListStructuredData = (
  items: WorkLike[]
): StructuredDataWithType => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'My work from around the web',
  url: WORK_URL,
  author: ME,
  inLanguage: 'en-US',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: workEntity(item),
    })),
  },
});

/** Structured data for one item's page, with the original as its main entity. */
export const generateWorkPageStructuredData = (
  work: WorkLike
): StructuredDataWithType => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: work.frontmatter.title,
  description: work.frontmatter.excerpt,
  url: pageUrl(work.slug),
  inLanguage: 'en-US',
  mainEntity: workEntity(work),
});
