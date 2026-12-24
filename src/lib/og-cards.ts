import { getProjectsWithLandingPages } from './projects';
import { getAllSeries } from './series';
import { getAllTags, getContentForTag } from './tags';
import { getAllTopicsWithCounts } from './topics';
import { getAllWork } from './work';
import { kindLabel } from './work-types';

export type OgCard =
  | { kind: 'home' }
  | { kind: 'newsletter' }
  | { kind: 'podcast' }
  | { kind: 'page'; title: string; kicker?: string };

/**
 * The card renderer downloads artwork for each emoji from a CDN, so one in a
 * title would let a network error fail the build.
 */
export const withoutEmoji = (title: string) =>
  title
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

// One build renders every card, and each render asks for the whole set.
let cardsPromise: Promise<Map<string, OgCard>> | undefined;

/**
 * Every Open Graph card the site can serve, keyed by its path under /og
 * ('' is the home card). Titles come from site data rather than the URL, so
 * the route can't be made to print arbitrary text in the site's branding.
 */
export const getOgCards = () => (cardsPromise ??= buildOgCards());

const buildOgCards = async (): Promise<Map<string, OgCard>> => {
  const cards = new Map<string, OgCard>([
    ['', { kind: 'home' }],
    ['newsletter', { kind: 'newsletter' }],
    ['podcast', { kind: 'podcast' }],
    ['articles', { kind: 'page', title: 'Articles', kicker: 'The archive' }],
    ['about', { kind: 'page', title: 'About me', kicker: 'Mike Bifulco' }],
    [
      'integrity',
      {
        kind: 'page',
        title: 'Editorial integrity',
        kicker: 'Reviews and sponsorships',
      },
    ],
    ['projects', { kind: 'page', title: 'Projects', kicker: 'Things I build' }],
    ['search', { kind: 'page', title: 'Search' }],
    [
      'shop',
      {
        kind: 'page',
        title: 'Shop',
        kicker: 'Stickers and other things I made',
      },
    ],
    ['tags', { kind: 'page', title: 'All tags', kicker: 'Browse' }],
    [
      'tools',
      { kind: 'page', title: 'Tools I love', kicker: 'What I use to build' },
    ],
    ['topics', { kind: 'page', title: 'Topics', kicker: 'Deep dives' }],
    ['work', { kind: 'page', title: 'My work around the web', kicker: 'Work' }],
  ]);

  const [tags, topics, series, projects, work] = await Promise.all([
    getAllTags(),
    getAllTopicsWithCounts(),
    getAllSeries(),
    getProjectsWithLandingPages(),
    getAllWork(),
  ]);

  for (const tag of tags) {
    const content = await getContentForTag(tag);
    const count =
      content.post.length + content.article.length + content.newsletter.length;
    cards.set(`tags/${tag}`, {
      kind: 'page',
      title: `#${tag}`,
      kicker: `${count} ${count === 1 ? 'post' : 'posts'} tagged`,
    });
  }
  for (const topic of topics) {
    cards.set(`topics/${topic.slug}`, {
      kind: 'page',
      title: topic.name,
      kicker: `Topic · ${topic.totalCount} articles`,
    });
  }
  for (const entry of series) {
    cards.set(`series/${entry.slug}`, {
      kind: 'page',
      title: entry.name,
      kicker: `A series in ${entry.length} parts`,
    });
  }
  for (const project of projects) {
    cards.set(`projects/${project.slug}`, {
      kind: 'page',
      title: project.frontmatter.title,
      kicker: 'Project',
    });
  }
  for (const item of work) {
    cards.set(`work/${item.slug}`, {
      kind: 'page',
      title: withoutEmoji(item.frontmatter.title),
      kicker: kindLabel(item.frontmatter.kind),
    });
  }

  return cards;
};
