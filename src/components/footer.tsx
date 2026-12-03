import { useRouter } from 'next/router';
import posthog from 'posthog-js';

import { GooseWalker } from '@components/GooseMark';
import Link from '@components/Link';
import { topics } from '@components/Navbar/Navbar';
import { PreferredSource } from '@components/PreferredSource';
import config from '../config';

type FooterLinkItem = {
  label: string;
  href: string;
  /** Opens in a new tab; `rel` adds to the default `noopener noreferrer` */
  external?: boolean;
  rel?: string;
  onClick?: () => void;
};

type FooterGroup = { heading: string; links: FooterLinkItem[] };

const social = (
  platform: string,
  label: string,
  href: string
): FooterLinkItem => ({
  label,
  href,
  external: true,
  rel: 'me',
  onClick: () =>
    posthog.capture('social_link_clicked', { platform, url: href }),
});

const groups: FooterGroup[] = [
  {
    heading: 'Read',
    links: [
      { label: 'Newsletter', href: '/newsletter' },
      { label: 'Podcast', href: '/podcast' },
      ...topics.map((topic) => ({ label: topic.title, href: topic.href })),
      { label: 'All topics', href: '/topics' },
    ],
  },
  {
    heading: 'Site',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Tools I love', href: '/tools' },
      {
        label: 'Sponsor the newsletter',
        href: '/sponsor',
        external: true,
        onClick: () =>
          posthog.capture('sponsor_cta_clicked', { location: 'footer' }),
      },
      { label: 'Sponsorships & Transparency', href: '/integrity' },
    ],
  },
  {
    heading: 'Elsewhere',
    links: [
      social('bluesky', 'Bluesky', 'https://bsky.app/profile/mikebifulco.com'),
      social('youtube', 'YouTube', 'https://www.youtube.com/c/MikeBifulco'),
      social('github', 'GitHub', 'https://github.com/mbifulco'),
      social('mastodon', 'Mastodon', 'https://hachyderm.io/@irreverentmike'),
      social('threads', 'Threads', 'https://threads.net/@irreverentmike'),
      social('patreon', 'Patreon', 'https://patreon.com/tinyimprovements'),
      { label: 'RSS', href: '/rss.xml', external: true },
    ],
  },
];

const linkClass =
  'text-riso-blue hover:text-riso-pink inline-block py-1 font-futura font-bold';

const FooterLink: React.FC<{
  item: FooterLinkItem;
  group: string;
  className?: string;
}> = ({ item, group, className = linkClass }) => (
  <Link
    className={className}
    href={item.href}
    {...(item.external && {
      target: '_blank',
      rel: ['noopener noreferrer', item.rel].filter(Boolean).join(' '),
    })}
    onClick={() => {
      posthog.capture('footer_link_clicked', {
        label: item.label,
        href: item.href,
        group,
      });
      item.onClick?.();
    }}
  >
    {item.label}
  </Link>
);

const headingClass = 'text-ink m-0 mb-2 font-futura text-base font-bold';

const Footer = () => {
  const router = useRouter();

  return (
    <footer className="border-riso-blue bg-tint-blue relative mt-24 border-t-2">
      <GooseWalker />
      <div className="text-ink mx-auto max-w-6xl px-4 pb-10 pt-12 text-sm">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col items-start gap-3 md:col-span-1">
            <h2 className={headingClass}>Mike Bifulco</h2>
            <p className="m-0 max-w-[40ch] text-pretty font-serif text-base leading-relaxed">
              I&apos;m a {config.employer.role} at{' '}
              <Link
                href={config.employer.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {config.employer.name}
              </Link>
              . I write 💌 Tiny Improvements, a weekly newsletter for product
              builders: a single, tiny idea to help you build better products.
            </p>
            <FooterLink
              group="about"
              className="border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill hover:text-on-fill focus-visible:border-blue-fill focus-visible:bg-blue-fill inline-flex min-h-11 items-center border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline"
              item={{
                label: 'Subscribe to 💌 Tiny Improvements',
                href: '/subscribe',
              }}
            />
            <FooterLink
              group="about"
              item={{
                label: config.author.email,
                href: `mailto:${config.author.email}`,
              }}
            />
          </div>

          {groups.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className={headingClass}>{group.heading}</h2>
              <ul className="m-0 list-none p-0">
                {group.links.map((item) => (
                  <li key={item.href} className="m-0">
                    <FooterLink
                      item={item}
                      group={group.heading.toLowerCase()}
                    />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-riso-blue/30 text-ink-muted mt-10 flex flex-col gap-x-6 gap-y-2 border-t pt-6 text-xs md:flex-row md:flex-wrap md:items-center">
          <span>© 2019–{new Date().getFullYear()} Mike Bifulco</span>
          <span id="disclaimer">
            Opinions here are my own, not {config.employer.name}&apos;s.
          </span>
          <span>
            Source code on{' '}
            <Link
              href="https://github.com/mbifulco/blog"
              target="_blank"
              rel="noreferrer noopener"
            >
              GitHub
            </Link>
            .
          </span>
          <PreferredSource />
        </div>

        {router.pathname !== '/' && (
          <p
            aria-hidden
            className="m-0 mt-12 select-none font-dumpling text-[clamp(2.5rem,11vw,7.5rem)] uppercase leading-[0.85]"
          >
            <span className="riso-mis" data-text="Mike Bifulco">
              Mike Bifulco
            </span>
          </p>
        )}
      </div>
    </footer>
  );
};

export default Footer;
