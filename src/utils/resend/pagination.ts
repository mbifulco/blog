// Resend list endpoints return one page at a time (20 items by default, 100 max).
// https://resend.com/docs/api-reference/pagination
export const RESEND_PAGE_SIZE = 100;

type PageOptions = { limit: number; after?: string };

type PageResponse<Item> = {
  data: { data: Item[]; has_more: boolean } | null;
  error: { name: string; message: string } | null;
};

/**
 * Walks every page of a Resend list endpoint, yielding items in order.
 * Throws if any page fails, so callers never act on a partial list.
 * Stop iterating early to skip the remaining pages.
 */
export async function* paginate<Item extends { id: string }>(
  fetchPage: (options: PageOptions) => Promise<PageResponse<Item>>
): AsyncGenerator<Item> {
  let after: string | undefined;

  while (true) {
    const response = await fetchPage({
      limit: RESEND_PAGE_SIZE,
      ...(after !== undefined && { after }),
    });

    if (response.error) {
      throw new Error(`${response.error.name}: ${response.error.message}`);
    }
    if (!response.data) {
      throw new Error('No list data');
    }

    const items = response.data.data;
    yield* items;

    if (!response.data.has_more || items.length === 0) {
      return;
    }
    after = items[items.length - 1].id;
  }
}
