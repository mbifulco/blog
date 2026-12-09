import { useState } from 'react';
import { usePathname } from 'next/navigation';

export type NewsletterModalTrigger = 'fab';

// These pages have their own call to action; the announcement bar and the
// floating subscribe button stay off them so they don't compete with it.
const NO_NEWSLETTER_PROMPTS_ON_PATHS = ['/tools'];

export const useHideNewsletterPrompts = () => {
  const pathname = usePathname();
  return !!pathname && NO_NEWSLETTER_PROMPTS_ON_PATHS.includes(pathname);
};

/** Open state for the newsletter modal, which only the floating button opens. */
export const useNewsletterModalTrigger = () => {
  const [openedBy, setOpenedBy] = useState<NewsletterModalTrigger | null>(null);

  const open = (trigger: NewsletterModalTrigger) => setOpenedBy(trigger);
  const dismiss = () => setOpenedBy(null);

  return { isOpen: openedBy !== null, openedBy, open, dismiss };
};
