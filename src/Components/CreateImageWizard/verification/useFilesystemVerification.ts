import { UNIT_GIB } from '@/constants';
import { type Filesystem, useSecuritySummary } from '@/store/api/backend';
import { useCustomizationRestrictions } from '@/store/api/distributions';
import { useAppSelector } from '@/store/hooks';
import {
  convertToBytes,
  type FilesystemPartition,
  type Partition,
  selectFilesystemPartitions,
  selectImageTypes,
  selectIsImageMode,
  validateRequiredMinsize,
  type VerificationResult,
} from '@/store/slices/wizard';

const getFilesystemMinimumSizeError = (
  partition: FilesystemPartition,
  requirements: Filesystem[],
): string | undefined => {
  const required = requirements.find(
    ({ mountpoint }) => mountpoint === partition.mountpoint,
  );
  if (
    required &&
    required.min_size > convertToBytes(partition.min_size, partition.unit) &&
    validateRequiredMinsize(partition).errors.length === 0
  ) {
    return `Minimum size must be at least ${required.min_size / UNIT_GIB} GiB`;
  }
};

export const useFilesystemMinimumSizeVerification = (
  draft: Partition,
): VerificationResult => {
  const isImageMode = useAppSelector(selectIsImageMode);
  const { filesystem: requirements } = useSecuritySummary();

  if (isImageMode || 'type' in draft) {
    return { pending: false, invalid: false, errors: [] };
  }

  const message = getFilesystemMinimumSizeError(draft, requirements);
  const errors = message ? [{ message, path: ['min_size'] }] : [];
  return { pending: false, invalid: errors.length > 0, errors };
};

export const useFilesystemVerification = (): VerificationResult => {
  const partitions = useAppSelector(selectFilesystemPartitions);
  const isImageMode = useAppSelector(selectIsImageMode);
  const selectedImageTypes = useAppSelector(selectImageTypes);
  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes,
  });
  const { filesystem: requirements } = useSecuritySummary();

  // Only check requirements that are already available; loading does not gate the wizard.
  if (
    restrictions.filesystem.shouldHide ||
    isImageMode ||
    requirements.length === 0
  ) {
    return { pending: false, invalid: false, errors: [] };
  }

  const errors: VerificationResult['errors'] = [];
  partitions.forEach((partition, index) => {
    const message = getFilesystemMinimumSizeError(partition, requirements);
    if (!message) {
      return;
    }

    errors.push({
      message,
      path: ['filesystem', 'partitions', index, 'min_size'],
    });
  });

  return { pending: false, invalid: errors.length > 0, errors };
};
