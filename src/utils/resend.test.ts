import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  clearSubscriberCountCache,
  ContactEvents,
  deleteContactByEmail,
  EmailEvents,
  emailIsBad,
  fakeSubscribe,
  getSubscriberCount,
  isContactEvent,
  isEmailEvent,
  resend,
  subscribe,
  subscribeSchema,
} from './resend';

// Mock the env module to avoid environment variable validation issues
vi.mock('./env', () => ({
  env: {
    RESEND_API_KEY: 'test-resend-key',
    RESEND_NEWSLETTER_AUDIENCE_ID: 'test-audience-id',
    RESEND_SIGNING_SECRET: 'test-signing-secret',
  },
}));

// Mock the Resend SDK
vi.mock('resend', () => ({
  Resend: vi.fn(function () {
    return {
      contacts: {
        create: vi.fn(),
        list: vi.fn(),
        get: vi.fn(),
        remove: vi.fn(),
      },
    };
  }),
}));

describe('emailIsBad', () => {
  it('should return true for mailinator.com domain', () => {
    const result = emailIsBad('test@mailinator.com');
    expect(result).toBe(true);
  });

  it('should return true for abhoward.site domain', () => {
    const result = emailIsBad('test@abhoward.site');
    expect(result).toBe(true);
  });

  it('should return true for apexgunparts.space domain', () => {
    const result = emailIsBad('4@apexgunparts.space');
    expect(result).toBe(true);
  });

  it('should return true for emails with an integer local part', () => {
    const result = emailIsBad('123456@example.com');
    expect(result).toBe(true);
  });

  it('should return false for legitimate email domains', () => {
    const legitimateEmails = [
      'user@gmail.com',
      'test@example.com',
      'hello@company.org',
      'contact@domain.net',
    ];

    legitimateEmails.forEach((email) => {
      const result = emailIsBad(email);
      expect(result).toBe(false);
    });
  });

  it('should handle case insensitivity correctly', () => {
    const result = emailIsBad('test@MAILINATOR.COM');
    expect(result).toBe(true); // Domains are case-insensitive, so this should be caughtt
  });

  it('should handle emails with subdomains', () => {
    const result = emailIsBad('test@sub.mailinator.com');
    expect(result).toBe(false); // Should only match exact domain
  });

  it('should handle emails with plus signs and dots', () => {
    const result = emailIsBad('test+tag@mailinator.com');
    expect(result).toBe(true);
  });

  it('should handle empty string gracefully', () => {
    // This will cause split('@')[1] to be undefined, making includes() return false
    const result = emailIsBad('');
    expect(result).toBe(false);
  });

  it('should handle malformed email addresses', () => {
    // These should return false rather than throw
    const result1 = emailIsBad('notanemail');
    const result2 = emailIsBad('@mailinator.com'); // This actually returns true because split('@')[1] = 'mailinator.com'
    const result3 = emailIsBad('@example.com'); // This should return false
    expect(result1).toBe(false);
    expect(result2).toBe(true); // Fixed expectation
    expect(result3).toBe(false);
  });
});

describe('fakeSubscribe', () => {
  it('should return success for bad domain emails', async () => {
    const badSubscriber = {
      email: 'test@mailinator.com',
      firstName: 'Test',
      lastName: 'User',
    };

    const result = await fakeSubscribe(badSubscriber);
    expect(result).toEqual({
      success: true,
    });
  });

  it('should return undefined for legitimate email domains', async () => {
    const legitimateSubscriber = {
      email: 'user@gmail.com',
      firstName: 'John',
      lastName: 'Doe',
    };

    const result = await fakeSubscribe(legitimateSubscriber);
    expect(result).toBeUndefined();
  });

  it('should return success for bad domain emails without optional fields', async () => {
    const badSubscriber = {
      email: 'test@mailinator.com',
    };

    const result = await fakeSubscribe(badSubscriber);
    expect(result).toEqual({
      success: true,
    });
  });

  it('should return undefined for legitimate emails without optional fields', async () => {
    const legitimateSubscriber = {
      email: 'user@example.com',
    };

    const result = await fakeSubscribe(legitimateSubscriber);
    expect(result).toBeUndefined();
  });

  it('should handle case insensitivity in domain checking', async () => {
    const badSubscriber = {
      email: 'test@MAILINATOR.COM',
      firstName: 'Test',
    };

    const result = await fakeSubscribe(badSubscriber);
    expect(result).toEqual({
      success: true,
    }); // Domains are case-insensitive, so this should be caught
  });

  it('should return success for abhoward.site domain', async () => {
    const result = await fakeSubscribe({ email: 'test@abhoward.site' });
    expect(result).toEqual({ success: true });
  });

  it('should return success for apexgunparts.space domain', async () => {
    const result = await fakeSubscribe({ email: '4@apexgunparts.space' });
    expect(result).toEqual({ success: true });
  });

  it('should return success for integer local part emails', async () => {
    const result = await fakeSubscribe({ email: '123@example.com' });
    expect(result).toEqual({ success: true });
  });
});

