import type { Icon } from '@components/icons';
import { useRouter } from 'next/router';
import posthog from 'posthog-js';

import { GooseNeck, GooseWalker } from '@components/GooseMark';
import {
  BlueskyIcon,
  GitHubIcon,
  MastodonIcon,
  PatreonIcon,
  RssIcon,
  ThreadsIcon,
  YouTubeIcon,
} from '@components/icons';
import Link from '@components/Link';
import { PreferredSource } from '@components/PreferredSource';
import { trackSponsorClick } from '@components/SponsorCTA/SponsorCTA';
import { topicLinks } from '@data/topicLinks';
import clsxm from '@utils/clsxm';
import config from '../config';

type FooterLinkItem = {
  label: string;
  href: string;
  icon?: Icon;
  /** Opens in a new tab */
  external?: boolean;
  /** A profile of Mike's, marked `rel="me"` */
  me?: boolean;
  onClick?: () => void;
};

type FooterGroup = {
  /** Reported as `group` with each click, so it outlives heading rewrites */
  key: string;
  heading: string;
  links: FooterLinkItem[];
};

const trackSocialClick = (platform: string, url: string) =>
  posthog.capture('social_link_clicked', { platform, url });

const social = (
  platform: string,
  label: string,
  href: string,
  icon: Icon
): FooterLinkItem => ({
  label,
  href,
  icon,
  external: true,
  me: true,
  onClick: () => trackSocialClick(platform, href),
});

const groups: FooterGroup[] = [
  {
    key: 'read',
    heading: 'Read',
    links: [
      { label: 'Newsletter', href: '/newsletter' },
      { label: 'Podcast', href: '/podcast' },
      ...topicLinks.map((topic) => ({ label: topic.title, href: topic.href })),
      { label: 'All topics', href: '/topics' },
    ],
  },
  {
    key: 'site',
    heading: 'Site',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Tools I love', href: '/tools' },
      { label: 'Projects', href: '/projects' },
      { label: 'Work around the web', href: '/work' },
      {
        label: 'Sponsor the newsletter',
        href: '/sponsor',
        external: true,
        onClick: () => trackSponsorClick('footer'),
      },
      { label: 'Sponsorships & Transparency', href: '/integrity' },
    ],
  },
  {
    key: 'elsewhere',
    heading: 'Find me online',
    links: [
      social(
        'bluesky',
        'Bluesky',
        'https://bsky.app/profile/mikebifulco.com',
        BlueskyIcon
      ),
      social(
        'youtube',
        'YouTube',
        'https://www.youtube.com/c/MikeBifulco',
        YouTubeIcon
      ),
      social('github', 'GitHub', 'https://github.com/mbifulco', GitHubIcon),
      social(
        'mastodon',
        'Mastodon',
        'https://hachyderm.io/@irreverentmike',
        MastodonIcon
      ),
      social(
        'threads',
        'Threads',
        'https://threads.net/@irreverentmike',
        ThreadsIcon
      ),
      social(
        'patreon',
        'Patreon',
        'https://patreon.com/tinyimprovements',
        PatreonIcon
      ),
      {
        label: 'RSS',
        href: '/rss.xml',
        icon: RssIcon,
        external: true,
        onClick: () => trackSocialClick('rss', '/rss.xml'),
      },
    ],
  },
];

const linkClass =
  'text-riso-blue hover:text-riso-pink inline-flex items-center gap-2 py-1.5 font-futura font-bold';

const FooterLink: React.FC<{
  item: FooterLinkItem;
  group: string;
  className?: string;
}> = ({ item, group, className = linkClass }) => (
  <Link
    className={clsxm(className, item.icon && 'hover:no-underline')}
    href={item.href}
    {...(item.external && {
      target: '_blank',
      rel: item.me ? 'me noopener noreferrer' : 'noopener noreferrer',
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
    {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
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
              I&apos;m a {config.employer.role.toLowerCase()} at{' '}
              {config.employer.name ? (
                <Link
                  href={config.employer.url ?? ''}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {config.employer.name}
                </Link>
              ) : (
                <em>{config.employer.teaser.toLowerCase()}&hellip;</em>
              )}
              {config.employer.name && '.'} I write {config.newsletter.title}, a
              weekly newsletter for product builders: a single, tiny idea to
              help you build better products.
            </p>
            <FooterLink
              group="about"
              className="border-pink-fill bg-pink-fill text-on-fill hover:border-blue-fill hover:bg-blue-fill hover:text-on-fill focus-visible:border-blue-fill focus-visible:bg-blue-fill inline-flex min-h-11 items-center border-2 px-4 py-2 font-futura text-[0.8rem] font-bold uppercase tracking-[0.1em] no-underline transition-colors hover:no-underline"
              item={{
                label: `Subscribe to ${config.newsletter.title}`,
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
            <nav key={group.key} aria-label={group.heading}>
              <h2 className={headingClass}>{group.heading}</h2>
              <ul className="m-0 list-none p-0">
                {group.links.map((item) => (
                  <li key={item.href} className="m-0">
                    <FooterLink item={item} group={group.key} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-riso-blue/30 text-ink-muted relative mt-10 flex flex-col gap-x-6 gap-y-2 border-t pt-6 text-xs md:flex-row md:flex-wrap md:items-center">
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full right-2 sm:right-6"
          >
            <GooseNeck className="h-12 w-auto sm:h-14" />
          </span>
          {/* A page built before New Year's can hydrate after it */}
          <span suppressHydrationWarning>
            © 2019–{new Date().getFullYear()} Mike Bifulco
          </span>
          <span id="disclaimer" className="font-serif">
            The writing and other material published here reflect my own
            opinions, and not necessarily those of my employer
            {config.employer.name && ` (${config.employer.name})`}.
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
