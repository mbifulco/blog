import type { DocumentSummary } from '@data/content-types';
import type { Work } from '@lib/work-types';
import NextImage from 'next/image';

import { Image } from '@components/Image';
import Link from '@components/Link';
import {
  kindLabel,
  parseVideoUrl,
  videoThumbnailUrl,
  workPath,
} from '@lib/work-types';
import clsxm from '@utils/clsxm';
import { WorkMeta } from './WorkMeta';

type ExternalWorkItemProps = {
  work: DocumentSummary<Work>;
  headingLevel?: 'h2' | 'h3';
};

const pictureClass =
  'border-riso-blue/30 aspect-[1200/630] w-full border object-cover';

const WorkPicture: React.FC<Pick<Work, 'frontmatter'>> = ({ frontmatter }) => {
  const { coverImagePublicId, kind, url } = frontmatter;
  if (coverImagePublicId) {
    return (
      <Image
        bare
        className={pictureClass}
        publicId={coverImagePublicId}
        alt=""
        sizes="(max-width: 640px) 100vw, 240px"
      />
    );
  }

  const video = parseVideoUrl(url);
  const thumbnail = video && videoThumbnailUrl(video);
  if (thumbnail) {
    return (
      <NextImage
        unoptimized
        className={pictureClass}
        src={thumbnail}
        alt=""
        width={480}
        height={360}
      />
    );
  }

  return (
    <span className="bg-blue-fill text-on-fill relative flex aspect-[1200/630] items-end overflow-hidden p-4">
      <span className="riso-halftone absolute inset-x-0 top-0 h-3 mix-blend-normal [background-size:6px_6px]" />
      <span className="font-futura text-2xl font-bold uppercase leading-none">
        {kindLabel(kind)}
      </span>
    </span>
  );
};

/** One entry in a list of work published elsewhere, linked to its page here. */
const ExternalWorkItem: React.FC<ExternalWorkItemProps> = ({
  work,
  headingLevel: HeadingTag = 'h2',
}) => {
  const { slug, frontmatter } = work;
  const { title, excerpt, coverImagePublicId, url } = frontmatter;
  const href = workPath(slug);
  const video = parseVideoUrl(url);
  const hasPicture =
    coverImagePublicId ?? (video ? videoThumbnailUrl(video) : null);

  return (
    <article className="grid min-w-0 max-w-full items-start gap-x-8 gap-y-4 sm:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Decorative: the title carries the link for assistive tech. */}
      <Link
        href={href}
        aria-hidden
        tabIndex={-1}
        className={clsxm(
          'mb-3 mr-3 block no-underline',
          hasPicture && 'riso-plate'
        )}
      >
        <WorkPicture frontmatter={frontmatter} />
      </Link>
      <div className="flex min-w-0 flex-col gap-2">
        <HeadingTag className="m-0 text-balance font-futura text-xl font-bold leading-tight tracking-[-0.01em]">
          <Link
            href={href}
            className="text-riso-blue hover:text-riso-pink hover:no-underline"
          >
            {title}
          </Link>
        </HeadingTag>
        <p className="text-ink-muted m-0 text-pretty font-serif text-lg leading-snug">
          {excerpt}
        </p>
        <WorkMeta {...frontmatter} />
      </div>
    </article>
  );
};

export default ExternalWorkItem;
