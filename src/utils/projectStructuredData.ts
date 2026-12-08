import type { ProjectKind, ProjectSummary } from '@lib/project-types';
import type { StructuredDataWithType } from '@utils/generateStructuredData';

import { projectPath } from '@lib/project-types';
import { BASE_SITE_URL } from '@/config';

type ProjectLike = Pick<ProjectSummary, 'slug' | 'frontmatter'>;

// Points at the Person the site-wide structured data defines.
const ME = { '@id': `${BASE_SITE_URL}/#person` };

const PROJECTS_URL = `${BASE_SITE_URL}/projects`;

const SCHEMA_FOR_KIND: Record<
  ProjectKind,
  {
    type: string;
    additionalType?: string;
    myRelation: 'founder' | 'creator' | 'contributor';
  }
> = {
  organization: { type: 'Organization', myRelation: 'founder' },
  website: { type: 'WebSite', myRelation: 'contributor' },
  // Google validates a WebApplication @type as a Software App rich result,
  // which requires offers and a rating or review that these projects lack.
  app: {
    type: 'CreativeWork',
    additionalType: 'https://schema.org/WebApplication',
    myRelation: 'creator',
  },
};

const UNCLASSIFIED: (typeof SCHEMA_FOR_KIND)[ProjectKind] = {
  type: 'CreativeWork',
  myRelation: 'creator',
};

const projectEntity = ({ slug, frontmatter }: ProjectLike) => {
  const { title, tagline, url, kind, free, coverImagePublicId } = frontmatter;
  const { type, additionalType, myRelation } = kind
    ? SCHEMA_FOR_KIND[kind]
    : UNCLASSIFIED;

  return {
    '@type': type,
    ...(additionalType ? { additionalType } : {}),
    // Matches the id of the project's entry on the list page.
    '@id': `${PROJECTS_URL}#${slug}`,
    name: title,
    description: tagline,
    ...(url ? { url } : {}),
    ...(coverImagePublicId
      ? {
          image: `https://res.cloudinary.com/mikebifulco-com/image/upload/q_auto:eco,f_auto/${coverImagePublicId}`,
        }
      : {}),
    ...(free
      ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }
      : {}),
    [myRelation]: ME,
  };
};

/** Structured data for the projects list: a collection of the projects in page order. */
export const generateProjectsStructuredData = (
  projects: ProjectLike[]
): StructuredDataWithType => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Projects',
  url: PROJECTS_URL,
  author: ME,
  inLanguage: 'en-US',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: projectEntity(project),
    })),
  },
});

/** Structured data for a project's landing page, with the project as its main entity. */
export const generateProjectPageStructuredData = (
  project: ProjectLike
): StructuredDataWithType => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: project.frontmatter.title,
  description: project.frontmatter.tagline,
  url: `${BASE_SITE_URL}${projectPath(project.slug)}`,
  author: ME,
  inLanguage: 'en-US',
  mainEntity: projectEntity(project),
});
