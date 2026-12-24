import {
  formatCalendarDate,
  isoCalendarDate,
  parseCalendarDate,
} from '@utils/calendar-date';
import clsxm from '@utils/clsxm';

type PublishDateProps = {
  date: string | Date | number;
  className?: string;
};

const PublishDate: React.FC<PublishDateProps> = ({ date, className }) => {
  if (isNaN(parseCalendarDate(date).getTime())) {
    return null;
  }
  return (
    <time
      className={clsxm('text-lg', className)}
      dateTime={isoCalendarDate(date)}
    >
      {formatCalendarDate(date)}
    </time>
  );
};

export default PublishDate;
