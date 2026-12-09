import { describe, expect, it } from 'vitest';

import { BlueprintResponse, Distributions } from '@/store/api/backend';

import { parseInstallerFromRequest } from '../parsers';
import { initialState } from '../state';

const createMinimalBlueprint = (
  overrides: Partial<BlueprintResponse> = {},
): BlueprintResponse => ({
  id: 'blueprint-123',
  name: 'test-blueprint',
  description: 'A test blueprint',
  lint: { errors: [], warnings: [] },
  distribution: 'rhel-9' as Distributions,
  customizations: {},
  image_requests: [
    {
      architecture: 'x86_64',
      image_type: 'guest-image',
      upload_request: { type: 'aws.s3', options: {} },
    },
  ],
  ...overrides,
});

describe('parseInstallerFromRequest', () => {
  it('returns initial state for empty customizations', () => {
    expect(parseInstallerFromRequest(createMinimalBlueprint())).toEqual(
      initialState,
    );
  });

  it('returns initial state when installer key is missing', () => {
    expect(
      parseInstallerFromRequest(
        createMinimalBlueprint({ customizations: { hostname: 'test' } }),
      ),
    ).toEqual(initialState);
  });

  it('parses unattended', () => {
    const result = parseInstallerFromRequest(
      createMinimalBlueprint({
        customizations: { installer: { unattended: true } },
      }),
    );
    expect(result.unattended).toBe(true);
    expect(result.sudoNopasswd).toEqual([]);
  });

  it('parses sudo-nopasswd', () => {
    const result = parseInstallerFromRequest(
      createMinimalBlueprint({
        customizations: {
          installer: { 'sudo-nopasswd': ['alice', '%wheel'] },
        },
      }),
    );
    expect(result.unattended).toBe(false);
    expect(result.sudoNopasswd).toEqual(['alice', '%wheel']);
  });

  it('parses both fields together', () => {
    const result = parseInstallerFromRequest(
      createMinimalBlueprint({
        customizations: {
          installer: {
            unattended: true,
            'sudo-nopasswd': ['bob'],
          },
        },
      }),
    );
    expect(result).toEqual({
      unattended: true,
      sudoNopasswd: ['bob'],
    });
  });
});
