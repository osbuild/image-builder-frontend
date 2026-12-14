import z from 'zod';

export const installerSliceSchema = z
  .object({
    sudoNopasswd: z.array(z.string()),
    knownNames: z.array(z.string()),
  })
  .superRefine(({ sudoNopasswd, knownNames }, ctx) => {
    const known = new Set(knownNames);
    const stale = sudoNopasswd.filter((entry) => !known.has(entry));
    if (stale.length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['sudoNopasswd'],
        message: `${stale.join(', ')} ${stale.length === 1 ? 'is' : 'are'} no longer defined in Users and groups.`,
      });
    }
  });
