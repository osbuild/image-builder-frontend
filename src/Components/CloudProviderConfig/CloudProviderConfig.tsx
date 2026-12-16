import React, { MouseEventHandler, useEffect } from 'react';

import {
  Button,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  EmptyStateVariant,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Skeleton,
  Title,
} from '@patternfly/react-core';
import { ExclamationIcon } from '@patternfly/react-icons';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications';

import {
  useGetUploadConfigQuery,
  useUpdateUploadConfigMutation,
} from '@/store/api/backend';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  emptyAWSConfigState,
  selectAWSConfig,
  setAWSConfig,
  validateConfigSlice,
} from '@/store/slices/cloudConfig';

import { AWSConfig } from './AWSConfig';

const ConfigError = ({
  onClose,
}: {
  onClose: MouseEventHandler<HTMLButtonElement>;
}) => {
  return (
    <EmptyState
      variant={EmptyStateVariant.xl}
      icon={ExclamationIcon}
      color='#C9190B'
    >
      <Title headingLevel='h4' size='lg'>
        Error
      </Title>
      <EmptyStateBody>
        There was an error reading the `upload-config` file in the
        cockpit-image-builder state directory
      </EmptyStateBody>
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button variant='primary' onClick={onClose}>
            Go back
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    </EmptyState>
  );
};

type CloudProviderConfigProps = {
  setShowCloudConfigModal: React.Dispatch<React.SetStateAction<boolean>>;
  isOpen: boolean;
};

export const CloudProviderConfig = ({
  setShowCloudConfigModal,
  isOpen,
}: CloudProviderConfigProps) => {
  const dispatch = useAppDispatch();
  const addNotification = useAddNotification();
  const config = useAppSelector(selectAWSConfig);
  const [updateConfig] = useUpdateUploadConfigMutation();
  const { data, error, isLoading, isFetching } = useGetUploadConfigQuery();

  const onClose = () => {
    setShowCloudConfigModal(false);
  };

  useEffect(() => {
    const saved = data?.aws;
    dispatch(
      setAWSConfig(saved ? { ...emptyAWSConfigState, ...saved } : undefined),
    );
  }, [data, dispatch]);

  const onToggleAWS = (enabled: boolean) => {
    if (!enabled) {
      dispatch(setAWSConfig(undefined));
      return;
    }

    dispatch(setAWSConfig({ ...emptyAWSConfigState, ...data?.aws }));
  };

  const { errors } = validateConfigSlice({ aws: config });

  const composeModalContent = () => {
    if (isLoading) {
      return <Skeleton />;
    }

    if (error) {
      return <ConfigError onClose={onClose} />;
    }

    return <AWSConfig enabled={config !== undefined} onToggle={onToggleAWS} />;
  };

  return (
    <Modal
      variant={ModalVariant.medium}
      isOpen={isOpen}
      onClose={onClose}
      aria-label='Configure cloud providers modal'
    >
      <ModalHeader title='Configure cloud providers' />
      <ModalBody>{composeModalContent()}</ModalBody>
      {!error && (
        <ModalFooter>
          <Button
            type='button'
            isDisabled={isFetching || errors.length > 0}
            onClick={async () => {
              try {
                await updateConfig({
                  updateUploadConfigRequest: { aws: config },
                });
                setShowCloudConfigModal(false);
              } catch {
                addNotification({
                  variant: 'danger',
                  title: 'Cloud provider config update failed',
                });
              }
            }}
          >
            Submit
          </Button>
          <Button variant='link' type='button' onClick={onClose}>
            Cancel
          </Button>
        </ModalFooter>
      )}
    </Modal>
  );
};
