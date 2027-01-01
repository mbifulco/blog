import { describe, expect, it } from 'vitest';

import { embedLinks } from './embed-links';

describe('embedLinks', () => {
  it('resolves both forms of tweetLink to the same URL', () => {
    const url = 'https://twitter.com/irreverentmike/status/1';

    expect(
      embedLinks.Tweet({ tweetLink: 'irreverentmike/status/1' })?.url
    ).toBe(url);
    expect(embedLinks.Tweet({ tweetLink: url })?.url).toBe(url);
  });

  it('links YouTube videos and playlists', () => {
    expect(embedLinks.YouTube({ youTubeId: 'abc' })?.url).toBe(
      'https://www.youtube.com/watch?v=abc'
    );
    expect(embedLinks.YouTube({ youTubePlaylistId: 'xyz' })?.url).toBe(
      'https://www.youtube.com/playlist?list=xyz'
    );
  });

  it('returns null when there is nothing to link to', () => {
    expect(embedLinks.Threads({})).toBeNull();
  });
});
