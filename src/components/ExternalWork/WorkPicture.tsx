import type { Work } from '@lib/work-types';
import NextImage from 'next/image';
import { Play } from 'lucide-react';

import { Image } from '@components/Image';
import { kindLabel, parseVideoUrl, videoThumbnailUrl } from '@lib/work-types';
import clsxm from '@utils/clsxm';

type WorkPictureProps = Pick<Work, 'frontmatter'> & {
  /** Size it for the item's own page, and describe the cover to assistive tech */
  large?: boolean;
};

const pictureClass =
  'border-riso-blue/30 aspect-[1200/630] w-full border object-cover';

/** Marks a thumbnail as something to watch. The meta line says so in words. */
const PlayBadge = () => (
  <span
    aria-hidden
    data-testid="play-badge"
    className="bg-pink-fill text-on-fill absolute bottom-0 right-0 flex size-11 items-center justify-center"
  >
    <Play className="size-5 fill-current" />
  </span>
);

/**
 * The picture for a piece of work: its cover or video thumbnail on the blue
 * plate, or a solid ink tile naming where it ran when it has neither.
 */
export const WorkPicture: React.FC<WorkPictureProps> = ({
  frontmatter,
  large = false,
}) => {
  const { coverImagePublicId, coverImageAlt, kind, url, venue } = frontmatter;
  const video = parseVideoUrl(url);
  // The large version sits on the item's own page, where nothing plays on click.
  const playBadge = !large && (kind === 'video' || video) && <PlayBadge />;

  if (coverImagePublicId) {
    return (
      <span className="riso-plate mb-3 mr-3">
        <Image
          bare
          className={pictureClass}
          publicId={coverImagePublicId}
          alt={large ? (coverImageAlt ?? '') : ''}
          loading={large ? 'eager' : 'lazy'}
          sizes={
            large
              ? '(max-width: 768px) 100vw, 768px'
              : '(max-width: 640px) 100vw, 240px'
          }
        />
        {playBadge}
      </span>
    );
  }

  const thumbnail = video && videoThumbnailUrl(video);
  if (thumbnail) {
    return (
      <span className="riso-plate mb-3 mr-3">
        <NextImage
          unoptimized
          className={pictureClass}
          src={thumbnail}
          alt=""
          width={480}
          height={360}
        />
        {playBadge}
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={clsxm(
        'text-on-fill @container relative mb-3 mr-3 flex aspect-[1200/630] items-end overflow-hidden',
        large ? 'p-5 md:p-8' : 'p-4',
        kind === 'press' ? 'bg-pink-fill' : 'bg-blue-fill'
      )}
    >
      <span
        className={clsxm(
          'riso-halftone absolute inset-x-0 top-0 mix-blend-normal [background-size:6px_6px]',
          large ? 'h-6' : 'h-3'
        )}
      />
      <span
        className={clsxm(
          'text-balance font-futura font-bold uppercase leading-[0.95] tracking-[-0.02em] [overflow-wrap:anywhere]',
          large
            ? 'text-[clamp(2rem,9vw,4.5rem)]'
            : 'text-[clamp(1rem,10cqw,1.75rem)]'
        )}
      >
        {venue ?? kindLabel(kind)}
      </span>
      {playBadge}
    </span>
  );
};
