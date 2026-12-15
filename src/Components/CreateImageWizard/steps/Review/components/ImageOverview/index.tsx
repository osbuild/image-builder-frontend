import React, { useMemo } from 'react';

import { Card, CardBody, Content, Title } from '@patternfly/react-core';

import { MajorReleasesLifecyclesChart } from '@/Components/CreateImageWizard/steps/ImageOutput/components/ReleaseLifecycle';
import { ON_PREM_RELEASES, RELEASES, RHEL_8, RHEL_9 } from '@/constants';
import { useTargetEnvironmentCategories } from '@/Hooks';
import { useAppSelector } from '@/store/hooks';
import {
  selectArchitecture,
  selectBlueprintDescription,
  selectBlueprintName,
  selectDistribution,
  selectImageReference,
  selectImageTypes,
  selectIsImageMode,
  selectIsOnPremise,
} from '@/store/slices';

import { MiscFormats, PrivateClouds, PublicClouds } from './components';

import { ReviewCardHeader, ReviewGroup, ReviewList } from '../shared';

const ImageOverview = () => {
  const imageName = useAppSelector(selectBlueprintName);
  const description = useAppSelector(selectBlueprintDescription);
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const isImageMode = useAppSelector(selectIsImageMode);
  const imageSource = useAppSelector(selectImageReference);
  const distribution = useAppSelector(selectDistribution);
  const arch = useAppSelector(selectArchitecture);

  const environments = useAppSelector(selectImageTypes);
  const { publicClouds, privateClouds, miscFormats } =
    useTargetEnvironmentCategories(environments);

  const releases = isOnPremise ? ON_PREM_RELEASES : RELEASES;

  const release = useMemo(() => {
    if (isImageMode) return imageSource;

    return releases.get(distribution);
  }, [releases, distribution, isImageMode, imageSource]);

  return (
    <Card>
      <ReviewCardHeader
        title='Image overview'
        stepId='base-settings-step'
        sectionId='image-output-section'
      />
      <CardBody>
        <ReviewList>
          <ReviewGroup heading='Name' description={imageName} />
          {description && (
            <ReviewGroup heading='Details' description={description} />
          )}
          {
            // TODO: the author line item isn't supported in the
            // backend yet, so we can't show this just yet
          }
          <ReviewGroup
            heading={!isImageMode ? 'Base release' : 'Image'}
            description={
              <>
                {release}
                {!isImageMode &&
                  (distribution === RHEL_8 || distribution === RHEL_9) && (
                    <Content className='pf-v6-u-mt-md'>
                      <MajorReleasesLifecyclesChart />
                    </Content>
                  )}
              </>
            }
          />
          <ReviewGroup
            className='pf-v6-u-mb-md'
            heading='Architecture'
            description={arch}
          />
          <Title headingLevel='h3' size='md'>
            Target environments
          </Title>
          <PublicClouds environments={publicClouds} />
          <PrivateClouds environments={privateClouds} />
          <MiscFormats environments={miscFormats} />
        </ReviewList>
      </CardBody>
    </Card>
  );
};

export default ImageOverview;
