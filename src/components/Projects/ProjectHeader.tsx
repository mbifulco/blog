import type { Project } from '@lib/project-types';

import { Heading } from '@components/Heading';
import { outboundProjectProps } from './projectLink';
import { ProjectMeta } from './ProjectMeta';
import { VisitProjectLink } from './VisitProjectLink';

type ProjectHeaderProps = {
  frontmatter: Project['frontmatter'];
};

export const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  frontmatter,
}) => {
  const { slug, title, tagline, role, status, url } = frontmatter;

  return (
    <header className="flex flex-col items-start gap-5">
      <Heading
        as="h1"
        className="m-0 p-0 text-[clamp(2.25rem,6vw,4.5rem)] normal-case leading-[0.98] tracking-[-0.02em] md:text-[clamp(2.25rem,6vw,4.5rem)]"
      >
        {title}
      </Heading>
      <p className="text-ink-muted m-0 max-w-[54ch] text-pretty font-serif text-xl leading-snug md:text-2xl">
        {tagline}
      </p>
      <ProjectMeta role={role} status={status} />
      {url && (
        <VisitProjectLink
          {...outboundProjectProps({ slug }, url, { placement: 'landing' })}
          title={title}
          solid
        />
      )}
    </header>
  );
};
