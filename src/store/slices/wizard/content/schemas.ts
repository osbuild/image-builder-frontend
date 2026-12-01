import z from 'zod';

export const snapshotDateSchema = z
  .string()
  .trim()
  .min(1, 'Date cannot be blank')
  .pipe(z.coerce.date())
  .refine(
    (date) => date.getTime() <= Date.now(),
    'Snapshot date cannot be in the future',
  )
  .transform((date) => date.toString());

export const snapshotSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('latest') }),
  z.object({ mode: z.literal('snapshot'), date: snapshotDateSchema }),
  z.object({
    mode: z.literal('template'),
    template: z.string().min(1, 'Select a content template'),
    name: z.string(),
  }),
]);

export const contentSliceSchema = z.object({
  snapshotting: snapshotSchema,
});
