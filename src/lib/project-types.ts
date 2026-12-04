import type { BaseFrontmatter, MarkdownDocument } from '@data/content-types';

// Kept free of `fs` so pages and components can import it; the loaders live in
// ./projects.ts.

export const PROJECT_STATUSES = ['live', 'in-progress', 'retired'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type ProjectFrontmatter = BaseFrontmatter & {
  /** One line, shown on the card and under the landing page title */
  tagline: string;
  /** My part in the project, such as "Cofounder" */
  role: string;
  status: ProjectStatus;
  /** The live site. Absent for projects that are not public yet */
  url?: string;
  /** Lower numbers list first; projects without one follow, newest first */
  order?: number;
  coverImagePublicId?: string;
  updated?: string | number | Date;
};

export type Project = MarkdownDocument & {
  frontmatter: ProjectFrontmatter & { type: string };
};

/** A project as a card shows it: no body, so list pages stay small. */
export type ProjectSummary = {
  slug: string;
  frontmatter: Project['frontmatter'];
  hasLandingPage: boolean;
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  live: 'Live',
  'in-progress': 'In progress',
  retired: 'Retired',
};

export const statusLabel = (status: ProjectStatus) => STATUS_LABELS[status];

/** A project gets a page of its own only when something is written in its body. */
export const hasLandingPage = (project: Pick<Project, 'content'>) =>
  project.content.trim().length > 0;

export const projectPath = (slug: string) => `/projects/${slug}`;

const isFilledString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

/** Throws an error naming the project and the field when frontmatter is unusable. */
export function assertProjectFrontmatter(
  document: MarkdownDocument
): asserts document is Project {
  const frontmatter = document.frontmatter as Record<string, unknown>;
  const fail = (field: string, problem: string): never => {
    throw new Error(`Project "${document.slug}": ${field} ${problem}`);
  };

  for (const field of ['title', 'tagline', 'role']) {
    if (!isFilledString(frontmatter[field])) fail(field, 'is required');
  }

  if (!(PROJECT_STATUSES as readonly unknown[]).includes(frontmatter.status)) {
    fail('status', `must be one of ${PROJECT_STATUSES.join(', ')}`);
  }

  const { url, order } = frontmatter;
  if (url !== undefined && !(isFilledString(url) && /^https?:\/\//.test(url))) {
    fail('url', 'must start with http:// or https://');
  }

  if (order !== undefined && !(typeof order === 'number' && isFinite(order))) {
    fail('order', 'must be a number');
  }
}

export const sortProjects = <
  T extends { frontmatter: { order?: number; date: string | number | Date } },
>(
  projects: T[]
): T[] =>
  [...projects].sort((a, b) => {
    const orderA = a.frontmatter.order ?? Infinity;
    const orderB = b.frontmatter.order ?? Infinity;
    if (orderA !== orderB) return orderA < orderB ? -1 : 1;

    return (
      new Date(b.frontmatter.date).getTime() -
      new Date(a.frontmatter.date).getTime()
    );
  });

export const toProjectSummary = (project: Project): ProjectSummary => ({
  slug: project.slug,
  frontmatter: project.frontmatter,
  hasLandingPage: hasLandingPage(project),
});
