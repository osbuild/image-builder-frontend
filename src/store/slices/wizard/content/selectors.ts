import { createSelector } from '@reduxjs/toolkit';

import { RootState } from '@/store';

export const selectSnapshotMode = (state: RootState) => {
  return state.wizard.content.snapshotting.mode;
};

export const selectSnapshot = (state: RootState) => {
  return state.wizard.content.snapshotting;
};

export const selectUseLatest = (state: RootState) => {
  return state.wizard.content.snapshotting.mode === 'latest';
};

export const selectSnapshotDate = (state: RootState) => {
  if (state.wizard.content.snapshotting.mode !== 'snapshot') return;
  return state.wizard.content.snapshotting.date;
};

export const selectTemplate = (state: RootState) => {
  if (state.wizard.content.snapshotting.mode !== 'template') return '';
  return state.wizard.content.snapshotting.template;
};

export const selectTemplateName = (state: RootState) => {
  if (state.wizard.content.snapshotting.mode !== 'template') return;
  return state.wizard.content.snapshotting.name;
};

export const selectCustomRepositories = (state: RootState) => {
  return state.wizard.content.repositories.customRepositories;
};

export const selectPayloadRepositories = (state: RootState) => {
  return state.wizard.content.repositories.payloadRepositories;
};

export const selectRecommendedRepositories = createSelector(
  [(state: RootState) => state.wizard.content.repositories.customRepositories],
  (custom) => custom.filter((r) => r.isRecommended),
);

export const selectRedHatRepositories = (state: RootState) => {
  return state.wizard.content.repositories.redHatRepositories;
};

export const selectPackages = (state: RootState) => {
  return state.wizard.content.packages;
};

export const selectModules = (state: RootState) => {
  return state.wizard.content.enabledModules;
};

export const selectPackageGroups = (state: RootState) => {
  return state.wizard.content.groups;
};

export const selectVerifiedLocaleLangpacks = (state: RootState) => {
  return state.wizard.content.verifiedLocaleLangpacks;
};

export const selectAllRepositoryIds = createSelector(
  [selectCustomRepositories, selectPayloadRepositories],
  (custom, payload) =>
    Array.from(
      new Set([
        ...custom.map(({ id }) => id),
        ...payload.flatMap(({ id }) => (id ? [id] : [])),
      ]),
    ),
);

export const selectContentSlice = (state: RootState) => {
  return state.wizard.content;
};
