import { describe, expect, it } from 'vitest';

import {
  validateMountpoint,
  validateMountpointList,
} from '@/store/slices/wizard';
import { createFilesystemSchema } from '@/store/slices/wizard/filesystem/schemas';

import { createLogicalVolume, createPlainPartition } from '../mocks/filesystem';

describe('filesystem mountpoint validation', () => {
  it('allows /home in package mode', () => {
    expect(validateMountpoint('/home', 'package').errors).toEqual([]);
  });

  it('allows image-mode mountpoints under permitted paths', () => {
    expect(validateMountpoint('/boot/', 'image')).toEqual({
      data: '/boot',
      errors: [],
    });
    expect(validateMountpoint('/var/log', 'image').errors).toEqual([]);
  });

  it.each([
    [
      'package',
      '/etc/passwd',
      '/etc/passwd is a reserved mountpoint or a subdirectory of one',
    ],
    [
      'package',
      '/usr/local',
      'Only /usr can be mounted; its subdirectories cannot',
    ],
    [
      'image',
      '/boot/efi',
      'Subdirectories of /boot cannot be mounted separately',
    ],
    [
      'image',
      '/var/home',
      '/var/home is a reserved mountpoint or a subdirectory of one',
    ],
    ['image', '/home', '/home is not allowed in image mode'],
  ] as const)('rejects %s mode mountpoint %s', (mode, mountpoint, message) => {
    expect(validateMountpoint(mountpoint, mode).errors).toEqual([
      expect.objectContaining({ message }),
    ]);
  });

  it('reports duplicate mountpoints on the conflicting partition IDs', () => {
    const { errors } = validateMountpointList(
      [
        { id: 'root-partition', mountpoint: '/' },
        { id: 'lv-1', mountpoint: '/' },
        { id: 'lv-2', mountpoint: '/' },
      ],
      'image',
    );

    expect(errors).toEqual([
      expect.objectContaining({
        message: 'Duplicate mount points',
        path: ['lv-1'],
      }),
      expect.objectContaining({
        message: 'Duplicate mount points',
        path: ['lv-2'],
      }),
    ]);
  });

  it('reports invalid mountpoints on the offending partition IDs', () => {
    const { errors } = validateMountpointList(
      [
        { id: 'system-partition', mountpoint: '/proc' },
        { id: 'system-lv', mountpoint: '/sys' },
        { id: 'home-lv', mountpoint: '/home' },
      ],
      'package',
    );

    expect(errors).toEqual([
      expect.objectContaining({
        message: '/proc is a reserved mountpoint or a subdirectory of one',
        path: ['system-partition', 'mountpoint'],
      }),
      expect.objectContaining({
        message: '/sys is a reserved mountpoint or a subdirectory of one',
        path: ['system-lv', 'mountpoint'],
      }),
    ]);
  });

  const { plainPartitionSchema, logicalVolumeSchema } =
    createFilesystemSchema('image');

  it.each([
    ['plain partitions', plainPartitionSchema, createPlainPartition],
    ['logical volumes', logicalVolumeSchema, createLogicalVolume],
  ] as const)(
    'requires mountpoints for non-swap %s',
    (_label, schema, create) => {
      const partition = create({ mountpoint: undefined, fs_type: 'xfs' });

      expect(schema.safeParse(partition).error?.issues).toEqual([
        expect.objectContaining({
          message: 'Non-swap filesystems require a mountpoint',
          path: ['mountpoint'],
        }),
      ]);
      expect(schema.safeParse({ ...partition, fs_type: 'swap' }).success).toBe(
        true,
      );
    },
  );
});
