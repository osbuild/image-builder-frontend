import { installerSliceSchema } from './schemas';

import type { ValidationResult } from '../types';
import type { Group, User } from '../users/types';
import { validateSchema } from '../validators';

export const validateInstallerSlice = (
  sudoNopasswd: string[],
  users: User[],
  groups: Group[],
): ValidationResult => {
  const knownNames = [
    ...users.filter((u) => u.name.trim()).map((u) => u.name),
    ...groups.filter((g) => g.name.trim()).map((g) => `%${g.name}`),
  ];

  const { issues } = validateSchema(installerSliceSchema, {
    sudoNopasswd,
    knownNames,
  });

  return { errors: issues };
};
