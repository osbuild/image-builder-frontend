import { describe, expect, it } from 'vitest';

import { createMockState } from '@/store/slices/wizard/tests/mockWizardState';

import { mapInstallerCustomizations } from '../mappers';
import { initialState } from '../state';
import type { InstallerSlice } from '../types';

const createState = (overrides: Partial<InstallerSlice> = {}) =>
  createMockState({
    installer: { ...initialState, ...overrides },
  });

describe('mapInstallerCustomizations', () => {
  it('returns undefined when nothing is configured', () => {
    const state = createState();
    expect(mapInstallerCustomizations(state)).toBeUndefined();
  });

  it('includes unattended when enabled', () => {
    const state = createState({ unattended: true });
    expect(mapInstallerCustomizations(state)).toEqual({
      installer: { unattended: true },
    });
  });

  it('includes sudo-nopasswd when entries exist', () => {
    const state = createState({ sudoNopasswd: ['alice', '%wheel'] });
    expect(mapInstallerCustomizations(state)).toEqual({
      installer: { 'sudo-nopasswd': ['alice', '%wheel'] },
    });
  });

  it('includes both when both are set', () => {
    const state = createState({
      unattended: true,
      sudoNopasswd: ['bob'],
    });
    expect(mapInstallerCustomizations(state)).toEqual({
      installer: {
        unattended: true,
        'sudo-nopasswd': ['bob'],
      },
    });
  });

  it('omits unattended key when false', () => {
    const state = createState({ sudoNopasswd: ['alice'] });
    const result = mapInstallerCustomizations(state);
    expect(result?.installer).not.toHaveProperty('unattended');
  });

  it('omits sudo-nopasswd key when empty', () => {
    const state = createState({ unattended: true });
    const result = mapInstallerCustomizations(state);
    expect(result?.installer).not.toHaveProperty('sudo-nopasswd');
  });
});
