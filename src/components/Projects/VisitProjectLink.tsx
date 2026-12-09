import type { ComponentProps } from 'react';

import Link from '@components/Link';
import clsxm from '@utils/clsxm';

type VisitProjectLinkProps = ComponentProps<typeof Link> & {
  title: string;
  /** Solid fill, for the one primary action on a page */
  solid?: boolean;
};

export const VisitProjectLink: React.FC<VisitProjectLinkProps> = ({
  title,
  solid = false,
  className,
  ...props
}) => (
  <Link
    {...props}
    className={clsxm(
      'inline-flex min-h-11 items-center border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline',
      solid
        ? 'border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill focus-visible:border-blue-fill focus-visible:bg-blue-fill'
        : 'border-riso-blue text-riso-blue hover:border-pink-fill hover:bg-pink-fill hover:text-on-fill focus-visible:border-pink-fill focus-visible:bg-pink-fill focus-visible:text-on-fill',
      className
    )}
  >
    Visit {title}
    <span aria-hidden className="ml-2">
      &rarr;
    </span>
    <span className="sr-only"> (opens in a new tab)</span>
  </Link>
);
