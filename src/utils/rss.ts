import fs from 'fs';
import type { BlogPost, Newsletter } from '../data/content-types';
import { Feed } from 'feed';

import { renderFeedHtml } from '@lib/feed/render-feed-html';
import config from '../config';

export const generateRSSFeed = async (
  posts: BlogPost[],
  newsletters: Newsletter[]
) => {
  if (process.env.NODE_ENV === 'development') {
    return;
  }

  const { author, description, siteUrl, title } = config;

  const feed = new Feed({
    id: siteUrl,
    copyright: `All rights reserved ${new Date().getFullYear()}, Mike Bifulco`,
    title,
    description,
    link: siteUrl,
    feedLinks: {
      rss2: `${siteUrl}/rss.xml`,
    },
    author,
  });

  for (const post of posts) {
    const {
      frontmatter: { date, excerpt, title },
      content,
      slug,
    } = post;

    const url = `${siteUrl}/posts/${slug}`;

    feed.addItem({
      title,
      id: url,
      link: url,
      description: excerpt,
      content: await renderFeedHtml(content, url),
      author: [author],
      date: new Date(date),
    });
  }

  for (const newsletter of newsletters) {
    const {
      frontmatter: { date, excerpt, title },
      content,
      slug,
    } = newsletter;

    const url = `${siteUrl}/newsletter/${slug}`;

    feed.addItem({
      title,
      id: url,
      link: url,
      description: excerpt,
      content: await renderFeedHtml(content, url),
      author: [author],
      date: new Date(date),
    });
  }

  // this will be mikebifulco.com/rss.xml
  fs.writeFileSync('public/rss.xml', feed.rss2());
};
