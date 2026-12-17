import { assert, describe, expect, it } from 'vitest';

import type { BootcDistributionItem } from '@/store/api/backend';
import {
  changeArchitecture,
  changeBootcDistributions,
  changeDistribution,
  changeImageOutputMode,
  changeImageReference,
  changeImageTypes,
  changeIsoPayloadReference,
  initialState,
  selectArchitecture,
  selectBootcDistributions,
  selectDistribution,
  selectImageReference,
  selectImageTypes,
  selectIsoPayloadReference,
  wizardReducer,
  type WizardState,
} from '@/store/slices/wizard';
import { createMockState } from '@/store/slices/wizard/tests/mockWizardState';

import { emptyImageModeState } from '../state';

describe('output reducers', () => {
  describe('changeImageOutputMode', () => {
    it('should change the output mode from package to image', () => {
      expect(initialState.output.mode).toBe('package');

      const result = wizardReducer(
        initialState,
        changeImageOutputMode('image'),
      );

      expect(result.output.mode).toBe('image');
    });
  });

  describe('changeImageReference', () => {
    it('should update image source', () => {
      const result = wizardReducer(
        { ...initialState, output: emptyImageModeState },
        changeImageReference('quay.io/org/image:latest'),
      );

      assert(result.output.mode === 'image');
      expect(result.output.reference).toBe('quay.io/org/image:latest');
    });

    it('should clear image source with undefined', () => {
      const stateWithSource: WizardState = {
        ...initialState,
        output: {
          ...emptyImageModeState,
          reference: 'quay.io/org/image:latest',
        },
      };

      const result = wizardReducer(stateWithSource, changeImageReference(''));

      assert(result.output.mode === 'image');
      expect(result.output.reference).toEqual('');
    });
  });

  describe('changeIsoPayloadReference', () => {
    it('should update iso payload reference', () => {
      const result = wizardReducer(
        { ...initialState, output: emptyImageModeState },
        changeIsoPayloadReference('registry.example.org/payload:latest'),
      );

      assert(result.output.mode === 'image');
      expect(result.output.isoPayloadReference).toBe(
        'registry.example.org/payload:latest',
      );
    });

    it('should clear iso payload reference with undefined', () => {
      const stateWithRef: WizardState = {
        ...initialState,
        output: {
          ...emptyImageModeState,
          isoPayloadReference: 'registry.example.org/payload:latest',
        },
      };

      const result = wizardReducer(
        stateWithRef,
        changeIsoPayloadReference(undefined),
      );

      assert(result.output.mode === 'image');
      expect(result.output.isoPayloadReference).toBeUndefined();
    });
  });

  describe('changeBootcDistributions', () => {
    it('should update bootc distributions', () => {
      const distributions = [
        {
          distro: 'rhel-10',
          name: 'distro-1',
          reference: 'ref-1',
          type: 'guest-image',
          arch: 'x86_64',
        },
      ] satisfies BootcDistributionItem[];

      const result = wizardReducer(
        { ...initialState, output: emptyImageModeState },
        changeBootcDistributions(distributions),
      );

      assert(result.output.mode === 'image');
      expect(result.output.bootcDistributions).toEqual(distributions);
    });
  });

  describe('changeArchitecture', () => {
    it('should update architecture under output', () => {
      const result = wizardReducer(initialState, changeArchitecture('aarch64'));

      expect(result.output.architecture).toBe('aarch64');
    });
  });

  describe('changeDistribution', () => {
    it('should update distribution under output', () => {
      const result = wizardReducer(initialState, changeDistribution('rhel-9'));

      expect(result.output.distribution).toBe('rhel-9');
    });
  });

  describe('changeImageTypes', () => {
    it('should replace all image types under output', () => {
      const stateWithTypes: WizardState = {
        ...initialState,
        output: {
          ...initialState.output,
          imageTypes: ['aws', 'gcp'],
        },
      };

      const result = wizardReducer(
        stateWithTypes,
        changeImageTypes(['azure', 'vsphere']),
      );

      expect(result.output.imageTypes).toEqual(['azure', 'vsphere']);
    });

    it('should clear isoPayloadReference when bootable-container-iso is not selected', () => {
      const stateWithIso: WizardState = {
        ...initialState,
        output: {
          ...emptyImageModeState,
          imageTypes: ['bootable-container-iso'],
          isoPayloadReference: 'registry.example.org/payload:latest',
        },
      };

      const result = wizardReducer(
        stateWithIso,
        changeImageTypes(['guest-image']),
      );

      assert(result.output.mode === 'image');
      expect(result.output.isoPayloadReference).toBeUndefined();
    });

    it('should preserve isoPayloadReference when bootable-container-iso is selected', () => {
      const stateWithIso: WizardState = {
        ...initialState,
        output: {
          ...emptyImageModeState,
          imageTypes: ['bootable-container-iso'],
          isoPayloadReference: 'registry.example.org/payload:latest',
        },
      };

      const result = wizardReducer(
        stateWithIso,
        changeImageTypes(['bootable-container-iso', 'guest-image']),
      );

      assert(result.output.mode === 'image');
      expect(result.output.isoPayloadReference).toBe(
        'registry.example.org/payload:latest',
      );
    });
  });
});

describe('output selectors', () => {
  describe('selectImageReference', () => {
    it('should return imageReference from output', () => {
      const state = createMockState({
        output: {
          ...emptyImageModeState,
          reference: 'quay.io/org/image:latest',
        },
      });

      expect(selectImageReference(state)).toBe('quay.io/org/image:latest');
    });

    it('should return undefined when not set', () => {
      const state = createMockState({});

      expect(selectImageReference(state)).toBeUndefined();
    });
  });

  describe('selectIsoPayloadReference', () => {
    it('should return isoPayloadReference from output', () => {
      const state = createMockState({
        output: {
          ...emptyImageModeState,
          isoPayloadReference: 'registry.example.org/payload:latest',
        },
      });

      expect(selectIsoPayloadReference(state)).toBe(
        'registry.example.org/payload:latest',
      );
    });
  });

  describe('selectBootcDistributions', () => {
    it('should return bootcDistributions from output', () => {
      const distributions = [
        {
          distro: 'rhel-10',
          name: 'distro-1',
          reference: 'ref-1',
          type: 'guest-image',
          arch: 'x86_64',
        },
      ] satisfies BootcDistributionItem[];
      const state = createMockState({
        output: {
          ...emptyImageModeState,
          bootcDistributions: distributions,
        },
      });

      expect(selectBootcDistributions(state)).toEqual(distributions);
    });
  });

  describe('selectArchitecture', () => {
    it('should return architecture from output', () => {
      const state = createMockState({
        output: {
          ...initialState.output,
          architecture: 'aarch64',
        },
      });

      expect(selectArchitecture(state)).toBe('aarch64');
    });
  });

  describe('selectDistribution', () => {
    it('should return distribution from output', () => {
      const state = createMockState({
        output: {
          ...initialState.output,
          distribution: 'rhel-9',
        },
      });

      expect(selectDistribution(state)).toBe('rhel-9');
    });
  });

  describe('selectImageTypes', () => {
    it('should return imageTypes from output', () => {
      const state = createMockState({
        output: {
          ...initialState.output,
          imageTypes: ['aws', 'gcp'],
        },
      });

      expect(selectImageTypes(state)).toEqual(['aws', 'gcp']);
    });
  });
});