describe('isContactEvent', () => {
  it('should return true for contact.created events', () => {
    const event = {
      type: ContactEvents.ContactCreated,
      data: {
        audience_id: 'test-id',
        created_at: '2023-01-01T00:00:00Z',
        email: 'test@example.com',
        id: 'contact-id',
        unsubscribed: false,
        updated_at: '2023-01-01T00:00:00Z',
      },
    };
    expect(isContactEvent(event)).toBe(true);
  });

  it('should return true for contact.updated events', () => {
    const event = {
      type: ContactEvents.ContactUpdated,
      data: {
        audience_id: 'test-id',
        created_at: '2023-01-01T00:00:00Z',
        email: 'test@example.com',
        id: 'contact-id',
        unsubscribed: false,
        updated_at: '2023-01-01T00:00:00Z',
      },
    };
    expect(isContactEvent(event)).toBe(true);
  });

  it('should return true for contact.deleted events', () => {
    const event = {
      type: ContactEvents.ContactDeleted,
      data: {
        audience_id: 'test-id',
        created_at: '2023-01-01T00:00:00Z',
        email: 'test@example.com',
        id: 'contact-id',
        unsubscribed: false,
        updated_at: '2023-01-01T00:00:00Z',
      },
    };
    expect(isContactEvent(event)).toBe(true);
  });

  it('should return false for email events', () => {
    const event = {
      type: EmailEvents.EmailSent,
      data: {
        created_at: '2023-01-01T00:00:00Z',
        email_id: 'email-id',
        from: 'sender@example.com',
        subject: 'Test Subject',
        to: ['recipient@example.com'],
      },
    };
    expect(isContactEvent(event)).toBe(false);
  });
});

describe('isEmailEvent', () => {
  it('should return true for email.sent events', () => {
    const event = {
      type: EmailEvents.EmailSent,
      data: {
        created_at: '2023-01-01T00:00:00Z',
        email_id: 'email-id',
        from: 'sender@example.com',
        subject: 'Test Subject',
        to: ['recipient@example.com'],
      },
    };
    expect(isEmailEvent(event)).toBe(true);
  });

  it('should return true for email.delivered events', () => {
    const event = {
      type: EmailEvents.EmailDelivered,
      data: {
        created_at: '2023-01-01T00:00:00Z',
        email_id: 'email-id',
        from: 'sender@example.com',
        subject: 'Test Subject',
        to: ['recipient@example.com'],
      },
    };
    expect(isEmailEvent(event)).toBe(true);
  });

  it('should return true for email.bounced events', () => {
    const event = {
      type: EmailEvents.EmailBounced,
      data: {
        created_at: '2023-01-01T00:00:00Z',
        email_id: 'email-id',
        from: 'sender@example.com',
        subject: 'Test Subject',
        to: ['recipient@example.com'],
      },
    };
    expect(isEmailEvent(event)).toBe(true);
  });

  it('should return false for contact events', () => {
    const event = {
      type: ContactEvents.ContactCreated,
      data: {
        audience_id: 'test-id',
        created_at: '2023-01-01T00:00:00Z',
        email: 'test@example.com',
        id: 'contact-id',
        unsubscribed: false,
        updated_at: '2023-01-01T00:00:00Z',
      },
    };
    expect(isEmailEvent(event)).toBe(false);
  });
});

