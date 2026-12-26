import React, { useEffect, useState } from 'react';

import {
  Button,
  Dropdown,
  Flex,
  MenuToggle,
  useWizardContext,
  WizardFooterWrapper,
} from '@patternfly/react-core';
import { MenuToggleElement } from '@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle';

import { WIZARD_STEP_IDS } from '@/constants';
import {
  useCreateBPWithNotification as useCreateBlueprintMutation,
  useUpdateBPWithNotification as useUpdateBlueprintMutation,
} from '@/Hooks';
import { useCustomizationRestrictions } from '@/store/api/distributions';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectSelectedBlueprintId } from '@/store/slices/blueprint';
import {
  clearPendingInputs,
  resetForceShowErrors,
  selectImageTypes,
  selectWizardState,
  setForceShowErrors,
  validateWizard,
} from '@/store/slices/wizard';
import { selectWizardModalMode } from '@/store/slices/wizardModal';

import {
  CreateSaveAndBuildBtn,
  CreateSaveButton,
} from '../steps/Review/Footer/CreateDropdown';
import {
  EditSaveAndBuildBtn,
  EditSaveButton,
} from '../steps/Review/Footer/EditDropdown';
import { scrollToFirstError } from '../utilities/scrollToFirstError';
import { useWizardVerification } from '../verification';

const ReviewWizardFooter = () => {
  const { goToPrevStep, goToStepById, close } = useWizardContext();
  const dispatch = useAppDispatch();
  const { isSuccess: isCreateSuccess, reset: resetCreate } =
    useCreateBlueprintMutation({ fixedCacheKey: 'createBlueprintKey' });

  const { isSuccess: isUpdateSuccess, reset: resetUpdate } =
    useUpdateBlueprintMutation({ fixedCacheKey: 'updateBlueprintKey' });
  const mode = useAppSelector(selectWizardModalMode);
  const blueprintId = useAppSelector(selectSelectedBlueprintId);
  const targetEnvironments = useAppSelector(selectImageTypes);
  const [isOpen, setIsOpen] = useState(false);

  const { restrictions } = useCustomizationRestrictions({
    selectedImageTypes: targetEnvironments,
  });
  const wizard = useAppSelector(selectWizardState);
  const { base, advanced } = validateWizard(wizard, restrictions);
  const verification = useWizardVerification();

  useEffect(() => {
    if (isUpdateSuccess || isCreateSuccess) {
      resetCreate();
      resetUpdate();
      close();
    }
  }, [isUpdateSuccess, isCreateSuccess, resetCreate, resetUpdate, close]);

  const validateBeforeAction = (): boolean => {
    const baseInvalid = base.invalid || verification.base.invalid;
    const advancedInvalid = advanced.invalid || verification.advanced.invalid;
    if (!baseInvalid && !advancedInvalid) return true;
    dispatch(setForceShowErrors());
    goToStepById(
      baseInvalid
        ? WIZARD_STEP_IDS.BASE_SETTINGS
        : WIZARD_STEP_IDS.ADVANCED_SETTINGS,
    );
    requestAnimationFrame(() => {
      scrollToFirstError();
    });
    return false;
  };

  const onToggleClick = () => {
    if (validateBeforeAction()) {
      setIsOpen(!isOpen);
    }
  };

  const isEditMode = mode === 'edit';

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
        >
          Back
        </Button>
        <Dropdown
          isOpen={isOpen}
          onOpenChange={(isOpen: boolean) => setIsOpen(isOpen)}
          toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
            <MenuToggle
              variant='primary'
              ref={toggleRef}
              onClick={onToggleClick}
              isExpanded={isOpen}
              splitButtonItems={
                isEditMode
                  ? [
                      <EditSaveButton
                        key='wizard-edit-save-btn'
                        setIsOpen={setIsOpen}
                        blueprintId={blueprintId || ''}
                        validateBeforeAction={validateBeforeAction}
                      />,
                    ]
                  : [
                      <CreateSaveButton
                        key='wizard-create-save-btn'
                        setIsOpen={setIsOpen}
                        validateBeforeAction={validateBeforeAction}
                      />,
                    ]
              }
            />
          )}
          onSelect={() => setIsOpen(false)}
        >
          {isEditMode ? (
            <EditSaveAndBuildBtn
              blueprintId={blueprintId || ''}
              setIsOpen={setIsOpen}
              validateBeforeAction={validateBeforeAction}
            />
          ) : (
            <CreateSaveAndBuildBtn
              setIsOpen={setIsOpen}
              validateBeforeAction={validateBeforeAction}
            />
          )}
        </Dropdown>
        <Button variant='link' onClick={close}>
          Cancel
        </Button>
      </Flex>
    </WizardFooterWrapper>
  );
};

export default ReviewWizardFooter;
