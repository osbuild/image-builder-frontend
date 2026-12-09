import {
  BlueprintExportResponse as Blueprint,
  BlueprintResponse as Request,
} from '@/store/api/backend';

import { parseCloudProvidersFromRequest } from './cloud';
import { parseComplianceFromRequest } from './compliance';
import { parseContentFromRequest } from './content';
import { parseDetailsFromRequest } from './details';
import { parseFilesystemFromRequest } from './filesystem';
import { parseInstallerFromRequest } from './installer';
import { parseOutputFromRequest } from './output';
import { parseRegistrationFromRequest } from './registration';
import type { WizardState } from './slice';
import { parseSystemFromRequest } from './system';
import { parseUsersFromRequest } from './users';
import { validationState } from './validation';

export const parseStateFromRequest = (
  request: Request | Blueprint,
): WizardState => ({
  details: parseDetailsFromRequest(request),
  system: parseSystemFromRequest(request),
  users: parseUsersFromRequest(request),
  filesystem: parseFilesystemFromRequest(request),
  installer: parseInstallerFromRequest(request),
  compliance: parseComplianceFromRequest(request),
  content: parseContentFromRequest(request),
  output: parseOutputFromRequest(request),
  cloudProviders: parseCloudProvidersFromRequest(request),
  registration: parseRegistrationFromRequest(request),
  validation: validationState,
});
