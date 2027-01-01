type EmbedLink = { url: string; label: string };
type EmbedProps = Record<string, string | undefined>;

/** `tweetLink` is usually `user/status/id`, but some posts pass a full URL. */
export const tweetUrl = (tweetLink: string) =>
  new URL(tweetLink, 'https://twitter.com').toString();

/**
 * Plain links standing in for embeds wherever scripts can't run: the RSS feed
 * and the Markdown export. Keyed by MDX component name.
 */
export const embedLinks = {
  YouTube: ({ youTubeId, id = youTubeId, youTubePlaylistId }) => {
    const label = 'Watch on YouTube';
    if (id) return { url: `https://www.youtube.com/watch?v=${id}`, label };
    if (youTubePlaylistId) {
      return {
        url: `https://www.youtube.com/playlist?list=${youTubePlaylistId}`,
        label,
      };
    }
    return null;
  },
  Vimeo: ({ vimeoId }) =>
    vimeoId
      ? { url: `https://vimeo.com/${vimeoId}`, label: 'Watch on Vimeo' }
      : null,
  Tweet: ({ tweetLink, url = tweetLink }) =>
    url ? { url: tweetUrl(url), label: 'View on X' } : null,
  Threads: ({ href, url = href }) =>
    url ? { url, label: 'View on Threads' } : null,
} satisfies Record<string, (props: EmbedProps) => EmbedLink | null>;
