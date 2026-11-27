import { describe, expect, it } from 'vitest';

import { Customizations } from '@/store/api/backend';

import { hasSubscription } from '../typeguards';

describe('hasSubscription', () => {
  it('returns true when subscription is present', () => {
    const customizations: Customizations = {
      subscription: {
        organization: 123,
        'activation-key': 'key-1',
        'server-url': 'https://sub.example.com',
        'base-url': 'https://cdn.example.com',
        insights: true,
      },
    };
    expect(hasSubscription(customizations)).toBe(true);
  });

  it('returns false when subscription is undefined', () => {
    const customizations: Customizations = {};
    expect(hasSubscription(customizations)).toBe(false);
  });
});
