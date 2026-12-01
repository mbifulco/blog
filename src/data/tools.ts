/**
 * The tools listed on /tools.
 *
 * To add a tool, append an entry. To turn a plain link into an affiliate link,
 * swap `href` for the affiliate URL and set `affiliate: true` - the page then
 * marks the link `rel="sponsored"` and labels it as an affiliate link.
 */

export const toolCategories = [
  'Know your users',
  'Stay in flow',
  'Podcasts and video',
  'Peace of mind',
] as const;

export type ToolCategory = (typeof toolCategories)[number];

export type Tool = {
  /** Stable id, used as the anchor (/tools#posthog) and in analytics events */
  slug: string;
  name: string;
  /** Where the title, picture, and button all go */
  href: string;
  /** True when `href` is an affiliate, referral, or sponsor link */
  affiliate: boolean;
  category: ToolCategory;
  /** One or two sentences, in my voice */
  description: string;
  /** Button label */
  cta: string;
  /**
   * Cloudinary public ID of a picture or GIF, shown on the blue plate at
   * 1200x630. Without one, the tool gets a solid ink tile with its name.
   */
  imagePublicId?: string;
  imageAlt?: string;
  /** Something I wrote about this tool */
  readMore?: { href: string; label: string };
};

/** The tool printed large at the top of the page */
export const featuredToolSlug = 'posthog';

