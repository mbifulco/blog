type DateInput = string | number | Date;

const MONTH_FIRST = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4}|\d{2})$/;

/**
 * Parses a frontmatter date as UTC midnight on its calendar day. Accepts ISO
 * and month-first dates such as 03-02-2022, 3/2/2022, and 3-2-22.
 */
export const parseCalendarDate = (value: DateInput): Date => {
  const match = typeof value === 'string' && MONTH_FIRST.exec(value.trim());
  if (!match) return new Date(value);

  // `new Date` reads month-first dates as midnight in the local time zone
  const [, month, day, year] = match;
  const fullYear = year.length === 2 ? `20${year}` : year;
  return new Date(
    `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  );
};

// Formatting in the reader's time zone would show the previous day west of
// Greenwich, and would not match the server-rendered HTML.
const calendarDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Formats a calendar day, such as "Mar 2, 2022". Throws on an invalid date. */
export const formatCalendarDate = (value: DateInput) =>
  calendarDateFormat.format(parseCalendarDate(value));

/** The day as YYYY-MM-DD. Throws on an invalid date. */
export const isoCalendarDate = (value: DateInput) =>
  parseCalendarDate(value).toISOString().slice(0, 10);
