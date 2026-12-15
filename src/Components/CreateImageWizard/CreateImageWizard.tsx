import React, { useEffect, useRef } from 'react';

import {
  Bullseye,
  Content,
  Divider,
  Form,
  Modal,
  Spinner,
  Title,
  Wizard,
  WizardHeader,
  WizardNavItem,
  WizardStep,
  WizardStepType,
} from '@patternfly/react-core';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/hooks';
import { useNavigate, useSearchParams } from 'react-router-dom';

import {
  AARCH64,
  AMPLITUDE_MODULE_NAME,
  CDN_PROD_URL,
  CDN_STAGE_URL,
  DEFAULT_TIMEZONE,
  RHEL_10,
  RHEL_8,
  RHEL_9,
  WIZARD_STEP_IDS,
} from '@/constants';
import { useGetUser } from '@/Hooks';
import {
  getHostArch,
  getHostDistro,
  useGetBlueprintQuery,
} from '@/store/api/backend';
import { useCustomizationRestrictions } from '@/store/api/distributions/hooks';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectSelectedBlueprintId,
  setBlueprintId,
} from '@/store/slices/blueprint';
import { selectIsOnPremise, selectPathResolver } from '@/store/slices/env';
import {
  changeActivationKey,
  changeArchitecture,
  changeBaseUrl,
  changeDistribution,
  changeImageTypes,
  changeProxy,
  changeServerUrl,
  changeTimezone,
  clearLocale,
  clearTimezone,
  initializeWizard,
  loadWizardState,
  parseStateFromRequest,
  selectCloudSlice,
  selectContentSlice,
  selectDetailsSlice,
  selectDistribution,
  selectFilesystemSlice,
  selectImageOutputMode,
  selectImageReference,
  selectImageSourceType,
  selectImageTypes,
  selectIsImageMode,
  selectRegistrationSlice,
  selectSudoNopasswd,
  selectSystem,
  selectTimezone,
  selectUsersSlice,
  validateCloudSlice,
  validateContentSlice,
  validateDetailsSlice,
  validateFilesystemSlice,
  validateInstallerSlice,
  validateRegistrationSlice,
  validateSystemSlice,
  validateUsersSlice,
} from '@/store/slices/wizard';
import {
  closeWizardModal,
  markWizardInitialized,
  openWizardModal,
  selectHasWizardInitialized,
  selectIsWizardModalOpen,
  selectWizardModalMode,
} from '@/store/slices/wizardModal';
import { useFlag, useGetEnvironment } from '@/Utilities/useGetEnvironment';

import CustomWizardFooter, {
  StepStatus,
} from './components/CustomWizardFooter';
import ReviewWizardFooter from './components/ReviewWizardFooter';
import { useWizardVerification } from './verification';

import DetailsStep from '../CreateImageWizard/steps/Details';
import FileSystemStep from '../CreateImageWizard/steps/FileSystem';
import FirewallStep from '../CreateImageWizard/steps/Firewall';
import FirstBootStep from '../CreateImageWizard/steps/FirstBoot';
import HostnameStep from '../CreateImageWizard/steps/Hostname';
import ImageOutputStep from '../CreateImageWizard/steps/ImageOutput';
import InstallerStep from '../CreateImageWizard/steps/Installer';
import KernelStep from '../CreateImageWizard/steps/Kernel';
import LocaleStep from '../CreateImageWizard/steps/Locale';
import OscapStep from '../CreateImageWizard/steps/Oscap';
import PackagesStep from '../CreateImageWizard/steps/Packages';
import RegistrationStep from '../CreateImageWizard/steps/Registration';
import RepositoriesStep from '../CreateImageWizard/steps/Repositories';
import ReviewStep from '../CreateImageWizard/steps/Review';
import ServicesStep from '../CreateImageWizard/steps/Services';
import RepeatableBuildStep from '../CreateImageWizard/steps/Snapshot';
import TimezoneStep from '../CreateImageWizard/steps/Timezone';
import UserGroupsStep from '../CreateImageWizard/steps/UserGroups';
import UsersStep from '../CreateImageWizard/steps/Users';

export const getStepStatus = ({
  invalid,
  pending,
  unavailable = false,
}: {
  invalid: boolean;
  pending: boolean;
  unavailable?: boolean;
}): StepStatus => {
  if (unavailable) return 'disabled';
  if (invalid) return 'invalid';
  if (pending) return 'disabled';
  return 'ready';
};

