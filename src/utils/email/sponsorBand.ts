// The sync script wraps each sponsor band in these comments so the newsletter
// template can lift the band out of the padded text column and run its
// background edge to edge.
export const SPONSOR_BAND_START = '<!--sponsor-band-->';
export const SPONSOR_BAND_END = '<!--/sponsor-band-->';

export type ContentSegment = {
  type: 'markdown' | 'sponsorBand';
  content: string;
};

/**
 * Splits newsletter content into markdown and the raw HTML of sponsor bands,
 * in document order.
 */
export function splitSponsorBands(content: string): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let rest = content;

  while (rest.length > 0) {
    const start = rest.indexOf(SPONSOR_BAND_START);
    const end = rest.indexOf(SPONSOR_BAND_END, start);
    if (start === -1 || end === -1) break;

    const before = rest.slice(0, start);
    if (before.trim()) segments.push({ type: 'markdown', content: before });
    segments.push({
      type: 'sponsorBand',
      content: rest.slice(start + SPONSOR_BAND_START.length, end).trim(),
    });
    rest = rest.slice(end + SPONSOR_BAND_END.length);
  }

  if (rest.trim()) segments.push({ type: 'markdown', content: rest });
  return segments;
}
