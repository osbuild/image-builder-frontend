import React from 'react';

import {
  Button,
  Flex,
  useWizardContext,
  WizardFooterWrapper,
} from '@patternfly/react-core';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { flushSync } from 'react-dom';

import { AMPLITUDE_MODULE_NAME, WIZARD_STEP_IDS } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsOnPremise } from '@/store/slices/env';
import {
  clearPendingInputs,
  resetForceShowErrors,
  setForceShowErrors,
} from '@/store/slices/wizard';

import { scrollToFirstError } from '../utilities/scrollToFirstError';

export type StepStatus = 'ready' | 'invalid' | 'disabled';

type CustomWizardFooterPropType = {
  disableBack?: boolean;
  status: StepStatus;
  beforeNext?: () => boolean;
};

export const CustomWizardFooter = ({
  disableBack,
  status,
  beforeNext,
}: CustomWizardFooterPropType) => {
  const { goToNextStep, goToPrevStep, goToStepById, close, activeStep } =
    useWizardContext();
  const { analytics } = useChrome();
  const dispatch = useAppDispatch();
  const isOnPremise = useAppSelector(selectIsOnPremise);
  const reviewAndFinishBtnID = 'wizard-review-and-finish-btn';
  const cancelBtnID = 'wizard-cancel-btn';

  const handleNext = () => {
    if (status === 'invalid') {
      flushSync(() => {
        dispatch(setForceShowErrors());
      });
      scrollToFirstError();
      return;
    }
    if (!beforeNext || beforeNext()) {
      dispatch(resetForceShowErrors());
      goToNextStep();
    }
  };

  const handleReview = () => {
    if (status === 'invalid') {
      flushSync(() => {
        dispatch(setForceShowErrors());
      });
      scrollToFirstError();
      return;
    }
    if (!beforeNext || beforeNext()) {
      if (!isOnPremise) {
        analytics.track(`${AMPLITUDE_MODULE_NAME} - Button Clicked`, {
          module: AMPLITUDE_MODULE_NAME,
          button_id: reviewAndFinishBtnID,
          active_step_id: activeStep.id,
        });
      }
      dispatch(resetForceShowErrors());
      goToStepById(WIZARD_STEP_IDS.REVIEW);
    }
  };

  return (
    <WizardFooterWrapper>
      <Flex
        columnGap={{ default: 'columnGapSm' }}
        justifyContent={{ default: 'justifyContentFlexEnd' }}
      >
        <Button
          variant='secondary'
          onClick={() => {
            dispatch(resetForceShowErrors());
            dispatch(clearPendingInputs());
            goToPrevStep();
          }}
          isDisabled={disableBack || false}
        >
          Back
        </Button>
        <Button
          variant='secondary'
          onClick={handleNext}
          isDisabled={status === 'disabled'}
        >
          Next
        </Button>
        <Button
          variant='primary'
          onClick={handleReview}
          isDisabled={status === 'disabled'}
        >
          Review image
        </Button>
        <Button
          variant='link'
          onClick={() => {
            if (!isOnPremise) {
              analytics.track(`${AMPLITUDE_MODULE_NAME} - Button Clicked`, {
                module: AMPLITUDE_MODULE_NAME,
                button_id: cancelBtnID,
                active_step_id: activeStep.id,
              });
            }
            close();
          }}
        >
          Cancel
        </Button>
      </Flex>
    </WizardFooterWrapper>
  );
};

export default CustomWizardFooter;
