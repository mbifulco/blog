import type { DocumentSummary } from '@data/content-types';
import type { Work } from '@lib/work-types';
import posthog from 'posthog-js';

/**
 * Props for a link to the original. This is my own work, or coverage of it, so
 * the links stay followed: no `nofollow` or `sponsored`.
 */
export const outboundWorkProps = ({
  slug,
  frontmatter,
}: DocumentSummary<Work>) => ({
  href: frontmatter.url,
  target: '_blank',
  rel: 'noopener',
  onClick: () => {
    posthog.capture('work_link_clicked', {
      work: slug,
      kind: frontmatter.kind,
      href: frontmatter.url,
    });
  },
});
