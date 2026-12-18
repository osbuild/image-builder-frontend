import React, { useEffect } from 'react';

import {
  Alert,
  AlertActionLink,
  Button,
  Content,
  Flex,
  FlexItem,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Popover,
  Radio,
  Switch,
  Title,
} from '@patternfly/react-core';
import { InfoCircleIcon } from '@patternfly/react-icons';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { skipToken } from '@reduxjs/toolkit/query';

import ExternalLinkButton from '@/Components/CreateImageWizard/utilities/ExternalLinkButton';
import { CustomizationLabels } from '@/Components/sharedComponents/CustomizationLabels';
import {
  AMPLITUDE_MODULE_NAME,
  COMPLIANCE_URL,
  FIRST_BOOT_SERVICE,
  OSCAP_URL,
} from '@/constants';
import { useGetUser } from '@/Hooks';
import {
  DistributionProfileItem,
  useBackendPrefetch,
  useGetOscapCustomizationsQuery,
  useGetOscapProfilesQuery,
} from '@/store/api/backend';
import { useSecuritySummary } from '@/store/api/backend/hooks';
import { usePoliciesQuery } from '@/store/api/compliance';
import { useCustomizationRestrictions } from '@/store/api/distributions';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';
import {
  changeComplianceType,
  changeDisabledServices,
  changeEnabledServices,
  changeFips,
  changeFscMode,
  changeMaskedServices,
  clearKernelAppend,
  ComplianceType,
  removeBetaFromRelease,
  removePackage,
  selectCompliancePolicyID,
  selectComplianceProfileID,
  selectComplianceType,
  selectDistribution,
  selectFips,
  selectImageTypes,
  selectRegistrationType,
  selectServices,
  setCompliancePolicy,
  setOscapProfile,
} from '@/store/slices/wizard';
import { useOnPremOpenSCAPAvailable } from '@/Utilities/useOnPremOpenSCAP';

import OscapOnPremSpinner from './components/OnPremSpinner';
import OscapOnPremWarning from './components/OnPremWarning';
import PolicyDetails from './components/PolicyDetails';
import PolicySelector from './components/PolicySelector';
import OpenScapProfileDetails from './components/ProfileDetails';
import ProfileSelector from './components/ProfileSelector';

