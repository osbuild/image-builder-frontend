import { initialState } from './state';
import { InstallerSlice } from './types';

import { RequestLike } from '../types';

export const parseInstallerFromRequest = ({
  customizations,
}: RequestLike): InstallerSlice => ({
  unattended: customizations.installer?.unattended ?? initialState.unattended,
  sudoNopasswd:
    customizations.installer?.['sudo-nopasswd'] ?? initialState.sudoNopasswd,
});
