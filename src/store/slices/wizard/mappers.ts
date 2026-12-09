// These selectors use createSelector for its declarative composition,
// not memoization. Each mapper produces a fragment of the API request
// body, composed bottom-up from slice selectors into the full
// customizations object.
import { createSelector } from '@reduxjs/toolkit';

import type { CreateBlueprintRequest } from '@/store/api/backend';
import type { RootState } from '@/store/index';

import {
  mapAwsUploadRequest,
  mapAzureUploadRequest,
  mapGcpUploadRequest,
} from './cloud';
import { mapComplianceCustomizations } from './compliance';
import { mapContentCustomizations, mapContentImageRequest } from './content';
import {
  selectBlueprintDescription,
  selectBlueprintName,
  selectMetadata,
} from './details';
import { mapFilesystemCustomizations } from './filesystem';
import { mapInstallerCustomizations } from './installer';
import {
  mapBootcOptions,
  OCI_UPLOAD_OPTIONS,
  S3_UPLOAD_OPTIONS,
  selectArchitecture,
  selectDistribution,
  selectImageTypes,
  type SupportedImageTypes,
} from './output';
import {
  mapRegistrationCustomizations,
  mapSatelliteFiles,
} from './registration';
import { mapFirstbootFiles, mapSystemCustomizations } from './system';
import { mapUsersCustomizations } from './users';

export const mapFileCustomizations = createSelector(
  [mapSatelliteFiles, mapFirstbootFiles],
  (satellite, firstboot) => {
    if (satellite.length === 0 && firstboot.length === 0) {
      return undefined;
    }

    return { files: [...satellite, ...firstboot] };
  },
);

export const mapCustomizations = createSelector(
  [
    mapFileCustomizations,
    mapRegistrationCustomizations,
    mapContentCustomizations,
    mapComplianceCustomizations,
    mapFilesystemCustomizations,
    mapInstallerCustomizations,
    mapSystemCustomizations,
    mapUsersCustomizations,
  ],
  (
    files,
    subscription,
    content,
    compliance,
    filesystem,
    installer,
    system,
    users,
  ) => ({
    customizations: {
      // first boot & satellite use file customizations
      ...files,
      // subscription, aap_registration + cacerts
      ...subscription,
      // packages, modules, payload repos + custom repos
      ...content,
      // fips + openscap
      ...compliance,
      // disk, filesystem + partition mode
      ...filesystem,
      // installer options (unattended, sudo-nopasswd)
      ...installer,
      // services, hostname, kernel, timezone, locale + firewall
      ...system,
      // users & groups
      ...users,
    },
  }),
);

const mapUploadRequest = createSelector(
  [mapAwsUploadRequest, mapAzureUploadRequest, mapGcpUploadRequest],
  (awsUploadOptions, azureUploadOptions, gcpOptions) => {
    return {
      aws: awsUploadOptions,
      ami: awsUploadOptions,
      azure: azureUploadOptions,
      vhd: azureUploadOptions,
      gcp: gcpOptions,
      oci: OCI_UPLOAD_OPTIONS,
      wsl: S3_UPLOAD_OPTIONS,
      'guest-image': S3_UPLOAD_OPTIONS,
      'image-installer': S3_UPLOAD_OPTIONS,
      'bootable-container-iso': S3_UPLOAD_OPTIONS,
      'network-installer': S3_UPLOAD_OPTIONS,
      vsphere: S3_UPLOAD_OPTIONS,
      'vsphere-ova': S3_UPLOAD_OPTIONS,
      'pxe-tar-xz': S3_UPLOAD_OPTIONS,
    } satisfies Record<SupportedImageTypes, { upload_request: unknown }>;
  },
);

export const mapImageRequests = createSelector(
  [
    selectImageTypes,
    selectArchitecture,
    mapContentImageRequest,
    mapUploadRequest,
  ],
  (
    imageTypes,
    architecture,
    contentStateToImageRequest,
    uploadRequestOptions,
  ) => {
    return {
      image_requests: imageTypes.map((imageType) => ({
        architecture,
        image_type: imageType,
        ...uploadRequestOptions[imageType],
        ...contentStateToImageRequest,
      })),
    };
  },
);

// This function breaks the pattern of using `createSelector`. The reason
// for this is that it is the top-level composer and it is the entry point
// to the mapping functions. This function is called from event handlers
// and never during render, so using an RTK derived selector for that doesn't
// really make sense. Whereas the middle layer mappers are declarative and
// composable in nature.
export const mapStateToRequest = (
  state: RootState,
): CreateBlueprintRequest => ({
  name: selectBlueprintName(state),
  metadata: selectMetadata(state),
  description: selectBlueprintDescription(state),
  distribution: selectDistribution(state),
  ...mapBootcOptions(state),
  ...mapImageRequests(state),
  ...mapCustomizations(state),
});
