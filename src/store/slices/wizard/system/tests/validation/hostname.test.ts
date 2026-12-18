import { describe, expect, it } from 'vitest';

import { validateHostname } from '@/store/slices/wizard';

describe('validateHostname', () => {
  it('returns no data for an empty string', () => {
    expect(validateHostname('')).toEqual({ errors: [] });
  });

  it('returns no data for a whitespace-only string', () => {
    expect(validateHostname('   ')).toEqual({ errors: [] });
  });

  it('returns no issues and the parsed data for a valid hostname', () => {
    expect(validateHostname('host.example.com')).toEqual({
      data: 'host.example.com',
      errors: [],
    });
  });

  it('trims and lowercases hostnames before validation', () => {
    expect(validateHostname('  Host.Example.COM  ')).toEqual({
      data: 'host.example.com',
      errors: [],
    });
  });

  it('maps every schema violation to a format issue', () => {
    const { errors } = validateHostname('.-foo');
    expect(errors).toHaveLength(2);
    expect(errors.map((issue) => issue.kind)).toEqual(['format', 'format']);
    expect(errors.map((issue) => issue.value)).toEqual(['.-foo', '.-foo']);
    expect(errors.map((issue) => issue.message)).toEqual([
      'Hostname cannot start or end with a dot.',
      'Hostname labels cannot start or end with a hyphen.',
    ]);
  });
});
