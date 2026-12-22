const isoDateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/;

/** Selects up to eight published items at build time, newest first. */
export function selectPublishedItems<T extends { title: string; publishedAt: string }>(
  items: readonly T[],
  now: number = Date.now(),
): T[] {
  return items
    .map((item, index) => {
      const publishedAt = Date.parse(item.publishedAt);
      if (!isoDateTimePattern.test(item.publishedAt) || Number.isNaN(publishedAt)) {
        throw new Error(
          `Invalid publishedAt value "${item.publishedAt}" for "${item.title}". Expected an ISO 8601 date and time with a timezone.`,
        );
      }
      return { item, index, publishedAt };
    })
    .filter(({ publishedAt }) => publishedAt <= now)
    .sort((a, b) => b.publishedAt - a.publishedAt || a.index - b.index)
    .slice(0, 8)
    .map(({ item }) => item);
}
