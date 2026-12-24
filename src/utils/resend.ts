import type { CreateContactResponse } from 'resend';
import { Resend } from 'resend';
import { z } from 'zod';

import { env } from './env';
import { paginate } from './resend/pagination';

// Custom response type to handle already subscribed case
export type SubscribeResponse =
  | CreateContactResponse
  | {
      data: null;
      error: {
        name: 'already_subscribed';
        message: string;
      };
    };

export const resend = new Resend(env.RESEND_API_KEY);

export const ContactEvents = {
  ContactCreated: 'contact.created',
  ContactDeleted: 'contact.deleted',
  ContactUpdated: 'contact.updated',
} as const;

export const EmailEvents = {
  EmailBounced: 'email.bounced',
  EmailClicked: 'email.clicked',
  EmailComplained: 'email.complained',
  EmailDelivered: 'email.delivered',
  EmailDeliveryDelayed: 'email.delivery_delayed',
  EmailOpened: 'email.opened',
  EmailSent: 'email.sent',
} as const;

export type EmailEventType = (typeof EmailEvents)[keyof typeof EmailEvents];
export type ContactEventType =
  (typeof ContactEvents)[keyof typeof ContactEvents];

/**
 * The data structure of the event payload sent by the webhook for events related to emails.
 * @typedef EmailEventData
 * @type {object}
 * @property {string} created_at - The timestamp when the event occurred.
 * @property {string} email_id - The ID of the email.
 * @property {string} from - The email address of the sender.
 * @property {string} subject - The subject of the email.
 * @property {string[]} to - The email address(es) of the recipient(s).
 */
export type EmailEventData = {
  created_at: string;
  email_id: string;
  from: string;
  subject: string;
  to: string[];
  bounce?: {
    type?: 'Permanent' | 'Transient' | 'Undetermined';
    subType?: string;
    message?: string;
  };
};

/**
 * Custom property value type for contact properties.
 */
export type ContactPropertyValue =
  | {
      type: 'string';
      value: string;
    }
  | {
      type: 'number';
      value: number;
    };

/**
 * The data structure of the event payload sent by the webhook for events related to contacts.
 * @typedef ContactEventData
 * @type {object}
 * @property {string} audience_id - The ID of the audience (deprecated - use segment_id).
 * @property {string} segment_id - The ID of the segment (replaces audience_id in new API).
 * @property {string} created_at - The timestamp when the event occurred.
 * @property {string} email - The email address of the contact.
 * @property {string} first_name - The first name of the contact.
 * @property {string} last_name - The last name of the contact.
 * @property {string} id - The Resend ID of the contact.
 * @property {boolean} unsubscribed - Whether the contact has unsubscribed.
 * @property {string} updated_at - The timestamp when the contact was last updated.
 * @property {object} properties - Custom properties for the contact (key-value pairs).
 *
 */
export type ContactEventData = {
  /** @deprecated Use segment_id instead */
  audience_id?: string;
  segment_id?: string;
  created_at: string;
  email: string;
  first_name?: string;
  last_name?: string;
  id: string;
  unsubscribed: boolean;
  updated_at: string;
  properties?: Record<string, ContactPropertyValue>;
};

export type EmailEvent = {
  type: EmailEventType;
  data: EmailEventData;
};

export type ContactEvent = {
  type: ContactEventType;
  data: ContactEventData;
};

export type WebhookEvent = EmailEvent | ContactEvent;

export function isContactEvent(event: WebhookEvent): event is ContactEvent {
  if (
    event.type === ContactEvents.ContactCreated ||
    event.type === ContactEvents.ContactUpdated ||
    event.type === ContactEvents.ContactDeleted
  ) {
    return true;
  }
  return false;
}

export function isEmailEvent(event: WebhookEvent): event is EmailEvent {
  if (
    event.type === EmailEvents.EmailBounced ||
    event.type === EmailEvents.EmailClicked ||
    event.type === EmailEvents.EmailComplained ||
    event.type === EmailEvents.EmailDelivered ||
    event.type === EmailEvents.EmailDeliveryDelayed ||
    event.type === EmailEvents.EmailOpened ||
    event.type === EmailEvents.EmailSent
  ) {
    return true;
  }
  return false;
}