export const tools: Tool[] = [
  {
    slug: 'posthog',
    name: 'PostHog',
    // TODO: swap in the affiliate link and set `affiliate: true` once it arrives
    href: 'https://posthog.com',
    affiliate: false,
    category: 'Know your users',
    description:
      'Product analytics, session replay, feature flags, and A/B tests in one place. It runs the analytics on this site and at Craftwork, and it is how I tracked down a bug that was quietly eating my newsletter signups.',
    cta: 'Try PostHog',
    imagePublicId: 'posts/posthog-helped-me-find-a-bug/cover',
    imageAlt: 'Cover art from my article about finding a bug with PostHog',
    readMore: {
      href: '/posts/posthog-helped-me-find-a-bug',
      label: 'How PostHog helped me find a bug',
    },
  },
  {
    slug: 'fathom',
    name: 'Fathom Analytics',
    href: 'https://usefathom.com/ref/DPSSYB',
    affiliate: true,
    category: 'Know your users',
    description:
      "Simple, privacy-first web analytics on a single page. I switched this site from Google Analytics to Fathom back in 2020 and haven't missed the clutter.",
    cta: 'Try Fathom',
    readMore: {
      href: '/posts/why-fathom-analytics',
      label: 'Why I switched to Fathom',
    },
  },
  {
    slug: 'mobbin',
    name: 'Mobbin',
    href: 'https://mobbin.com/?referrer_workspace_id=1a65606c-48bd-4922-aa2d-00c03ba1d853',
    affiliate: true,
    category: 'Know your users',
    description:
      'A hand-picked, searchable library of screenshots from well-designed apps, organized by workflow and feature. When I need to see how the best products handle a login or checkout screen, I start here.',
    cta: 'Browse Mobbin',
    imagePublicId: 'newsletters/jakobs-law-design-ux/mobbin',
    imageAlt: 'Mobbin screenshot',
    readMore: {
      href: '/newsletter/jakobs-law-design-ux',
      label: "Jakob's Law, and designing what people expect",
    },
  },
  {
    slug: 'resend',
    name: 'Resend',
    href: 'https://resend.com',
    affiliate: false,
    category: 'Stay in flow',
    description:
      'Email for developers. Every issue of Tiny Improvements, and the welcome email that may have sent you here, goes out through Resend and React Email.',
    cta: 'Try Resend',
    imagePublicId: 'newsletters/tools-i-love-resend-react-email/cover',
    imageAlt: 'Cover art from my newsletter about Resend and React Email',
    readMore: {
      href: '/newsletter/tools-i-love-resend-react-email',
      label: 'Tools I love: Resend and React Email',
    },
  },
  {
    slug: 'wisprflow',
    name: 'WisprFlow',
    href: 'https://ref.wisprflow.ai/mike-bifulco',
    affiliate: true,
    category: 'Stay in flow',
    description:
      'Voice-to-text for your Mac that understands code-speak surprisingly well. I use it constantly for notes to myself, rough designs, and messages to teammates.',
    cta: 'Try WisprFlow',
    readMore: {
      href: '/newsletter/developer-product-engineer-tech-stack-2026',
      label: 'My 2026 developer tech stack',
    },
  },
  {
    slug: 'superhuman',
    name: 'Superhuman',
    href: 'https://superhuman.com/ti',
    affiliate: true,
    category: 'Stay in flow',
    description:
      'An email client designed for speed. It works with my Gmail accounts and lets me triage, filter, and reply without getting pulled off course.',
    cta: 'Try Superhuman',
    imagePublicId: 'sponsors/superhuman/new-year-new-habits',
    imageAlt: 'Superhuman: new year, new habits',
    readMore: {
      href: '/newsletter/great-inbox-reset-for-founders',
      label: 'The great inbox reset',
    },
  },
  {
    slug: 'raycast',
    name: 'Raycast',
    href: 'https://www.raycast.com',
    affiliate: false,
    category: 'Stay in flow',
    description:
      'A replacement for Spotlight on macOS that is much more than a launcher. I use it for translations, looking up Tailwind classes, finding icons, and dozens of small utilities every day.',
    cta: 'Get Raycast',
    readMore: {
      href: '/newsletter/developer-product-engineer-tech-stack-2026',
      label: 'My 2026 developer tech stack',
    },
  },
  {
    slug: 'linear',
    name: 'Linear',
    href: 'https://linear.app',
    affiliate: false,
    category: 'Stay in flow',
    description:
      "The backbone of planning for my team. It's where our shared understanding of the work lives, for the humans and for the AI tools we point at it.",
    cta: 'Try Linear',
    readMore: {
      href: '/newsletter/developer-product-engineer-tech-stack-2026',
      label: 'My 2026 developer tech stack',
    },
  },
  {
    slug: 'transistor',
    name: 'Transistor.fm',
    href: 'https://transistor.fm/?via=mike-bifulco',
    affiliate: true,
    category: 'Podcasts and video',
    description:
      "Podcast hosting that never breaks. I've hosted my shows here for years: starting a new one takes minutes, and getting listed in every major directory is dead easy.",
    cta: 'Start a podcast',
    imagePublicId: 'newsletters/take-my-money-tools-i-pay-for/transistor-fm',
    imageAlt: 'A screenshot from my Transistor.fm dashboard',
    readMore: {
      href: '/newsletter/take-my-money-tools-i-pay-for',
      label: 'Tools I pay for, and why',
    },
  },
  {
    slug: 'descript',
    name: 'Descript',
    href: 'https://get.descript.com/09k9hymsebq1',
    affiliate: true,
    category: 'Podcasts and video',
    description:
      "Edit audio and video like a text document. Delete a sentence from the transcript and it's gone from the recording, ums and uhhs included.",
    cta: 'Try Descript',
    readMore: {
      href: '/newsletter/take-my-money-tools-i-pay-for',
      label: 'Tools I pay for, and why',
    },
  },
  {
    slug: 'riverside',
    name: 'Riverside',
    href: 'https://riverside.fm/?via=mike-bifulco',
    affiliate: true,
    category: 'Podcasts and video',
    description:
      'Remote recording for podcasts and video interviews. Everyone is recorded locally, so a shaky connection never ruins the take.',
    cta: 'Try Riverside',
  },
  {
    slug: 'backblaze',
    name: 'Backblaze',
    href: 'https://secure.backblaze.com/r/00ponv',
    affiliate: true,
    category: 'Peace of mind',
    description:
      "Set-it-and-forget-it cloud backup for your computer. Two is one, and one is none: this is my off-site copy, and it's well worth the price for peace of mind.",
    cta: 'Back up your computer',
    readMore: {
      href: '/newsletter/take-my-money-tools-i-pay-for',
      label: 'Tools I pay for, and why',
    },
  },
];
