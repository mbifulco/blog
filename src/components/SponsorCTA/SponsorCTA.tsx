import posthog from 'posthog-js';

import Link from '@components/Link';

type SponsorCTAProps = {
  /** Where this CTA sits, reported with the click event */
  location: string;
};

const SponsorCTA = ({ location }: SponsorCTAProps) => {
  const handleSponsorClick = () => {
    posthog.capture('sponsor_cta_clicked', { location });
  };

  return (
    <p>
      Get in touch to &rarr;{' '}
      <Link
        className="text-riso-pink inline font-bold"
        href="/sponsor"
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleSponsorClick}
      >
        Sponsor Tiny Improvements
      </Link>
    </p>
  );
};

export default SponsorCTA;