export const subscribeSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  // Anti-spam fields (optional for backwards compatibility)
  honeypot: z.string().optional(),
  formLoadedAt: z.number().optional(),
  // Cloudflare Turnstile token. Optional at the schema level so a missing
  // token is handled as a silent fake-success in the mutation (not a zod 400).
  turnstileToken: z.string().optional(),
});

// Minimum time in milliseconds between form load and submission
// Bots typically submit instantly; real users can still submit quickly via autofill
const MIN_FORM_SUBMISSION_TIME_MS = 500;

/**
 * Check if a first name looks like spam (random characters, "abc", etc.)
 * This runs server-side as a second layer of defense
 */
export function isSpamFirstName(name: string | undefined): boolean {
  if (!name || name.length === 0) return false;

  const normalized = name.trim().toLowerCase();

  // Exact match for known spam patterns
  if (normalized === 'abc') return true;

  // Short names with no vowels (2-4 chars like "xyz", "bcdf")
  if (normalized.length >= 2 && normalized.length <= 4) {
    const hasVowel = /[aeiou]/.test(normalized);
    if (!hasVowel) return true;
  }

  // Check for mixed case pattern (e.g., VKvNcRvi, mtpDQVeZaqb)
  // Require 3+ case transitions to avoid flagging legitimate names like McDonald, OBrien, DeMarco
  const caseTransitions = (name.match(/[a-z][A-Z]/g) || []).length;
  const hasExcessiveCaseTransitions = caseTransitions >= 3;

  // Check for excessive consonants (>4 in a row)
  const hasExcessiveConsonants =
    /[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}/.test(name);

  // Check vowel ratio (should have at least 20% vowels in a normal name)
  const vowelCount = (name.match(/[aeiouAEIOU]/g) || []).length;
  const vowelRatio = vowelCount / name.length;
  const hasLowVowelRatio = vowelRatio < 0.2 && name.length > 4;

  return (
    hasExcessiveCaseTransitions || hasExcessiveConsonants || hasLowVowelRatio
  );
}

/**
 * Check if the form was submitted too quickly (likely a bot)
 */
export function isFormSubmittedTooFast(
  formLoadedAt: number | undefined
): boolean {
  if (!formLoadedAt) return false; // Can't check if no timestamp provided

  const submissionTime = Date.now();
  const timeDiff = submissionTime - formLoadedAt;

  return timeDiff < MIN_FORM_SUBMISSION_TIME_MS;
}

/**
 * Check if honeypot field was filled (should be empty for real users)
 */
export function isHoneypotFilled(honeypot: string | undefined): boolean {
  return Boolean(honeypot && honeypot.length > 0);
}

type SubscribeArgs = z.infer<typeof subscribeSchema>;

/**
 * Remove a contact from the newsletter audience by email address.
 * Idempotent: not_found is treated as success.
 * Never throws — errors are logged and swallowed so callers (e.g. webhooks) can still return HTTP 200.
 */
export async function deleteContactByEmail(email: string): Promise<void> {
  try {
    const response = await resend.contacts.remove({
      email,
      audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
    });

    if (response.error) {
      if (response.error.name === 'not_found') {
        // Contact is already gone — idempotent, treat as success
        return;
      }
      console.error('Error deleting contact by email:', response.error);
    }
  } catch (error) {
    console.error('Error deleting contact by email:', error);
  }
}

export type SubscriptionStatus = 'subscribed' | 'not_subscribed' | 'unknown';

export async function getSubscriptionStatus(
  email: string
): Promise<SubscriptionStatus> {
  try {
    const response = await resend.contacts.get({
      email,
      audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
    });

    if (response.error) {
      return response.error.name === 'not_found' ? 'not_subscribed' : 'unknown';
    }
    return response.data && !response.data.unsubscribed
      ? 'subscribed'
      : 'not_subscribed';
  } catch {
    return 'unknown';
  }
}

// Counting subscribers walks every page of the audience (one Resend request
// per 100 contacts), so the result is kept briefly and shared between callers.
const SUBSCRIBER_COUNT_TTL_MS = 60 * 1000;

let cachedSubscriberCount: { count: number; expiresAt: number } | null = null;
let pendingSubscriberCount: Promise<number | undefined> | null = null;

