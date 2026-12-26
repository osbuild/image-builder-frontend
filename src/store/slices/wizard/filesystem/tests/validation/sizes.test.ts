import { describe, expect, it } from 'vitest';

import {
  validateOptionalMinsize,
  validateRequiredMinsize,
} from '@/store/slices/wizard';

import {
  createBasicPartition,
  createLogicalVolume,
  createPlainPartition,
  createVolumeGroup,
} from '../mocks/filesystem';

describe('filesystem size validation', () => {
  describe('partition minimum size', () => {
    it.each(['1', '10', '001'])('accepts positive integer %s', (min_size) => {
      expect(
        validateRequiredMinsize(createBasicPartition({ min_size })).errors,
      ).toEqual([]);
    });

    it.each([
      ['basic partitions', createBasicPartition({ min_size: '' })],
      ['plain partitions', createPlainPartition({ min_size: '' })],
      ['volume groups', createVolumeGroup([], { min_size: '' })],
      ['logical volumes', createLogicalVolume({ min_size: '' })],
    ] as const)('requires a size for %s', (_label, partition) => {
      expect(validateRequiredMinsize(partition).errors).toContainEqual(
        expect.objectContaining({ message: 'Partition size is required' }),
      );
    });

    it.each([
      ['0', 'Minsize should be positive and non-zero'],
      ['-1', 'Minsize should be a positive integer'],
      ['1.5', 'Minsize should be a positive integer'],
      [' 1', 'Minsize should be a positive integer'],
    ])('rejects invalid size %s', (min_size, message) => {
      expect(
        validateRequiredMinsize(createBasicPartition({ min_size })).errors,
      ).toEqual([expect.objectContaining({ message })]);
    });
  });

  describe('disk minimum size', () => {
    it.each(['0', '10', '001'])('accepts non-negative integer %s', (size) => {
      expect(validateOptionalMinsize(size).errors).toEqual([]);
    });

    it('allows an empty value when no disk minimum is set', () => {
      expect(validateOptionalMinsize('').errors).toEqual([]);
    });

    it.each(['-1', '1.5', ' 1'])('rejects invalid size %s', (size) => {
      expect(validateOptionalMinsize(size).errors).toEqual([
        expect.objectContaining({
          message: 'Minsize should be a positive integer',
        }),
      ]);
    });
  });
});
