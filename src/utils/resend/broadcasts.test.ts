import { beforeEach, describe, expect, it, vi } from 'vitest';

import { resend } from '../resend';
import { findBroadcastByName } from './broadcasts';

vi.mock('../env', () => ({
  env: {
    RESEND_API_KEY: 'test-resend-key',
    RESEND_NEWSLETTER_AUDIENCE_ID: 'test-audience-id',
    RESEND_SIGNING_SECRET: 'test-signing-secret',
  },
}));

vi.mock('resend', () => ({
  Resend: vi.fn(function () {
    return {
      broadcasts: {
        list: vi.fn(),
      },
    };
  }),
}));

type Status = 'draft' | 'sent' | 'queued';

const makeBroadcast = (n: number, status: Status = 'sent') => ({
  id: `broadcast-${n}`,
  name: `issue-${n}`,
  audience_id: 'test-audience-id',
  segment_id: 'test-audience-id',
  status,
  created_at: '2023-01-01T00:00:00Z',
  scheduled_at: null,
  sent_at: null,
});

const page = (
  broadcasts: ReturnType<typeof makeBroadcast>[],
  has_more: boolean
) => ({
  data: { object: 'list' as const, data: broadcasts, has_more },
  error: null,
  headers: null,
});

const range = (start: number, count: number, status?: Status) =>
  Array.from({ length: count }, (_, i) => makeBroadcast(start + i, status));

describe('findBroadcastByName', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the id of a matching draft on the first page', async () => {
    vi.mocked(resend.broadcasts.list).mockResolvedValue(
      page([makeBroadcast(1), makeBroadcast(2, 'draft')], false)
    );

    expect(await findBroadcastByName('issue-2')).toBe('broadcast-2');
    expect(resend.broadcasts.list).toHaveBeenCalledTimes(1);
    expect(resend.broadcasts.list).toHaveBeenCalledWith({ limit: 100 });
  });

  it('finds a draft beyond the first 100 broadcasts', async () => {
    // 250 broadcasts; the draft is number 230, on the third page
    const lastPage = range(201, 50);
    lastPage[29] = makeBroadcast(230, 'draft');

    vi.mocked(resend.broadcasts.list)
      .mockResolvedValueOnce(page(range(1, 100), true))
      .mockResolvedValueOnce(page(range(101, 100), true))
      .mockResolvedValueOnce(page(lastPage, false));

    expect(await findBroadcastByName('issue-230')).toBe('broadcast-230');
    expect(resend.broadcasts.list).toHaveBeenCalledTimes(3);
    expect(resend.broadcasts.list).toHaveBeenNthCalledWith(1, { limit: 100 });
    expect(resend.broadcasts.list).toHaveBeenNthCalledWith(2, {
      limit: 100,
      after: 'broadcast-100',
    });
    expect(resend.broadcasts.list).toHaveBeenNthCalledWith(3, {
      limit: 100,
      after: 'broadcast-200',
    });
  });

  it('stops fetching pages once the draft is found', async () => {
    const firstPage = range(1, 100);
    firstPage[4] = makeBroadcast(5, 'draft');
    vi.mocked(resend.broadcasts.list).mockResolvedValueOnce(
      page(firstPage, true)
    );

    expect(await findBroadcastByName('issue-5')).toBe('broadcast-5');
    expect(resend.broadcasts.list).toHaveBeenCalledTimes(1);
  });

  it('returns null after checking every page when nothing matches', async () => {
    vi.mocked(resend.broadcasts.list)
      .mockResolvedValueOnce(page(range(1, 100), true))
      .mockResolvedValueOnce(page(range(101, 20), false));

    expect(await findBroadcastByName('issue-999')).toBeNull();
    expect(resend.broadcasts.list).toHaveBeenCalledTimes(2);
  });

  it('ignores a sent broadcast with the same name', async () => {
    vi.mocked(resend.broadcasts.list).mockResolvedValue(
      page([makeBroadcast(1, 'sent')], false)
    );

    expect(await findBroadcastByName('issue-1')).toBeNull();
  });

  it('returns null when listing fails', async () => {
    vi.mocked(resend.broadcasts.list).mockResolvedValue({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Something went wrong',
        statusCode: 400,
      },
      headers: null,
    });
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(await findBroadcastByName('issue-1')).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