const OscapContent = () => {
  const dispatch = useAppDispatch();
  const registrationType = useAppSelector(selectRegistrationType);
  const complianceType = useAppSelector(selectComplianceType);
  const policyID = useAppSelector(selectCompliancePolicyID);
  const profileID = useAppSelector(selectComplianceProfileID);
  const fips = useAppSelector(selectFips);
  const services = useAppSelector(selectServices);
  const imageTypes = useAppSelector(selectImageTypes);
  const prefetchOscapProfile = useBackendPrefetch('getOscapProfiles', {});
  const release = removeBetaFromRelease(useAppSelector(selectDistribution));
  const majorVersion = release.split('-')[1];

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: imageTypes,
  });

  const {
    data: profiles,
    isFetching,
    isSuccess,
    isError,
    refetch,
  } = useGetOscapProfilesQuery(
    {
      distribution: release,
    },
    { skip: complianceType !== 'openscap' || restrictions.openscap.shouldHide },
  );

  const { data: currentProfileData } = useGetOscapCustomizationsQuery(
    profileID && !restrictions.openscap.shouldHide
      ? {
          distribution: release,
          profile: profileID as DistributionProfileItem,
        }
      : skipToken,
  );

  useEffect(() => {
    prefetchOscapProfile({ distribution: release });
    // This useEffect hook should run *only* on mount and therefore has an empty
    // dependency array. eslint's exhaustive-deps rule does not support this use.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { fipsRequired } = useSecuritySummary();

  const handleFipsToggle = (checked: boolean) => {
    dispatch(changeFips(checked));
  };

  const handleTypeChange = (complianceType: ComplianceType) => {
    dispatch(changeComplianceType(complianceType));

    // Avoid showing profile information when switching between types by
    // clearing the compliance data.
    dispatch(
      setCompliancePolicy({ policyID: undefined, policyTitle: undefined }),
    );
    dispatch(setOscapProfile(undefined));

    const pkgs = currentProfileData?.packages || [];
    for (const pkg of pkgs) {
      dispatch(removePackage(pkg));
    }

    const enabledServices = services.enabled.includes(FIRST_BOOT_SERVICE)
      ? [FIRST_BOOT_SERVICE]
      : [];

    dispatch(changeFscMode('automatic'));
    dispatch(changeEnabledServices(enabledServices));
    dispatch(changeMaskedServices([]));
    dispatch(changeDisabledServices([]));
    dispatch(clearKernelAppend());
    dispatch(changeFips(false));
  };

  const { analytics, auth } = useChrome();
  const { userData } = useGetUser(auth);
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const [onPremOpenSCAPAvailable, isLoadingOnPrem] =
    useOnPremOpenSCAPAvailable();
  const { data: policies } = usePoliciesQuery(
    {
      filter: `os_major_version=${majorVersion}`,
    },
    {
      skip:
        complianceType !== 'compliance' ||
        isOnPremise ||
        restrictions.openscap.shouldHide,
    },
  );

  return (
    <>
      <>
        {
          // TODO: for now we will just check openscap, but
          // this is an edge case where we have two different
          // customizations in this step
          // NOTE: the openscap customization covers both
          // 'compliance' & 'openscap' here
        }
        <CustomizationLabels customization={'openscap'} />
        <Content>
          <Title headingLevel='h2' size='lg' id='security-section'>
            Security
          </Title>
          {restrictions.openscap.shouldHide ? (
            <Content component='small'>Configure security settings.</Content>
          ) : (
            <Content component='small'>
              Select which Red Hat Lightspeed compliance policy or OpenSCAP
              profile to be compliant-ready for. Red Hat Lightspeed compliance
              allows the use of tailored policies, whereas OpenSCAP provides
              default versions. This step automatically helps monitor the
              adherence of your registered RHEL systems to a selected policy or
              profile.
            </Content>
          )}
        </Content>
        {!restrictions.openscap.shouldHide &&
          registrationType === 'register-later' &&
          complianceType !== 'none' && (
            <Alert
              title='Compliance will not work until you register your systems with Red Hat Lightspeed.'
              variant='warning'
              isInline
              isLiveRegion
            />
          )}
        {!restrictions.openscap.shouldHide &&
          (isOnPremise && isLoadingOnPrem ? (
            <OscapOnPremSpinner />
          ) : isOnPremise && !onPremOpenSCAPAvailable ? (
            <OscapOnPremWarning />
          ) : (
            <FormGroup>
              <Content className='pf-v6-u-pb-sm'>
                <Radio
                  id='security-type-none'
                  name='security-type'
                  label='No additional policy or profile'
                  isChecked={complianceType === 'none'}
                  onChange={() => handleTypeChange('none')}
                />
              </Content>
              {!isOnPremise && (
                <>
                  <Content className='pf-v6-u-pb-sm'>
                    <Radio
                      id='security-type-compliance'
                      name='security-type'
                      label='Use a custom compliance policy'
                      isChecked={complianceType === 'compliance'}
                      onChange={() => handleTypeChange('compliance')}
                      body={
                        complianceType === 'compliance' && (
                          <Content className='pf-v6-u-pb-sm'>
                            <Flex spaceItems={{ default: 'spaceItemsMd' }}>
                              <FlexItem className='pf-v6-u-w-50'>
                                <PolicySelector />
                              </FlexItem>
                              <FlexItem>
                                <Popover
                                  headerContent='Details'
                                  bodyContent={<PolicyDetails />}
                                  minWidth='30rem'
                                >
                                  <Button
                                    variant='secondary'
                                    icon={<InfoCircleIcon />}
                                    iconPosition='left'
                                    isDisabled={!policyID}
                                  >
                                    View details
                                  </Button>
                                </Popover>
                              </FlexItem>
                            </Flex>
                            <FormHelperText>
                              <HelperText>
                                <HelperTextItem>
                                  <ExternalLinkButton
                                    url={COMPLIANCE_URL}
                                    analyticsStepId='step-oscap'
                                  >
                                    Manage Red Hat Lightspeed compliance
                                  </ExternalLinkButton>
                                </HelperTextItem>
                              </HelperText>
                            </FormHelperText>
                          </Content>
                        )
                      }
                    />
                  </Content>
                </>
              )}
              <Content className='pf-v6-u-pb-sm'>
                <Radio
                  id='security-type-openscap'
                  name='security-type'
                  label='Use a default OpenSCAP profile'
                  isChecked={complianceType === 'openscap'}
                  onChange={() => handleTypeChange('openscap')}
                  body={
                    complianceType === 'openscap' && (
                      <Content className='pf-v6-u-pb-sm'>
                        <Flex spaceItems={{ default: 'spaceItemsMd' }}>
                          <FlexItem className='pf-v6-u-w-50'>
                            <ProfileSelector
                              profiles={profiles}
                              isFetching={isFetching}
                              isSuccess={isSuccess}
                              refetch={refetch}
                            />
                          </FlexItem>
                          <FlexItem>
                            <Popover
                              headerContent='Details'
                              bodyContent={<OpenScapProfileDetails />}
                              minWidth='30rem'
                            >
                              <Button
                                variant='secondary'
                                icon={<InfoCircleIcon />}
                                iconPosition='left'
                                isDisabled={!profileID}
                              >
                                View details
                              </Button>
                            </Popover>
                          </FlexItem>
                        </Flex>
                        <FormHelperText>
                          <HelperText>
                            <HelperTextItem>
                              <ExternalLinkButton
                                url={OSCAP_URL}
                                analyticsStepId='step-oscap'
                              >
                                Manage with OpenSCAP
                              </ExternalLinkButton>
                            </HelperTextItem>
                          </HelperText>
                        </FormHelperText>
                      </Content>
                    )
                  }
                />
              </Content>
            </FormGroup>
          ))}

        {!restrictions.openscap.shouldHide &&
          Array.isArray(policies?.data) &&
          policies.data.length === 0 &&
          complianceType === 'compliance' && (
            <Alert
              variant='info'
              isInline
              title='No compliance policies created'
            >
              <p>
                Currently there are no compliance policies in your environment.
                To help you get started, select one of the default policies
                below and we will create the policy for you. However, in order
                to modify the policy or to create a new one, you must go through
                Red Hat Lightspeed compliance.
              </p>
              <AlertActionLink
                component='a'
                onClick={() => {
                  if (!isOnPremise) {
                    analytics.track(
                      `${AMPLITUDE_MODULE_NAME} - Outside link clicked`,
                      {
                        step_id: 'step-oscap',
                        account_id:
                          userData?.identity.internal?.account_id ||
                          'Not found',
                      },
                    );
                  }
                }}
                href={COMPLIANCE_URL}
              >
                Save blueprint and navigate to Red Hat Lightspeed compliance
              </AlertActionLink>
            </Alert>
          )}

        {isError && onPremOpenSCAPAvailable && (
          <Alert
            title='Error fetching the OpenSCAP profiles'
            variant='danger'
            isInline
          >
            Cannot get the list of profiles
          </Alert>
        )}

        <FormGroup>
          <Switch
            id='fips-enabled-switch'
            label='Enable FIPS mode'
            isChecked={fips.enabled}
            isDisabled={fipsRequired}
            onChange={(_event, checked) => handleFipsToggle(checked)}
            hasCheckIcon
          />
          <FormHelperText>
            <HelperText>
              <HelperTextItem>
                {fipsRequired
                  ? 'FIPS mode is required by the selected compliance profile and cannot be disabled.'
                  : 'Enable FIPS mode at build time to ensure that all cryptographic key material is generated using FIPS-approved algorithms. This setting persists on boot, ensuring full compliance.'}
              </HelperTextItem>
            </HelperText>
          </FormHelperText>
        </FormGroup>
      </>
    </>
  );
};

const OscapStep = () => {
  return <OscapContent />;
};

export default OscapStep;
