import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  isSnapshotDateValid,
  isSnapshotValid,
} from '@/Components/CreateImageWizard/validators';

const NOW = new Date('2025-01-15T12:00:00.000Z');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('snapshot validation', () => {
  describe('isSnapshotDateValid', () => {
    it.each([
      new Date('2025-01-14T12:00:00.000Z'),
      new Date('2025-01-15T12:00:00.000Z'),
    ])('accepts %s', (date) => {
      expect(isSnapshotDateValid(date)).toBe(true);
    });

    it('rejects a date in the future', () => {
      expect(isSnapshotDateValid(new Date('2025-01-16T12:00:00.000Z'))).toBe(
        false,
      );
    });
  });

  describe('isSnapshotValid', () => {
    it.each(['2025-01-14T12:00:00.000Z', '2025-01-15T12:00:00.000Z'])(
      'accepts %s',
      (date) => {
        expect(isSnapshotValid(date)).toBe(true);
      },
    );

    it('rejects a date in the future', () => {
      expect(isSnapshotValid('2025-01-16T12:00:00.000Z')).toBe(false);
    });

    it.each(['', 'not-a-date'])('rejects invalid input %s', (date) => {
      expect(isSnapshotValid(date)).toBe(false);
    });
  });
});
