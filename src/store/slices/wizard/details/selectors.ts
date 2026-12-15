import { RootState } from '@/store';

export const selectWizardMode = (state: RootState) => {
  return state.wizard.details.mode;
};

export const selectBlueprintId = (state: RootState) => {
  return state.wizard.details.blueprint.id;
};

export const selectBlueprintName = (state: RootState) => {
  return state.wizard.details.blueprint.name;
};

export const selectIsCustomName = (state: RootState) => {
  return state.wizard.details.blueprint.isCustomName;
};

export const selectMetadata = (state: RootState) => {
  return state.wizard.details.metadata;
};

export const selectBlueprintDescription = (state: RootState) => {
  return state.wizard.details.blueprint.description;
};

export const selectDetailsSlice = (state: RootState) => {
  return state.wizard.details;
};