export const clearSubscriberCountCache = () => {
  cachedSubscriberCount = null;
  pendingSubscriberCount = null;
};

const fetchSubscriberCount = async () => {
  try {
    let subscribedCount = 0;
    const contacts = paginate((page) =>
      resend.contacts.list({
        audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
        ...page,
      })
    );
    for await (const contact of contacts) {
      // leave out unsubscribed contacts
      if (contact.unsubscribed === false) {
        subscribedCount += 1;
      }
    }
    return subscribedCount;
  } catch (error) {
    console.error('Error getting subscriber count:');
    console.error(error);
  }
};

export const getSubscriberCount = async () => {
  if (cachedSubscriberCount && cachedSubscriberCount.expiresAt > Date.now()) {
    return cachedSubscriberCount.count;
  }

  // Callers that arrive while a count is running wait for it instead of
  // starting another walk through the audience.
  if (!pendingSubscriberCount) {
    const request = fetchSubscriberCount().then((count) => {
      // A cleared cache means this count started before a change; don't keep it.
      if (pendingSubscriberCount === request) {
        pendingSubscriberCount = null;
        // Failed counts are not cached, so the next caller tries again.
        if (count !== undefined) {
          cachedSubscriberCount = {
            count,
            expiresAt: Date.now() + SUBSCRIBER_COUNT_TTL_MS,
          };
        }
      }
      return count;
    });
    pendingSubscriberCount = request;
  }
  return pendingSubscriberCount;
};

const BAD_DOMAINS = ['mailinator.com', 'abhoward.site', 'apexgunparts.space'];

export const emailIsBad = (email: string) => {
  const localPart = email.split('@')[0];
  const domain = email.split('@')[1]?.toLowerCase();
  const hasIntegerLocalPart = /^\d+$/.test(localPart);
  return BAD_DOMAINS.includes(domain) || hasIntegerLocalPart;
};

/**
 * return a "success" response in cases where the email is from a bad domain
 */
export const fakeSubscribe = async (subscriber: SubscribeArgs) => {
  if (emailIsBad(subscriber.email)) {
    return {
      success: true,
    };
  }
};

export const subscribe = async (
  subscriber: SubscribeArgs
): Promise<SubscribeResponse> => {
  // if the email is from a bad domain, return a fake response
  // so the form looks happy and the abuser can buzz off thinking they were successful
  if (emailIsBad(subscriber.email)) {
    return {
      data: {
        id: '123',
      },
      error: null,
    } as CreateContactResponse;
  }

  try {
    // First, check if the contact already exists
    const existingContact = await resend.contacts.get({
      email: subscriber.email,
      audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
    });

    // If contact exists and is not unsubscribed, return a special response
    if (existingContact.data && !existingContact.data.unsubscribed) {
      return {
        data: null,
        error: {
          name: 'already_subscribed' as const,
          message: `You're already subscribed with ${subscriber.email}! Check your inbox for previous newsletters.`,
        },
      };
    }

    // If contact exists but is unsubscribed, we could potentially update them
    // For now, we'll proceed with creating/updating the contact
    const res = await resend.contacts.create({
      audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
      ...subscriber,
    });

    if (res.error) {
      throw new Error(`${res.error.name}: ${res.error.message}`);
    }

    // The new subscriber should show up in the next count
    clearSubscriberCountCache();
    return res;
  } catch (error: unknown) {
    // If the error is that the contact doesn't exist, that's fine - proceed with creation
    const errorObj = error as Error;
    if (
      errorObj?.message?.includes('not_found') ||
      errorObj?.name === 'not_found'
    ) {
      try {
        const res = await resend.contacts.create({
          audienceId: env.RESEND_NEWSLETTER_AUDIENCE_ID,
          ...subscriber,
        });

        if (res.error) {
          throw new Error(`${res.error.name}: ${res.error.message}`, {
            cause: error,
          });
        }

        clearSubscriberCountCache();
        return res;
      } catch (createError) {
        console.error('Error creating contact:');
        console.error(createError);
        throw createError;
      }
    }

    console.error('Error subscribing:');
    console.error(error);
    throw error;
  }
};