describe('subscribeSchema', () => {
  it('should validate valid email with firstName and lastName', () => {
    const validData = {
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
    };
    const result = subscribeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate valid email without optional fields', () => {
    const validData = {
      email: 'test@example.com',
    };
    const result = subscribeSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid email format', () => {
    const invalidData = {
      email: 'not-an-email',
      firstName: 'John',
    };
    const result = subscribeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject missing email', () => {
    const invalidData = {
      firstName: 'John',
      lastName: 'Doe',
    };
    const result = subscribeSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

const page100 = () => ({
  data: {
    object: 'list' as const,
    data: Array.from({ length: 100 }, (_, i) => ({
      id: `contact-${i + 1}`,
      email: `user${i + 1}@example.com`,
      first_name: 'User',
      last_name: `${i + 1}`,
      unsubscribed: false,
      created_at: '2023-01-01T00:00:00Z',
    })),
    has_more: true,
  },
  error: null,
  headers: null,
});

describe('getSubscriberCount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearSubscriberCountCache();
  });

  it('should return count of subscribed contacts', async () => {
    const mockData = {
      data: {
        object: 'list' as const,
        data: [
          {
            id: 'contact-1',
            email: 'user1@example.com',
            first_name: 'User',
            last_name: 'One',
            unsubscribed: false,
            created_at: '2023-01-01T00:00:00Z',
          },
          {
            id: 'contact-2',
            email: 'user2@example.com',
            first_name: 'User',
            last_name: 'Two',
            unsubscribed: false,
            created_at: '2023-01-01T00:00:00Z',
          },
          {
            id: 'contact-3',
            email: 'user3@example.com',
            first_name: 'User',
            last_name: 'Three',
            unsubscribed: true, // This should be filtered out
            created_at: '2023-01-01T00:00:00Z',
          },
          {
            id: 'contact-4',
            email: 'user4@example.com',
            first_name: 'User',
            last_name: 'Four',
            unsubscribed: false,
            created_at: '2023-01-01T00:00:00Z',
          },
        ],
        has_more: false,
      },
      error: null,
      headers: null,
    };

    vi.mocked(resend.contacts.list).mockResolvedValue(mockData);

    const count = await getSubscriberCount();
    expect(count).toBe(3); // Only unsubscribed: false contacts
    expect(resend.contacts.list).toHaveBeenCalledTimes(1);
    expect(resend.contacts.list).toHaveBeenCalledWith({
      audienceId: 'test-audience-id',
      limit: 100,
    });
  });

  it('should count subscribers across every page', async () => {
    const makeContacts = (start: number, count: number) =>
      Array.from({ length: count }, (_, i) => ({
        id: `contact-${start + i}`,
        email: `user${start + i}@example.com`,
        first_name: 'User',
        last_name: `${start + i}`,
        // every tenth contact is unsubscribed
        unsubscribed: (start + i) % 10 === 0,
        created_at: '2023-01-01T00:00:00Z',
      }));
    const page = (start: number, count: number, has_more: boolean) => ({
      data: {
        object: 'list' as const,
        data: makeContacts(start, count),
        has_more,
      },
      error: null,
      headers: null,
    });

    // 250 contacts: two full pages and a partial one
    vi.mocked(resend.contacts.list)
      .mockResolvedValueOnce(page(1, 100, true))
      .mockResolvedValueOnce(page(101, 100, true))
      .mockResolvedValueOnce(page(201, 50, false));

    const count = await getSubscriberCount();

    expect(count).toBe(225);
    expect(resend.contacts.list).toHaveBeenCalledTimes(3);
    expect(resend.contacts.list).toHaveBeenNthCalledWith(1, {
      audienceId: 'test-audience-id',
      limit: 100,
    });
    expect(resend.contacts.list).toHaveBeenNthCalledWith(2, {
      audienceId: 'test-audience-id',
      limit: 100,
      after: 'contact-100',
    });
    expect(resend.contacts.list).toHaveBeenNthCalledWith(3, {
      audienceId: 'test-audience-id',
      limit: 100,
      after: 'contact-200',
    });
  });

  it('should not return a partial count when a later page fails', async () => {
    vi.mocked(resend.contacts.list)
      .mockResolvedValueOnce(page100())
      .mockResolvedValueOnce({
        data: null,
        error: {
          name: 'rate_limit_exceeded',
          message: 'Too many requests',
          statusCode: 429,
        },
        headers: null,
      });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const count = await getSubscriberCount();
    expect(count).toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle API errors gracefully', async () => {
    vi.mocked(resend.contacts.list).mockResolvedValue({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Something went wrong',
        statusCode: 400,
      },
      headers: null,
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const count = await getSubscriberCount();
    expect(count).toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle network errors gracefully', async () => {
    vi.mocked(resend.contacts.list).mockRejectedValue(
      new Error('Network error')
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const count = await getSubscriberCount();
    expect(count).toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle missing data gracefully', async () => {
    vi.mocked(resend.contacts.list).mockResolvedValue({
      data: null,
      error: {
        name: 'not_found',
        message: 'Data not found',
        statusCode: 404,
      },
      headers: null,
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const count = await getSubscriberCount();
    expect(count).toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});

describe('getSubscriberCount caching', () => {
  const contactsPage = (count: number) => ({
    data: {
      object: 'list' as const,
      data: Array.from({ length: count }, (_, i) => ({
        id: `contact-${i + 1}`,
        email: `user${i + 1}@example.com`,
        first_name: 'User',
        last_name: `${i + 1}`,
        unsubscribed: false,
        created_at: '2023-01-01T00:00:00Z',
      })),
      has_more: false,
    },
    error: null,
    headers: null,
  });
  const failure = {
    data: null,
    error: {
      name: 'rate_limit_exceeded' as const,
      message: 'Too many requests',
      statusCode: 429,
    },
    headers: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(resend.contacts.list).mockReset();
    clearSubscriberCountCache();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reuses the count within a minute', async () => {
    vi.mocked(resend.contacts.list).mockResolvedValue(contactsPage(3));

    expect(await getSubscriberCount()).toBe(3);
    vi.advanceTimersByTime(59 * 1000);
    expect(await getSubscriberCount()).toBe(3);

    expect(resend.contacts.list).toHaveBeenCalledTimes(1);
  });

  it('fetches a fresh count once the minute is up', async () => {
    vi.mocked(resend.contacts.list)
      .mockResolvedValueOnce(contactsPage(3))
      .mockResolvedValueOnce(contactsPage(5));

    expect(await getSubscriberCount()).toBe(3);
    vi.advanceTimersByTime(60 * 1000);
    expect(await getSubscriberCount()).toBe(5);

    expect(resend.contacts.list).toHaveBeenCalledTimes(2);
  });

  it('shares one count between callers that arrive together', async () => {
    vi.mocked(resend.contacts.list).mockResolvedValue(contactsPage(4));

    const counts = await Promise.all([
      getSubscriberCount(),
      getSubscriberCount(),
      getSubscriberCount(),
    ]);

    expect(counts).toEqual([4, 4, 4]);
    expect(resend.contacts.list).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failed count', async () => {
    vi.mocked(resend.contacts.list)
      .mockResolvedValueOnce(failure)
      .mockResolvedValueOnce(contactsPage(2));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(await getSubscriberCount()).toBeUndefined();
    expect(await getSubscriberCount()).toBe(2);
    expect(resend.contacts.list).toHaveBeenCalledTimes(2);

    consoleSpy.mockRestore();
  });

  it('fetches a fresh count after a new subscriber signs up', async () => {
    vi.mocked(resend.contacts.list)
      .mockResolvedValueOnce(contactsPage(3))
      .mockResolvedValueOnce(contactsPage(4));
    vi.mocked(resend.contacts.get).mockResolvedValue({
      data: null,
      error: { name: 'not_found', message: 'Not found', statusCode: 404 },
      headers: null,
    });
    vi.mocked(resend.contacts.create).mockResolvedValue({
      data: { object: 'contact', id: 'contact-4' },
      error: null,
      headers: null,
    });

    expect(await getSubscriberCount()).toBe(3);
    await subscribe({ email: 'new@example.com', firstName: 'New' });
    expect(await getSubscriberCount()).toBe(4);

    expect(resend.contacts.list).toHaveBeenCalledTimes(2);
  });
});

describe('subscribe', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearSubscriberCountCache();
  });

  it('should return fake response for bad domain emails', async () => {
    const badSubscriber = {
      email: 'test@mailinator.com',
      firstName: 'Test',
      lastName: 'User',
    };

    const result = await subscribe(badSubscriber);
    expect(result).toEqual({
      data: {
        id: '123',
      },
      error: null,
    });
    expect(resend.contacts.create).not.toHaveBeenCalled();
  });

  it('should return fake response for apexgunparts.space emails', async () => {
    const badSubscriber = {
      email: '4@apexgunparts.space',
      firstName: 'Spam',
      lastName: 'Bot',
    };

    const result = await subscribe(badSubscriber);
    expect(result).toEqual({
      data: {
        id: '123',
      },
      error: null,
    });
    expect(resend.contacts.create).not.toHaveBeenCalled();
  });

  it('should return fake response for integer local part emails', async () => {
    const badSubscriber = {
      email: '999@example.com',
      firstName: 'Spam',
      lastName: 'Bot',
    };

    const result = await subscribe(badSubscriber);
    expect(result).toEqual({
      data: {
        id: '123',
      },
      error: null,
    });
    expect(resend.contacts.create).not.toHaveBeenCalled();
  });

  it('should create contact for legitimate emails when contact does not exist', async () => {
    const legitimateSubscriber = {
      email: 'user@example.com',
      firstName: 'John',
      lastName: 'Doe',
    };

    // Mock contact.get to return "not found" error
    vi.mocked(resend.contacts.get).mockRejectedValue(new Error('not_found'));

    const mockResponse = {
      data: {
        id: 'real-contact-id',
        object: 'contact' as const,
      },
      error: null,
      headers: null,
    };

    vi.mocked(resend.contacts.create).mockResolvedValue(mockResponse);

    const result = await subscribe(legitimateSubscriber);
    expect(result).toEqual(mockResponse);
    expect(resend.contacts.get).toHaveBeenCalledWith({
      email: 'user@example.com',
      audienceId: 'test-audience-id',
    });
    expect(resend.contacts.create).toHaveBeenCalledWith({
      audienceId: 'test-audience-id',
      email: 'user@example.com',
      firstName: 'John',
      lastName: 'Doe',
    });
  });

  it('should return already subscribed message when contact exists and is not unsubscribed', async () => {
    const existingSubscriber = {
      email: 'existing@example.com',
      firstName: 'Jane',
    };

    // Mock contact.get to return existing contact
    const mockExistingContact = {
      data: {
        id: 'existing-contact-id',
        email: 'existing@example.com',
        first_name: 'Jane',
        last_name: 'Doe',
        unsubscribed: false,
        created_at: '2023-01-01T00:00:00Z',
        object: 'contact' as const,
        properties: {},
      },
      error: null,
      headers: null,
    };

    vi.mocked(resend.contacts.get).mockResolvedValue(mockExistingContact);

    const result = await subscribe(existingSubscriber);
    expect(result).toEqual({
      data: null,
      error: {
        name: 'already_subscribed',
        message:
          "You're already subscribed with existing@example.com! Check your inbox for previous newsletters.",
      },
    });
    expect(resend.contacts.get).toHaveBeenCalledWith({
      email: 'existing@example.com',
      audienceId: 'test-audience-id',
    });
    expect(resend.contacts.create).not.toHaveBeenCalled();
  });

  it('should handle API errors when subscribing legitimate emails', async () => {
    const legitimateSubscriber = {
      email: 'user@example.com',
      firstName: 'John',
    };

    // Mock contact.get to return "not found" error so we proceed to create
    vi.mocked(resend.contacts.get).mockRejectedValue(new Error('not_found'));

    vi.mocked(resend.contacts.create).mockResolvedValue({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Invalid email format',
        statusCode: 400,
      },
      headers: null,
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(subscribe(legitimateSubscriber)).rejects.toThrow(
      'validation_error: Invalid email format'
    );
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle network errors when subscribing', async () => {
    const legitimateSubscriber = {
      email: 'user@example.com',
    };

    // Mock contact.get to return "not found" error so we proceed to create
    vi.mocked(resend.contacts.get).mockRejectedValue(new Error('not_found'));

    const networkError = new Error('Network failure');
    vi.mocked(resend.contacts.create).mockRejectedValue(networkError);

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(subscribe(legitimateSubscriber)).rejects.toThrow(
      'Network failure'
    );
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});

describe('deleteContactByEmail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should call contacts.remove with email and audienceId', async () => {
    vi.mocked(resend.contacts.remove).mockResolvedValue({
      data: { object: 'contact', deleted: true, contact: 'test@example.com' },
      error: null,
      headers: null,
    });

    await deleteContactByEmail('test@example.com');

    expect(resend.contacts.remove).toHaveBeenCalledWith({
      email: 'test@example.com',
      audienceId: 'test-audience-id',
    });
  });

  it('should swallow a not_found result without throwing', async () => {
    vi.mocked(resend.contacts.remove).mockResolvedValue({
      data: null,
      error: {
        name: 'not_found',
        message: 'Contact not found',
        statusCode: 404,
      },
      headers: null,
    });

    // Should not throw
    await expect(
      deleteContactByEmail('gone@example.com')
    ).resolves.toBeUndefined();
  });

  it('should not throw on a generic error and should log it', async () => {
    vi.mocked(resend.contacts.remove).mockRejectedValue(
      new Error('Network failure')
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Should not throw
    await expect(
      deleteContactByEmail('error@example.com')
    ).resolves.toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should not throw when contacts.remove returns a generic API error', async () => {
    vi.mocked(resend.contacts.remove).mockResolvedValue({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Something went wrong',
        statusCode: 400,
      },
      headers: null,
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      deleteContactByEmail('bad@example.com')
    ).resolves.toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
