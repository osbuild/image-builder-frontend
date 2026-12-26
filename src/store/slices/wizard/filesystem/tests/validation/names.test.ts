import { describe, expect, it } from 'vitest';

import {
  validatePartitionName,
  validatePartitionNameList,
} from '@/store/slices/wizard';

describe('filesystem partition name validation', () => {
  it.each(['root', 'data-1', 'vg_data', '+volume', 'disk.1'])(
    'accepts %s',
    (name) => {
      expect(validatePartitionName(name).errors).toEqual([]);
    },
  );

  it.each(['', '   '])('treats %j as an unset name', (name) => {
    expect(validatePartitionName(name)).toEqual({
      data: undefined,
      errors: [],
    });
  });

  it.each(['-root', 'data/name', 'two words'])('rejects %s', (name) => {
    expect(validatePartitionName(name).errors).toEqual([
      expect.objectContaining({ message: 'Invalid partition name' }),
    ]);
  });
});

describe('volume group and logical volume names', () => {
  it('accepts unique names', () => {
    expect(
      validatePartitionNameList([
        { id: 'vg', name: 'vg0' },
        { id: 'lv-root', name: 'root' },
        { id: 'lv-home', name: 'home' },
      ]).errors,
    ).toEqual([]);
  });

  it('reports names matching a volume group or another logical volume', () => {
    const { errors } = validatePartitionNameList([
      { id: 'vg', name: 'vg0' },
      { id: 'lv-root', name: 'vg0' },
      { id: 'lv-home', name: 'home' },
      { id: 'lv-data', name: 'home' },
    ]);

    expect(errors).toEqual([
      expect.objectContaining({
        message: 'Duplicate partition name: vg0',
        path: ['lv-root', 'name'],
      }),
      expect.objectContaining({
        message: 'Duplicate partition name: home',
        path: ['lv-data', 'name'],
      }),
    ]);
  });
});
