import z from 'zod';

export const blueprintNameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name cannot be more than 100 characters')
  .regex(/\w+/, 'Invalid blueprint name');

export const blueprintDescriptionSchema = z
  .string()
  .trim()
  .max(250, 'Description is too long (max 250 characters)');

export const blueprintSchema = z.object({
  id: z.string().optional(),
  name: blueprintNameSchema,
  description: blueprintDescriptionSchema,
  isCustomName: z.boolean(),
  mode: z.literal(['package', 'image']),
});

export const metadataSchema = z.object({
  parent_id: z.string().nullable(),
  exported_at: z.string(),
  is_on_prem: z.boolean(),
});

export const detailsSliceSchema = z.object({
  mode: z.literal(['create', 'edit']),
  blueprint: blueprintSchema,
  metadata: metadataSchema.optional(),
});
