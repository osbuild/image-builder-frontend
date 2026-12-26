import z from 'zod';

import { Restrictions } from '@/store/api/distributions';

import { cloudSliceSchema } from './cloud/schemas';
import { contentSliceSchema } from './content/schemas';
import { detailsSliceSchema } from './details/schemas';
import { createFilesystemSchema } from './filesystem/schemas';
import { installerSliceSchema } from './installer/schemas';
import { outputSliceSchema } from './output/schemas';
import { registrationSliceSchema } from './registration/schemas';
import { systemSliceSchema } from './system/schemas';
import { usersSliceSchema } from './users/schemas';

export const createBaseSchema = (restrictions: Restrictions) => {
  return z.object({
    details: detailsSliceSchema,
    output: outputSliceSchema,
    cloud: cloudSliceSchema,
    content: contentSliceSchema,
    ...(!restrictions.aap.shouldHide && {
      registration: registrationSliceSchema,
    }),
  });
};

export const createAdvancedSchema = (
  restrictions: Restrictions,
  mode: 'image' | 'package',
) => {
  const { filesystemSliceSchema } = createFilesystemSchema(mode);
  return z.object({
    system: systemSliceSchema,
    ...(!restrictions.users.shouldHide && { users: usersSliceSchema }),
    ...(!restrictions.filesystem.shouldHide && {
      filesystem: filesystemSliceSchema,
    }),
    ...(!restrictions.installer.shouldHide && {
      installer: installerSliceSchema,
    }),
  });
};
