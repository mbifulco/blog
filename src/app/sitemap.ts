import type { MetadataRoute } from 'next';

import { getAllPosts } from '@lib/blog';
import { getAllNewsletters } from '@lib/newsletters';
import { getProjectsWithLandingPages } from '@lib/projects';
import { getAllSeries } from '@lib/series';
import { getAllTags } from '@lib/tags';
import { getAllTopics } from '@lib/topics';
import { getAllWork } from '@lib/work';
import { BASE_SITE_URL } from '@/config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = BASE_SITE_URL;

  const newsletters = await getAllNewsletters();
  const newslettersSitemap = newsletters.map((newsletter) => ({
    url: `${baseUrl}/newsletter/${newsletter.slug}`,
    lastModified: new Date(newsletter.frontmatter.date),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const posts = await getAllPosts();
  const postsSitemap = posts.map((post) => ({
    url: `${baseUrl}/posts/${post.slug}`,
    lastModified: new Date(post.frontmatter.date),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const allTags = await getAllTags();
  const tagsSitemap = allTags.map((tag) => ({
    url: `${baseUrl}/tags/${tag}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }));

  const series = await getAllSeries();
  const seriesSitemap = series.map((series) => ({
    url: `${baseUrl}/series/${series.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }));

  const topics = getAllTopics();
  const topicsSitemap = topics.map((topic) => ({
    url: `${baseUrl}/topics/${topic.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const projects = await getProjectsWithLandingPages();
  const projectsSitemap = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: new Date(
      project.frontmatter.updated ?? project.frontmatter.date
    ),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const work = await getAllWork();
  const workSitemap = work.map((item) => ({
    url: `${baseUrl}/work/${item.slug}`,
    lastModified: new Date(item.frontmatter.date),
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  }));

  // Define your static routes
  const routes: string[] = [
    '', // home page
    '/about',
    '/integrity',
    '/newsletter',
    '/podcast',
    // '/posts', // this is just the home page, /posts does not exist
    '/tags',
    '/topics',
    '/work',
    '/shop',
    '/tools',
    '/projects',
  ];

  // Create sitemap entries for static routes
  const staticRoutesSitemap = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  return [
    ...staticRoutesSitemap,
    ...newslettersSitemap,
    ...postsSitemap,
    ...seriesSitemap,
    ...projectsSitemap,
    ...workSitemap,
    ...topicsSitemap,
    ...tagsSitemap,
  ];
}
