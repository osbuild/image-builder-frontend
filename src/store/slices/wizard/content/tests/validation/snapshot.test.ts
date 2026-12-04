import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  validateContentSlice,
  validateSnapshotDate,
} from '@/store/slices/wizard';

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

  describe('snapshot mode', () => {
    it('accepts latest mode', () => {
      expect(
        validateContentSlice({ snapshotting: { mode: 'latest' } }).errors,
      ).toEqual([]);
    });

    it('accepts snapshot mode with a valid date', () => {
      expect(
        validateContentSlice({
          snapshotting: {
            mode: 'snapshot',
            date: '2025-01-14T12:00:00.000Z',
          },
        }).errors,
      ).toEqual([]);
    });

    it('accepts template mode', () => {
      expect(
        validateContentSlice({
          snapshotting: {
            mode: 'template',
            template: 'template-id',
            name: 'Template name',
          },
        }).errors,
      ).toEqual([]);
    });

    it('rejects an empty template', () => {
      expect(
        validateContentSlice({
          snapshotting: { mode: 'template', template: '', name: '' },
        }).errors,
      ).toEqual([
        expect.objectContaining({
          message: 'Select a content template',
          path: ['snapshotting', 'template'],
        }),
      ]);
    });

    it('reports an invalid date on the snapshot date field', () => {
      const result = validateContentSlice({
        snapshotting: {
          mode: 'snapshot',
          date: '2025-01-16T12:00:00.000Z',
        },
      });

      expect(result.errors).toEqual([
        expect.objectContaining({
          message: 'Snapshot date cannot be in the future',
          path: ['snapshotting', 'date'],
        }),
      ]);
    });
  });
});