const CreateImageWizard = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const addNotification = useAddNotification();
  const { isProd } = useGetEnvironment();
  const isInstallerEnabled = useFlag('image-builder.installer.enabled');
  const showWizardModal = useAppSelector(selectIsWizardModalOpen);
  const mode = useAppSelector(selectWizardModalMode);
  const blueprintId = useAppSelector(selectSelectedBlueprintId);
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const isImageMode = useAppSelector(selectIsImageMode);
  const blueprintMode = useAppSelector(selectImageOutputMode);
  const imageSource = useAppSelector(selectImageReference);
  const imageSourceType = useAppSelector(selectImageSourceType);
  const [searchParams, setSearchParams] = useSearchParams();
  const resolvePath = useAppSelector(selectPathResolver);
  const hasInitialized = useAppSelector(selectHasWizardInitialized);
  const { analytics, auth } = useChrome();
  const { userData } = useGetUser(auth);
  const hasTrackedInitialStepRef = useRef(false);
  const hasTrackedWizardOpenedRef = useRef(false);
  const isHostDistroDetected = useRef(!isOnPremise);

  const {
    data: blueprintDetails,
    isSuccess,
    isError,
  } = useGetBlueprintQuery(
    { id: blueprintId || '' },
    { skip: !(mode === 'edit' && !!blueprintId) },
  );

  const distribution = useAppSelector(selectDistribution);
  const timezone = useAppSelector(selectTimezone);
  const targetEnvironments = useAppSelector(selectImageTypes);

  // Validation hooks
  const verification = useWizardVerification();

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: targetEnvironments,
  });

  const details = useAppSelector(selectDetailsSlice);
  const { errors: detailsErrors } = validateDetailsSlice(details);

  const cloud = useAppSelector(selectCloudSlice);
  const { errors: cloudErrors } = validateCloudSlice(cloud);

  const filesystem = useAppSelector(selectFilesystemSlice);
  const { errors: filesystemErrors } = validateFilesystemSlice(
    filesystem,
    blueprintMode,
    restrictions.filesystem.shouldHide,
  );

  const system = useAppSelector(selectSystem);
  const { errors: systemErrors } = validateSystemSlice(system);

  const users = useAppSelector(selectUsersSlice);
  const { errors: userErrors } = validateUsersSlice(
    users,
    restrictions.users.shouldHide,
  );

  const sudoNopasswd = useAppSelector(selectSudoNopasswd);
  const { errors: installerErrors } = validateInstallerSlice(
    sudoNopasswd,
    users.users,
    users.groups,
  );

  const registration = useAppSelector(selectRegistrationSlice);
  const { errors: registrationErrors } = validateRegistrationSlice(
    registration,
    // we only need to pass `aap` here, we set register-later for
    // hidden registrations
    restrictions.aap.shouldHide,
  );

  const contentSlice = useAppSelector(selectContentSlice);
  const { errors: contentErrors } = validateContentSlice(contentSlice);

  // TODO: this will need to be integrated into useCustomizationRestrictions
  const hasInstallerTarget = targetEnvironments.includes('image-installer');

  // The "Local images" source is a fake door: it only shows a coming-soon
  // note, so the wizard must not proceed past base settings.
  const localImageSourceSelected =
    isOnPremise && isImageMode && imageSourceType === 'local';

  const baseSettingsInvalid =
    targetEnvironments.length === 0 ||
    (isImageMode && !imageSource) ||
    detailsErrors.length > 0 ||
    cloudErrors.length > 0 ||
    verification.base.invalid ||
    registrationErrors.length > 0 ||
    contentErrors.length > 0;

  const advancedSettingsInvalid =
    filesystemErrors.length > 0 ||
    verification.advanced.invalid ||
    systemErrors.length > 0 ||
    userErrors.length > 0 ||
    installerErrors.length > 0;

  useEffect(() => {
    const hasUrlParams =
      searchParams.has('release') ||
      searchParams.has('target') ||
      searchParams.has('arch');

    if (hasUrlParams && !showWizardModal) {
      dispatch(openWizardModal('create'));
      return;
    }

    if (mode === 'create' && showWizardModal) {
      if (!hasInitialized) {
        dispatch(initializeWizard());
        dispatch(markWizardInitialized());

        const recentActivationKey = window.localStorage.getItem(
          'imageBuilder.recentActivationKey',
        );
        if (recentActivationKey) {
          dispatch(changeActivationKey(recentActivationKey));
        }
      }

      // Initialize registration URLs
      if (isProd()) {
        dispatch(changeServerUrl('subscription.rhsm.redhat.com'));
        dispatch(changeBaseUrl(CDN_PROD_URL));
        dispatch(changeProxy(undefined));
      } else {
        dispatch(changeServerUrl('subscription.rhsm.stage.redhat.com'));
        dispatch(changeBaseUrl(CDN_STAGE_URL));
        dispatch(changeProxy('squid.corp.redhat.com:3128'));
      }

      // Initialize params
      if (searchParams.get('release') === 'rhel8') {
        dispatch(changeDistribution(RHEL_8));
      }
      if (searchParams.get('release') === 'rhel9') {
        dispatch(changeDistribution(RHEL_9));
      }
      if (searchParams.get('release') === 'rhel10') {
        dispatch(changeDistribution(RHEL_10));
      }
      if (searchParams.get('arch') === AARCH64) {
        dispatch(changeArchitecture(AARCH64));
      }
      if (searchParams.get('target') === 'iso') {
        dispatch(changeImageTypes(['image-installer']));
      }
      if (searchParams.get('target') === 'qcow2') {
        dispatch(changeImageTypes(['guest-image']));
      }
    }
    // This useEffect hook should run *only* when the modal opens in create mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, showWizardModal]);

  useEffect(() => {
    if (
      (mode !== 'create' && mode !== 'import') ||
      !isOnPremise ||
      !showWizardModal
    ) {
      return;
    }

    const initializeHostDistro = async () => {
      const distro = await getHostDistro();
      dispatch(changeDistribution(distro));
      isHostDistroDetected.current = true;
    };

    const initializeHostArch = async () => {
      const arch = await getHostArch();
      dispatch(changeArchitecture(arch));
    };

    if (!searchParams.get('release')) {
      initializeHostDistro();
    }
    if (!searchParams.get('arch')) {
      initializeHostArch();
    }
    // This useEffect hook should run *only* when the modal opens in import/create mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, showWizardModal]);

  useEffect(() => {
    if (mode === 'edit' && isError) {
      dispatch(closeWizardModal());
      dispatch(setBlueprintId(undefined));
      navigate(resolvePath(''));
      addNotification({
        variant: 'warning',
        title: 'Blueprint not found',
        description: `Blueprint ${blueprintId} could not be found.`,
      });
    }
  }, [
    mode,
    isError,
    dispatch,
    navigate,
    resolvePath,
    addNotification,
    blueprintId,
  ]);

  useEffect(() => {
    if (mode === 'edit' && blueprintId && blueprintDetails) {
      const editBlueprintState = parseStateFromRequest(blueprintDetails);
      dispatch(loadWizardState(editBlueprintState));
    }
  }, [mode, blueprintId, blueprintDetails, dispatch]);

  useEffect(() => {
    if (mode !== 'create') {
      return;
    }

    if (restrictions.locale.shouldHide) {
      dispatch(clearLocale());
    }

    if (restrictions.timezone.shouldHide) {
      if (timezone) {
        dispatch(clearTimezone());
      }
      return;
    }

    const defaultTimezone =
      distribution === RHEL_10 || targetEnvironments.includes('azure')
        ? DEFAULT_TIMEZONE
        : 'America/New_York';

    if (!timezone && isHostDistroDetected.current) {
      dispatch(changeTimezone(defaultTimezone));
    }
  }, [
    distribution,
    targetEnvironments,
    mode,
    dispatch,
    restrictions,
    timezone,
  ]);

  useEffect(() => {
    if (!isOnPremise && showWizardModal && !hasTrackedWizardOpenedRef.current) {
      const accountId = userData?.identity.internal?.account_id;

      analytics.track(`${AMPLITUDE_MODULE_NAME} - Wizard Opened`, {
        module: AMPLITUDE_MODULE_NAME,
        mode: mode,
        ...(accountId && { account_id: accountId }),
      });
      hasTrackedWizardOpenedRef.current = true;
    }
  }, [showWizardModal, analytics, isOnPremise, mode, userData]);

  useEffect(() => {
    if (!isOnPremise && showWizardModal && !hasTrackedInitialStepRef.current) {
      const initialStepId =
        mode === 'edit'
          ? WIZARD_STEP_IDS.REVIEW
          : WIZARD_STEP_IDS.BASE_SETTINGS;
      const accountId = userData?.identity.internal?.account_id;

      analytics.track(`${AMPLITUDE_MODULE_NAME} - Step Viewed`, {
        module: AMPLITUDE_MODULE_NAME,
        step_id: initialStepId,
        ...(accountId && { account_id: accountId }),
        from_step_id: undefined,
      });
      hasTrackedInitialStepRef.current = true;
    }
  }, [showWizardModal, analytics, isOnPremise, mode, userData]);

  const handleStepChange = (
    _event: React.MouseEvent<HTMLButtonElement>,
    currentStep: WizardStepType,
    prevStep: WizardStepType,
  ) => {
    if (!isOnPremise) {
      const accountId = userData?.identity.internal?.account_id;

      analytics.track(`${AMPLITUDE_MODULE_NAME} - Step Viewed`, {
        module: AMPLITUDE_MODULE_NAME,
        step_id: currentStep.id,
        ...(accountId && { account_id: accountId }),
        from_step_id: prevStep.id,
      });
    }
  };

  const handleClose = () => {
    dispatch(closeWizardModal());
    dispatch(initializeWizard());
    hasTrackedInitialStepRef.current = false;
    hasTrackedWizardOpenedRef.current = false;

    if (
      searchParams.has('release') ||
      searchParams.has('target') ||
      searchParams.has('arch')
    ) {
      const params = new URLSearchParams(searchParams);
      params.delete('release');
      params.delete('target');
      params.delete('arch');
      setSearchParams(params);
    }
  };

  const CustomStatusNavItem = (
    step: WizardStepType,
    activeStep: WizardStepType,
    _steps: WizardStepType[],
    goToStepByIndex: (index: number) => void,
  ) => {
    const status = (step.id !== activeStep.id && step.status) || 'default';

    const isBaseSettingsStep = step.id === WIZARD_STEP_IDS.BASE_SETTINGS;
    const hasVisitedBaseSettings = _steps.find(
      (s) => s.id === WIZARD_STEP_IDS.BASE_SETTINGS,
    )?.isVisited;
    const canNavigate =
      (isBaseSettingsStep || !localImageSourceSelected) &&
      (mode === 'edit' ||
        step.isVisited ||
        isBaseSettingsStep ||
        (hasVisitedBaseSettings &&
          !baseSettingsInvalid &&
          !verification.base.pending));

    return (
      <WizardNavItem
        key={step.id}
        id={step.id}
        content={step.name}
        isCurrent={activeStep.id === step.id}
        isDisabled={step.isDisabled || !canNavigate}
        isVisited={step.isVisited || false}
        stepIndex={step.index}
        onClick={() => goToStepByIndex(step.index)}
        status={status}
      />
    );
  };

  const REVIEW_STEP_INDEX = 4;
  const startIndex = mode === 'edit' ? REVIEW_STEP_INDEX : 1;

  if (mode === 'edit' && !isSuccess) {
    return (
      <Modal
        isOpen={showWizardModal}
        aria-label='Loading image wizard'
        onClose={handleClose}
        style={{ height: '90vh', width: '80vw' }}
      >
        <Bullseye>
          <Spinner size='xl' />
        </Bullseye>
      </Modal>
    );
  }

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
  };

  return (
    <Modal
      isOpen={showWizardModal}
      aria-label='Create image wizard'
      onEscapePress={handleClose}
      style={{ height: '90vh', width: '80vw' }}
    >
      <Wizard
        onClose={handleClose}
        onStepChange={handleStepChange}
        isVisitRequired
        startIndex={startIndex}
        header={
          <WizardHeader
            onClose={handleClose}
            title='Build an image'
            description='Create custom system images with your preferred configurations, packages, and settings for different target environments and deployment scenarios.'
          />
        }
      >
        <WizardStep
          name='Base settings'
          id={WIZARD_STEP_IDS.BASE_SETTINGS}
          navItem={CustomStatusNavItem}
          status={baseSettingsInvalid ? 'error' : 'default'}
          footer={
            <CustomWizardFooter
              disableBack={true}
              status={getStepStatus({
                invalid: baseSettingsInvalid,
                pending: verification.base.pending,
                unavailable: localImageSourceSelected,
              })}
            />
          }
        >
          <Form onSubmit={handleFormSubmit}>
            <Content>
              <Title headingLevel='h1' size='xl'>
                Base settings
              </Title>
              <Content>
                Your selections below may automatically add required
                configurations in subsequent steps.
              </Content>
            </Content>
            {/* Conditionally render steps with dividers between them */}
            {[
              <DetailsStep key='details' />,
              <ImageOutputStep key='image-output' />,
              !restrictions.registration.shouldHide && (
                <RegistrationStep key='registration' />
              ),
              !restrictions.repositories.shouldHide && (
                <RepeatableBuildStep key='repeatable-build' />
              ),
              !(
                restrictions.openscap.shouldHide && restrictions.fips.shouldHide
              ) && <OscapStep key='oscap' />,
            ]
              .filter(Boolean)
              .flatMap((component, index, array) =>
                index < array.length - 1
                  ? [
                      component,
                      <Divider
                        key={`divider-${index}`}
                        className='pf-v6-u-mt-xl'
                      />,
                    ]
                  : [component],
              )}
          </Form>
        </WizardStep>
        <WizardStep
          name='Repositories and packages'
          id={WIZARD_STEP_IDS.CONTENT}
          navItem={CustomStatusNavItem}
          status='default'
          isHidden={
            restrictions.repositories.shouldHide &&
            restrictions.packages.shouldHide
          }
          footer={<CustomWizardFooter status='ready' />}
        >
          <Form onSubmit={handleFormSubmit}>
            <Content>
              <Title headingLevel='h1' size='xl'>
                Repositories and packages
              </Title>
              <Content>
                Choose the repositories and individual packages to include in
                your image. You can select from standard RHEL repositories or
                add your own custom content. The selections on this page may
                automatically add required configurations in subsequent steps.
              </Content>
            </Content>
            {!restrictions.repositories.shouldHide && <RepositoriesStep />}
            {!restrictions.repositories.shouldHide &&
              !restrictions.packages.shouldHide && <br />}
            {!restrictions.packages.shouldHide && <PackagesStep />}
          </Form>
        </WizardStep>
        <WizardStep
          name='Advanced settings'
          id={WIZARD_STEP_IDS.ADVANCED_SETTINGS}
          navItem={CustomStatusNavItem}
          status={advancedSettingsInvalid ? 'error' : 'default'}
          isHidden={
            restrictions.filesystem.shouldHide &&
            restrictions.timezone.shouldHide &&
            restrictions.locale.shouldHide &&
            restrictions.hostname.shouldHide &&
            restrictions.kernel.shouldHide &&
            restrictions.services.shouldHide &&
            restrictions.firewall.shouldHide &&
            restrictions.users.shouldHide &&
            restrictions.firstboot.shouldHide &&
            // TODO: this will need to be integrated into useCustomizationRestrictions
            !(isInstallerEnabled && hasInstallerTarget)
          }
          footer={
            <CustomWizardFooter
              status={getStepStatus({
                invalid: advancedSettingsInvalid,
                pending: verification.advanced.pending,
              })}
            />
          }
        >
          <Form onSubmit={handleFormSubmit}>
            <Content>
              <Title headingLevel='h1' size='xl'>
                Advanced settings
              </Title>
              <Content>
                Define additional specifications to fully customize your image.
                Use these settings to manage system identity, infrastructure
                configurations like kernel and file systems, and security rules
                including firewall and user access.
              </Content>
            </Content>
            {/* Conditionally render steps with dividers between them */}
            {[
              !restrictions.filesystem.shouldHide && (
                <FileSystemStep key='filesystem' />
              ),
              !restrictions.timezone.shouldHide && (
                <TimezoneStep key='timezone' />
              ),
              !restrictions.locale.shouldHide && <LocaleStep key='locale' />,
              !restrictions.hostname.shouldHide && (
                <HostnameStep key='hostname' />
              ),
              !restrictions.kernel.shouldHide && <KernelStep key='kernel' />,
              !restrictions.services.shouldHide && (
                <ServicesStep key='services' />
              ),
              !restrictions.firewall.shouldHide && (
                <FirewallStep key='firewall' />
              ),
              !restrictions.users.shouldHide && <UsersStep key='users' />,
              !restrictions.users.shouldHide && <UserGroupsStep key='groups' />,
              isInstallerEnabled && hasInstallerTarget && (
                <InstallerStep key='installer' />
              ),
              !restrictions.firstboot.shouldHide && (
                <FirstBootStep key='firstboot' />
              ),
            ]
              .filter(Boolean)
              .flatMap((component, index, array) =>
                index < array.length - 1
                  ? [
                      component,
                      <Divider
                        key={`divider-${index}`}
                        className='pf-v6-u-mt-xl'
                      />,
                    ]
                  : [component],
              )}
          </Form>
        </WizardStep>
        <WizardStep
          name='Review'
          id={WIZARD_STEP_IDS.REVIEW}
          navItem={CustomStatusNavItem}
          status='default'
          footer={<ReviewWizardFooter />}
        >
          <Form>
            <Content>
              <Title headingLevel='h1' size='xl'>
                Review image configuration
              </Title>
              <Content>
                Verify your image specifications and configurations. Review the
                details below to ensure accuracy before you initiate the build.
              </Content>
            </Content>
            <ReviewStep />
          </Form>
        </WizardStep>
      </Wizard>
    </Modal>
  );
};

export default CreateImageWizard;
