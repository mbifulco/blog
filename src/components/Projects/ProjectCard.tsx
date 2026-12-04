import type { ProjectSummary } from '@lib/project-types';

import Link from '@components/Link';
import { projectPath } from '@lib/project-types';
import clsxm from '@utils/clsxm';
import { outboundProjectProps } from './projectLink';
import { ProjectMeta } from './ProjectMeta';
import { ProjectVisual } from './ProjectVisual';
import { VisitProjectLink } from './VisitProjectLink';

type ProjectCardProps = {
  project: ProjectSummary;
  /** 1-based reading order on the page; sent with analytics events */
  position: number;
  /** Lead the list: picture stacked above larger type, always with a visit link */
  featured?: boolean;
};

const titleLinkClass = 'text-riso-blue hover:text-riso-pink hover:no-underline';

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  position,
  featured = false,
}) => {
  const { slug, hasLandingPage, frontmatter } = project;
  const { title, tagline, role, status, url, coverImagePublicId } = frontmatter;
  const outbound = url
    ? outboundProjectProps(project, url, { placement: 'index', position })
    : null;
  // The title and the picture go to the landing page when there is one, and
  // straight to the live site otherwise.
  const primaryLink = hasLandingPage
    ? { href: projectPath(slug) }
    : (outbound ?? undefined);

  return (
    <article
      id={slug}
      className={clsxm(
        'grid scroll-mt-8 gap-x-8',
        featured
          ? 'gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-x-12'
          : 'items-center gap-y-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]'
      )}
    >
      <ProjectVisual
        title={title}
        coverImagePublicId={coverImagePublicId}
        link={primaryLink}
        pink={position % 2 === 0}
        large={featured}
      />

      <div className="flex flex-col items-start gap-3">
        <h2
          className={clsxm(
            'm-0 text-balance font-futura font-bold',
            featured
              ? 'text-3xl leading-[1.05] tracking-[-0.02em] md:text-5xl'
              : 'text-2xl leading-tight tracking-[-0.01em] md:text-3xl'
          )}
        >
          {primaryLink ? (
            <Link {...primaryLink} className={titleLinkClass}>
              {title}
              {!hasLandingPage && (
                <span className="sr-only"> (opens in a new tab)</span>
              )}
            </Link>
          ) : (
            <span className="text-riso-blue">{title}</span>
          )}
        </h2>

        <p
          className={clsxm(
            'm-0 max-w-[60ch] text-pretty font-serif',
            featured
              ? 'text-xl leading-snug md:text-2xl'
              : 'text-lg leading-relaxed'
          )}
        >
          {tagline}
        </p>

        <ProjectMeta role={role} status={status} />

        {(hasLandingPage || featured) && outbound && (
          <VisitProjectLink
            {...outbound}
            title={title}
            solid={featured}
            className="mt-1"
          />
        )}
      </div>
    </article>
  );
};
