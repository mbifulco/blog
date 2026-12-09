import type { Project } from '@lib/project-types';

import { statusLabel } from '@lib/project-types';

type ProjectMetaProps = Pick<Project['frontmatter'], 'role' | 'status'>;

/** My role, plus a status stamp for anything that is not live. */
export const ProjectMeta: React.FC<ProjectMetaProps> = ({ role, status }) => (
  <p className="text-ink-muted m-0 flex flex-wrap items-center gap-x-3 gap-y-1 font-futura text-sm font-bold">
    <span>{role}</span>
    {status !== 'live' && (
      <span className="border-riso-pink text-riso-pink border px-2 py-0.5 text-xs uppercase tracking-[0.1em]">
        {statusLabel(status)}
      </span>
    )}
  </p>
);
