import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { Module, Repository } from '@/store/api/backend';
import { ApiRepositoryResponseRead } from '@/store/api/contentSources';
import { yyyyMMddFormat } from '@/Utilities/time';

import { initialState } from './state';
import {
  CustomRepositoryWithFlag,
  IBPackage,
  IBPackageGroup,
  PayloadRepositoryWithFlag,
} from './types';
import {
  convertSchemaToIBCustomRepo,
  convertSchemaToIBPayloadRepo,
} from './utilities';

import { initializeWizard, loadWizardState } from '../actions';

export const contentSlice = createSlice({
  name: 'wizard/content',
  initialState,
  reducers: {
    changeSnapshotMode: (
      state,
      action: PayloadAction<'template' | 'latest' | 'snapshot'>,
    ) => {
      if (action.payload === state.snapshotting.mode) return;
      if (action.payload === 'latest') {
        state.snapshotting = {
          mode: action.payload,
        };
        return;
      }

      if (action.payload === 'template') {
        state.snapshotting = {
          mode: 'template',
          template: '',
          name: '',
        };
        return;
      }

      state.snapshotting = {
        mode: 'snapshot',
        date: `${yyyyMMddFormat(new Date())}T00:00:00.000Z`,
      };
    },
    changeSnapshotDate: (state, action: PayloadAction<string>) => {
      if (state.snapshotting.mode !== 'snapshot') return;
      // TODO: we could use the schema to handle this transformation
      // Store DatePicker's YYYY-MM-DD format as RFC3339 e.g. "2025-11-26T00:00:00.000Z" in state
      const yyyyMMDDRegex = /^\d{4}-\d{2}-\d{2}$/;
      const date = new Date(action.payload);
      if (yyyyMMDDRegex.test(action.payload) && !isNaN(date.getTime())) {
        state.snapshotting.date = date.toISOString();
      } else {
        // For empty strings or already-ISO formatted strings, store as-is
        state.snapshotting.date = action.payload;
      }
    },
    changeTemplate: (state, action: PayloadAction<string>) => {
      if (state.snapshotting.mode !== 'template') return;
      state.snapshotting.template = action.payload;
    },
    changeTemplateName: (state, action: PayloadAction<string>) => {
      if (state.snapshotting.mode !== 'template') return;
      state.snapshotting.name = action.payload;
    },
    changeRedHatRepositories: (state, action: PayloadAction<Repository[]>) => {
      state.repositories.redHatRepositories = action.payload;
    },
    addRepository: (
      state,
      action: PayloadAction<{
        repo: ApiRepositoryResponseRead;
        isRecommended?: boolean;
      }>,
    ) => {
      const { repo, isRecommended } = action.payload;

      if (!repo.uuid) return;

      if (isRecommended) {
        const alreadyExists = state.repositories.customRepositories.some(
          (r) => r.id === repo.uuid,
        );
        if (alreadyExists) return;
      }

      const customRepo: CustomRepositoryWithFlag = {
        ...convertSchemaToIBCustomRepo(repo),
        ...(isRecommended ? { isRecommended: true } : {}),
      };
      const payloadRepo: PayloadRepositoryWithFlag = {
        ...convertSchemaToIBPayloadRepo(repo),
        ...(isRecommended ? { isRecommended: true } : {}),
      };

      state.repositories.customRepositories.push(customRepo);
      state.repositories.payloadRepositories.push(payloadRepo);
    },
    removeRepositoriesById: (state, action: PayloadAction<string[]>) => {
      const idsToRemove = new Set(action.payload);
      state.repositories.customRepositories =
        state.repositories.customRepositories.filter(
          ({ id }) => !idsToRemove.has(id),
        );
      state.repositories.payloadRepositories =
        state.repositories.payloadRepositories.filter(
          ({ id }) => !id || !idsToRemove.has(id),
        );
    },
    setRepositoriesFromContentSources: (
      state,
      action: PayloadAction<ApiRepositoryResponseRead[]>,
    ) => {
      state.repositories.customRepositories = action.payload.map((repo) =>
        convertSchemaToIBCustomRepo(repo),
      );
      state.repositories.payloadRepositories = action.payload.map((repo) =>
        convertSchemaToIBPayloadRepo(repo),
      );
    },
    removeRecommendedRepositoriesById: (
      state,
      action: PayloadAction<string[]>,
    ) => {
      const idsToRemove = new Set(action.payload);
      state.repositories.customRepositories =
        state.repositories.customRepositories.filter(
          ({ id, isRecommended }) => !isRecommended || !idsToRemove.has(id),
        );
      state.repositories.payloadRepositories =
        state.repositories.payloadRepositories.filter(
          ({ id, isRecommended }) =>
            !isRecommended || !id || !idsToRemove.has(id),
        );
    },
    addPackage: (state, action: PayloadAction<IBPackage>) => {
      const existingPackageIndex = state.packages.findIndex(
        (pkg) => pkg.name === action.payload.name,
      );

      if (existingPackageIndex !== -1) {
        state.packages[existingPackageIndex] = action.payload;
      } else {
        state.packages.unshift(action.payload);
      }
    },
    removePackage: (state, action: PayloadAction<IBPackage['name']>) => {
      const index = state.packages.findIndex(
        (pkg) => pkg.name === action.payload,
      );
      if (index !== -1) {
        state.packages.splice(index, 1);
      }
    },
    addModule: (state, action: PayloadAction<Module>) => {
      const existingModuleIndex = state.enabledModules.findIndex(
        (module) => module.name === action.payload.name,
      );

      if (existingModuleIndex !== -1) {
        state.enabledModules[existingModuleIndex] = action.payload;
      } else {
        state.enabledModules.push(action.payload);
      }
    },
    removeModule: (state, action: PayloadAction<Module['name']>) => {
      const index = state.enabledModules.findIndex(
        (module) => module.name === action.payload,
      );
      // count other packages from the same module
      const pkgCount = state.packages.filter(
        (pkg) => pkg.module_name === action.payload,
      );
      // if the module exists and it's not connected to any packages, remove it
      if (index !== -1 && pkgCount.length < 1) {
        state.enabledModules.splice(index, 1);
      }
    },
    addPackageGroup: (state, action: PayloadAction<IBPackageGroup>) => {
      const existingGrpIndex = state.groups.findIndex(
        (grp) => grp.name === action.payload.name,
      );

      if (existingGrpIndex !== -1) {
        state.groups[existingGrpIndex] = action.payload;
      } else {
        state.groups.unshift(action.payload);
      }
    },
    removePackageGroup: (
      state,
      action: PayloadAction<IBPackageGroup['name']>,
    ) => {
      const index = state.groups.findIndex(
        (grp) => grp.name === action.payload,
      );
      if (index !== -1) {
        state.groups.splice(index, 1);
      }
    },
    setVerifiedLocaleLangpacks: (state, action: PayloadAction<string[]>) => {
      state.verifiedLocaleLangpacks = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // we need to add these cases so that the submodule slice also
      // reacts to the top-level initialize and loadWizardState calls
      .addCase(initializeWizard, () => initialState)
      .addCase(
        loadWizardState,
        // Payload may lack `content` if loading a blueprint serialised before
        // this subslice existed, so fall back defensively despite the type.
        (_state, action) =>
          (action.payload as Partial<typeof action.payload>).content ??
          initialState,
      );
  },
});

export const {
  changeSnapshotMode,
  changeSnapshotDate,
  changeTemplate,
  changeTemplateName,
  addPackage,
  removePackage,
  addModule,
  removeModule,
  addPackageGroup,
  removePackageGroup,
  changeRedHatRepositories,
  addRepository,
  removeRepositoriesById,
  removeRecommendedRepositoriesById,
  setRepositoriesFromContentSources,
  setVerifiedLocaleLangpacks,
} = contentSlice.actions;
