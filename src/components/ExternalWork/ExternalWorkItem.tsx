import type { DocumentSummary } from '@data/content-types';
import type { Work } from '@lib/work-types';

import Link from '@components/Link';
import { workPath } from '@lib/work-types';
import { WorkMeta } from './WorkMeta';
import { WorkPicture } from './WorkPicture';

type ExternalWorkItemProps = {
  work: DocumentSummary<Work>;
  headingLevel?: 'h2' | 'h3';
};

/** One entry in a list of work published elsewhere, linked to its page here. */
const ExternalWorkItem: React.FC<ExternalWorkItemProps> = ({
  work,
  headingLevel: HeadingTag = 'h2',
}) => {
  const { slug, frontmatter } = work;
  const { title, excerpt } = frontmatter;
  const href = workPath(slug);

  return (
    <article className="grid min-w-0 max-w-full items-start gap-x-8 gap-y-4 sm:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Decorative: the title carries the link for assistive tech. */}
      <Link
        href={href}
        aria-hidden
        tabIndex={-1}
        className="block no-underline"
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
