import z from 'zod';

import { distributions } from './constants';

export const architectureLiteral = z.literal(['x86_64', 'aarch64']);

export const distributionLiteral = z.literal(distributions);

export const rhelDistributionLiteral = z.literal([
  'rhel-8',
  'rhel-9',
  'rhel-9-beta',
  'rhel-10',
  'rhel-10-beta',
]);

export const imageOutputModeLiteral = z.literal(['package', 'image']);

export const imageSourceLiteral = z.literal(['official', 'local']);
