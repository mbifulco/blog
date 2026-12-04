import type { MarkdownDocument } from '@data/content-types';
import type { Project } from '@lib/project-types';

import { hasLandingPage, projectPath, statusLabel } from '@lib/project-types';
import { BASE_SITE_URL } from '@/config';

const PROJECTS_URL = `${BASE_SITE_URL}/projects`;

// The intro is parsed as MDX along with the body, where a bare `<` or `{`
// in a title is a syntax error rather than text.
const escapeMdx = (text: string) => text.replace(/[\\`*_{}[\]<>]/g, '\\$&');

const linkDestination = (url: string) =>
  url.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/ /g, '%20');

/**
 * A project shaped for `renderMarkdownDocument`: the tagline becomes the
 * excerpt, and the body opens with what the page header shows (role, status
 * when not live, and the link to the live site).
 */
export const toProjectExportDocument = (project: Project): MarkdownDocument => {
  const { title, tagline, role, status, url } = project.frontmatter;

  const intro = [
    `**Role:** ${escapeMdx(role)}`,
    ...(status === 'live' ? [] : [`**Status:** ${statusLabel(status)}`]),
    ...(url ? [`[Visit ${escapeMdx(title)}](${linkDestination(url)})`] : []),
  ];

  return {
    ...project,
    frontmatter: { ...project.frontmatter, excerpt: tagline },
    content: [...intro, project.content].join('\n\n'),
  };
};

const indexEntry = (project: Project) => {
  const { title, tagline, role, status, url } = project.frontmatter;

  const facts = [
    `- Role: ${role}`,
    `- Status: ${statusLabel(status)}`,
    ...(url ? [`- Website: ${url}`] : []),
    ...(hasLandingPage(project)
      ? [`- Details: ${BASE_SITE_URL}${projectPath(project.slug)}`]
      : []),
  ];

  return [`## ${title}`, tagline, facts.join('\n')].join('\n\n');
};

/** The Markdown version of /projects: every project, with its links. */
export const renderProjectsIndex = (projects: Project[]): string => {
  const sections = [
    `---\ntitle: 'Projects'\ncanonical: ${PROJECTS_URL}\n---`,
    '# Projects',
    'The side projects and products I build.',
    ...projects.map(indexEntry),
    `---\n\nWritten by Mike Bifulco. Originally published at ${PROJECTS_URL}`,
  ];

  return `${sections.join('\n\n')}\n`;
};
