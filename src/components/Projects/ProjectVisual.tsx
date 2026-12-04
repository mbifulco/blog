import type { ComponentProps } from 'react';

import { Image } from '@components/Image';
import Link from '@components/Link';
import clsxm from '@utils/clsxm';

type ProjectVisualProps = {
  title: string;
  coverImagePublicId?: string;
  /** Props for the link the visual shares with the title; omit for an unlinked project */
  link?: ComponentProps<typeof Link>;
  /** Print the name tile in pink ink instead of blue */
  pink?: boolean;
  /** Size the picture for the full width of the list instead of a column */
  large?: boolean;
};

/**
 * The picture beside a project: its cover on the blue plate, or a solid ink
 * tile with its name when it has no cover yet. Decorative; the title carries
 * the link for assistive tech.
 */
export const ProjectVisual: React.FC<ProjectVisualProps> = ({
  title,
  coverImagePublicId,
  link,
  pink = false,
  large = false,
}) => {
  const content = coverImagePublicId ? (
    <Image
      bare
      className="border-riso-blue/30 w-full border"
      publicId={coverImagePublicId}
      alt=""
      height={630}
      width={1200}
      sizes={
        large
          ? '(max-width: 768px) 100vw, 768px'
          : '(max-width: 640px) 100vw, 360px'
      }
    />
  ) : (
    <span
      className={clsxm(
        'text-on-fill @container relative flex aspect-[1200/630] items-end overflow-hidden transition-colors duration-300',
        large ? 'p-5 md:p-8' : 'p-4',
        pink ? 'bg-pink-fill' : 'bg-blue-fill',
        link && (pink ? 'group-hover:bg-blue-fill' : 'group-hover:bg-pink-fill')
      )}
    >
      <span
        aria-hidden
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
        {title}
      </span>
    </span>
  );

  const className = clsxm(
    'group mb-3 mr-3 block no-underline',
    coverImagePublicId && 'riso-plate'
  );

  return link ? (
    <Link
      {...link}
      data-project-visual
      className={className}
      aria-hidden
      tabIndex={-1}
    >
      {content}
    </Link>
  ) : (
    <div data-project-visual className={className} aria-hidden>
      {content}
    </div>
  );
};
