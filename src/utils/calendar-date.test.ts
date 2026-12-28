import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  formatCalendarDate,
  isoCalendarDate,
  parseCalendarDate,
} from './calendar-date';

describe.each(['America/Los_Angeles', 'UTC', 'Asia/Tokyo'])(
  'calendar dates in %s',
  (timeZone) => {
    beforeEach(() => {
      vi.stubEnv('TZ', timeZone);
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it.each([
      '2022-03-02',
      '03-02-2022',
      '3-02-2022',
      '03-2-2022',
      '03-02-22',
      '03/02/2022',
      'Wed, 02 Mar 2022 00:00:00 GMT',
      new Date('2022-03-02'),
    ])('reads %s as March 2, 2022', (value) => {
      expect(parseCalendarDate(value).toISOString()).toBe(
        '2022-03-02T00:00:00.000Z'
      );
      expect(formatCalendarDate(value)).toBe('Mar 2, 2022');
      expect(isoCalendarDate(value)).toBe('2022-03-02');
    });
  }
);

describe('parseCalendarDate', () => {
  it.each(['not a date', '13-40-2022', ''])(
    'returns an invalid date for "%s"',
    (value) => {
      expect(parseCalendarDate(value).getTime()).toBeNaN();
    }
  );
});
