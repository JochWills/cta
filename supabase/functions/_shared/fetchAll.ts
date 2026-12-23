/**
 * Every row of a query, not just the first page. PostgREST (and so
 * supabase-js) quietly caps a select at the project's max rows, 1000 by
 * default, with no error. That cap cut orders off the admin dashboard's
 * all-time stats and, since daily-report's query had no order, could drop
 * yesterday's sales from the morning email entirely.
 *
 * `page(from, to)` must build the query fresh each call, with an `.order()`
 * on a unique column (or ending in one) so pages never overlap or skip.
 * Keeps going until a page comes back empty, so it works whatever the cap is.
 */
// deno-lint-ignore no-explicit-any
export async function fetchAll<T = any>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, size = 1000): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + size - 1);
    if (error) throw error;
    if (!data?.length) return rows;
    rows.push(...data);
  }
}
