import assert from 'node:assert/strict';
import test from 'node:test';
import { selectPublishedItems } from './publication.ts';

const now = Date.parse('2026-12-22T08:00:00Z');

test('filters future items before selecting the latest eight without mutating the source', () => {
  const items = [
    { title: 'Scheduled', publishedAt: '2026-12-23T00:00:00Z' },
    ...Array.from({ length: 10 }, (_, index) => ({
      title: `Item ${index + 1}`,
      publishedAt: `2026-12-${String(index + 1).padStart(2, '0')}T00:00:00Z`,
    })),
  ];
  const original = structuredClone(items);

  assert.deepEqual(selectPublishedItems(items, now).map(({ title }) => title),
    ['Item 10', 'Item 9', 'Item 8', 'Item 7', 'Item 6', 'Item 5', 'Item 4', 'Item 3']);
  assert.deepEqual(items, original);
});

test('publishes at the exact instant, respects offsets, and preserves tied JSON order', () => {
  const items = [
    { title: 'First', publishedAt: '2026-12-22T10:00:00+02:00' },
    { title: 'Later', publishedAt: '2026-12-22T08:00:00.001Z' },
    { title: 'Second', publishedAt: '2026-12-22T03:00:00-05:00' },
  ];

  assert.deepEqual(selectPublishedItems(items, now - 1), []);
  assert.deepEqual(selectPublishedItems(items, now), [items[0], items[2]]);
  assert.deepEqual(selectPublishedItems(items, now + 1), [items[1], items[0], items[2]]);
  assert.deepEqual(selectPublishedItems([], now), []);
});

test('rejects missing, invalid, date-only, and timezone-free timestamps even beyond the limit', () => {
  for (const publishedAt of [undefined, 'invalid', '2026-12-22', '2026-12-22T08:00:00', '2026-99-99T00:00:00Z']) {
    const items = [
      ...Array.from({ length: 8 }, () => ({ title: 'Published', publishedAt: '2026-12-21T00:00:00Z' })),
      { title: 'Bad item', publishedAt },
    ];
    assert.throws(() => selectPublishedItems(items, now), /Invalid publishedAt.*Bad item/);
  }
});
