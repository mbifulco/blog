import type { ProjectSummary } from '@lib/project-types';
import posthog from 'posthog-js';

type ProjectLinkContext =
  { placement: 'index'; position: number } | { placement: 'landing' };

/**
 * Props for a link out to a project's own site. These are my projects, so the
 * links stay followed: no `nofollow` or `sponsored`.
 */
export const outboundProjectProps = (
  { slug }: Pick<ProjectSummary, 'slug'>,
  href: string,
  context: ProjectLinkContext
) => ({
  href,
  target: '_blank',
  rel: 'noopener',
  onClick: () => {
    posthog.capture('project_link_clicked', {
      project: slug,
      href,
      ...context,
    });
  },
});
