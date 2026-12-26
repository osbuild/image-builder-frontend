import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { validateSnapshotDate } from '@/store/slices/wizard';

const NOW = new Date('2025-01-15T12:00:00.000Z');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('snapshot validation', () => {
  describe('snapshot date', () => {
    it.each(['2025-01-14T12:00:00.000Z', '2025-01-15T12:00:00.000Z'])(
      'accepts %s',
      (date) => {
        expect(validateSnapshotDate(date).errors).toEqual([]);
      },
    );

    it.each(['2025-01-16T12:00:00.000Z', '   ', 'not-a-date'])(
      'rejects %s',
      (date) => {
        expect(validateSnapshotDate(date).errors.length).toBeGreaterThan(0);
      },
    );

    it('reports the required message for an empty date', () => {
      expect(validateSnapshotDate('').errors).toEqual([
        expect.objectContaining({ message: 'Date cannot be blank' }),
      ]);
    });

    it.each(['latest', 'template'] as const)(
      'skips date validation in %s mode',
      (mode) => {
        expect(validateSnapshotDate('not-a-date', mode).errors).toEqual([]);
      },
    );
  });
});
