/**
 * The tools listed on /tools.
 *
 * To add a tool, append an entry. To turn a plain link into an affiliate link,
 * swap `href` for the affiliate URL and set `affiliate: true` - the page then
 * marks the link `rel="sponsored"`.
 */

export const toolCategories = [
  'Build better products',
  'Stay in flow',
  'Podcasts and video',
  'Keep things running',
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
  /** Who should try it; completes the sentence "Best for ..." */
  bestFor: string;
  /** Button label. Lead with the offer the link gives the reader, if any. */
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
export const featuredToolSlug = 'mentionkit';

export const tools: Tool[] = [
  {
    slug: 'posthog',
    name: 'PostHog',
    // TODO: swap in the affiliate link and set `affiliate: true` once it arrives
    href: 'https://posthog.com',
    affiliate: false,
    category: 'Build better products',
    description:
      'PostHog is how I tracked down a bug that was quietly eating dozens of newsletter signups a week for six months. It runs the analytics on this site, with session replay, feature flags, and A/B tests in the same place.',
    bestFor:
      'product teams who want analytics, session replay, and experiments in one tool',
    cta: 'Try PostHog free',
    imagePublicId: 'tools/posthog',
    imageAlt: 'The PostHog homepage',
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
    category: 'Build better products',
    description:
      "Simple, privacy-first web analytics that fits on one screen. I switched this site from Google Analytics to Fathom back in 2020 and haven't missed the clutter.",
    bestFor:
      'site owners who want traffic numbers without tracking their visitors',
    cta: 'Get a $10 credit',
    imagePublicId: 'tools/fathom',
    imageAlt: 'The Fathom Analytics homepage',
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
    category: 'Build better products',
    description:
      'A searchable library of real app screenshots, organized by flow. When I need to see how other products handle a login or checkout screen, I start here.',
    bestFor:
      'designers and developers who want to see how other products solved it',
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
    category: 'Keep things running',
    description:
      'Email for developers. Every issue of Tiny Improvements, and the welcome email that may have sent you here, goes out through Resend and React Email.',
    bestFor: 'developers sending product email or a newsletter from code',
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
    href: 'https://wisprflow.ai/r?MIKE25496',
    affiliate: true,
    category: 'Stay in flow',
    description:
      'Voice-to-text for your Mac that understands code-speak surprisingly well: say "users slash mike" and you get users/mike. I use it constantly for notes to myself, rough designs, and messages to teammates.',
    bestFor: 'anyone who thinks faster than they type',
    cta: 'Try WisprFlow free',
    imagePublicId: 'tools/wisprflow',
    imageAlt: 'The WisprFlow homepage',
    readMore: {
      href: '/newsletter/developer-product-engineer-tech-stack-2026',
      label: 'My 2026 developer tech stack',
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
    bestFor: 'Mac users who live on the keyboard',
    cta: 'Get Raycast',
    imagePublicId: 'tools/raycast',
    imageAlt: 'The Raycast homepage',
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
      'The backbone of planning for my team. Claude Code reads and updates our Linear tickets as work gets done, so documentation happens along the way.',
    bestFor: 'software teams planning work together',
    cta: 'Try Linear',
    imagePublicId: 'tools/linear',
    imageAlt: 'The Linear homepage',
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
      "Podcast hosting I've never once had to worry about. I've hosted my shows here for years: starting a new one takes minutes, and getting listed in every major directory is dead easy.",
    bestFor: 'anyone starting a podcast, or hosting several',
    cta: 'Start a 14-day free trial',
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
    href: 'https://get.descript.com/mikebifulco',
    affiliate: true,
    category: 'Podcasts and video',
    description:
      "Edit audio and video like a text document. Delete a sentence from the transcript and it's gone from the recording, ums and uhhs included. I was an early adopter, and I've edited podcasts and videos with it for years.",
    bestFor:
      'podcasters and video makers who would rather edit text than waveforms',
    cta: 'Start free with Descript',
    imagePublicId: 'tools/descript',
    imageAlt: 'The Descript homepage',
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
      "Remote recording for podcasts and video interviews. I record APIs You Won't Hate on it: every guest is recorded locally, so a shaky connection doesn't ruin the take.",
    bestFor: 'podcasters whose guests are never in the same room',
    cta: 'Start free with Riverside',
    imagePublicId: 'tools/riverside',
    imageAlt: 'The Riverside homepage',
  },
  {
    slug: 'backblaze',
    name: 'Backblaze',
    href: 'https://secure.backblaze.com/r/00ponv',
    affiliate: true,
    category: 'Keep things running',
    description:
      "Set-it-and-forget-it cloud backup for your computer. Two is one, and one is none: Time Machine backs up to a NAS at home, and Backblaze is the copy that isn't in my house.",
    bestFor: "anyone with files they can't afford to lose",
    cta: 'Start a free backup trial',
    imagePublicId: 'tools/backblaze',
    imageAlt: 'The Backblaze computer backup page',
    readMore: {
      href: '/newsletter/take-my-money-tools-i-pay-for',
      label: 'Tools I pay for, and why',
    },
  },
  {
    slug: 'mentionkit',
    name: 'Mentionkit',
    href: 'https://mentionkit.com/?utm_source=mikebifulco&utm_medium=tools',
    affiliate: true,
    category: 'Build better products',
    description:
      "Social listening for developer products: it watches GitHub, Hacker News, Reddit, and more for mentions of your work, and filters out the noise. I pointed it at APIs You Won't Hate after a demo from its founder, and my inbox filled with GitHub conversations about openapi.tools.",
    bestFor:
      'DevRel, developer marketing, and product teams who want to know when someone mentions their work',
    cta: "See who's talking about your product",
    imagePublicId: 'sponsors/mentionkit/inbox',
    imageAlt:
      "The Mentionkit inbox for APIs You Won't Hate, showing GitHub mentions of openapi.tools",
  },
];
