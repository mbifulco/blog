import posthog from 'posthog-js';

import Link from '@components/Link';

type SponsorLocation = 'footer' | 'newsletter_page' | 'integrity_page';

export const trackSponsorClick = (location: SponsorLocation) =>
  posthog.capture('sponsor_cta_clicked', { location });

type SponsorCTAProps = {
  /** Where this CTA sits, reported with the click event */
  location: SponsorLocation;
};

const SponsorCTA = ({ location }: SponsorCTAProps) => {
  return (
    <p>
      Get in touch to &rarr;{' '}
      <Link
        className="text-riso-pink inline font-bold"
        href="/sponsor"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackSponsorClick(location)}
      >
        Sponsor Tiny Improvements
      </Link>
    </p>
  );
};

export default SponsorCTA;
