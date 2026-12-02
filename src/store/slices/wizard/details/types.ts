import z from 'zod';

import { detailsSliceSchema } from './schemas';

export type DetailsSlice = z.infer<typeof detailsSliceSchema>;

export type WizardModeOptions = DetailsSlice['mode'];
export type BlueprintModeOptions = DetailsSlice['blueprint']['mode'];
