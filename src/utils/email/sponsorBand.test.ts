import { describe, expect, it } from 'vitest';

import {
  splitSponsorBands,
  SPONSOR_BAND_END,
  SPONSOR_BAND_START,
} from './sponsorBand';

const band = (html: string) =>
  `${SPONSOR_BAND_START}\n${html}\n${SPONSOR_BAND_END}`;

describe('splitSponsorBands', () => {
  it('returns content without a band as one markdown segment', () => {
    expect(splitSponsorBands('Hello\n\nworld')).toEqual([
      { type: 'markdown', content: 'Hello\n\nworld' },
    ]);
  });

  it('splits markdown around each band, in order', () => {
    const content = `Intro\n\n${band('<table>a</table>')}\n\nMiddle\n\n${band('<table>b</table>')}\n\nOutro`;

    expect(
      splitSponsorBands(content).map((s) => [s.type, s.content.trim()])
    ).toEqual([
      ['markdown', 'Intro'],
      ['sponsorBand', '<table>a</table>'],
      ['markdown', 'Middle'],
      ['sponsorBand', '<table>b</table>'],
      ['markdown', 'Outro'],
    ]);
  });

  it('drops empty markdown around a band', () => {
    expect(splitSponsorBands(`\n\n${band('<table></table>')}\n\n`)).toEqual([
      { type: 'sponsorBand', content: '<table></table>' },
    ]);
  });

  it('keeps an unclosed band as markdown', () => {
    const content = `Intro ${SPONSOR_BAND_START} <table>`;
    expect(splitSponsorBands(content)).toEqual([{ type: 'markdown', content }]);
  });
});
