import type { WorkFrontmatter } from '@lib/work-types';

import { kindLabel } from '@lib/work-types';
import { formatCalendarDate, isoCalendarDate } from '@utils/calendar-date';

type WorkMetaProps = Pick<WorkFrontmatter, 'date' | 'kind' | 'venue'>;

/** The meta line that trails an excerpt: date · type · where it appeared. */
export const WorkMeta: React.FC<WorkMetaProps> = ({ date, kind, venue }) => (
  <p className="text-ink-muted m-0 font-futura text-sm font-bold">
    <time
      dateTime={isoCalendarDate(date)}
      className="font-mono text-xs font-normal"
    >
      {formatCalendarDate(date)}
    </time>
    {' · '}
    <span className="text-riso-pink">{kindLabel(kind)}</span>
    {venue && ` · ${venue}`}
  </p>
);
