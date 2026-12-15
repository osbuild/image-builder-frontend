import { describe, expect, it } from 'vitest';

import {
  initialState,
  selectImageOutputMode,
  selectIsImageMode,
} from '@/store/slices/wizard';

import { createMockState } from './mockWizardState';

import { emptyImageModeState } from '../output/state';

describe('wizard selectors', () => {
  describe('selectIsImageMode (computed selector)', () => {
    it('should return true when image output mode is "image"', () => {
      const state = createMockState({
        output: emptyImageModeState,
      });

      expect(selectIsImageMode(state)).toBe(true);
    });

    it('should return false when image output mode is "package"', () => {
      const state = createMockState({
        output: { ...initialState.output, mode: 'package' },
      });

      expect(selectIsImageMode(state)).toBe(false);
    });

    it('should be derived from selectImageOutputMode', () => {
      const imageState = createMockState({
        output: emptyImageModeState,
      });
      const packageState = createMockState({
        output: { ...initialState.output, mode: 'package' },
      });

      // Verify the relationship between the base selector and derived selector
      expect(selectImageOutputMode(imageState)).toBe('image');
      expect(selectIsImageMode(imageState)).toBe(true);

      expect(selectImageOutputMode(packageState)).toBe('package');
      expect(selectIsImageMode(packageState)).toBe(false);
    });
  });
});
