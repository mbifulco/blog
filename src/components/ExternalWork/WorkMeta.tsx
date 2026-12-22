import type { WorkFrontmatter } from '@lib/work-types';

import { formatWorkDate, kindLabel, workIsoDate } from '@lib/work-types';

type WorkMetaProps = Pick<WorkFrontmatter, 'date' | 'kind' | 'venue'>;

/** The meta line that trails an excerpt: date · type · where it appeared. */
export const WorkMeta: React.FC<WorkMetaProps> = ({ date, kind, venue }) => (
  <p className="text-ink-muted m-0 font-futura text-sm font-bold">
    <time
      dateTime={workIsoDate(date)}
      className="font-mono text-xs font-normal"
    >
      {formatWorkDate(date)}
    </time>
    {' · '}
    <span className="text-riso-pink">{kindLabel(kind)}</span>
    {venue && ` · ${venue}`}
  </p>
);
