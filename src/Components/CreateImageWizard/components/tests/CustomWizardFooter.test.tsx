import React from 'react';

import { Wizard, WizardStep } from '@patternfly/react-core';
import { fireEvent, screen } from '@testing-library/react';

import { renderWithRedux } from '@/test/testUtils';

import CustomWizardFooter from '../CustomWizardFooter';

const renderFooter = (
  props: Partial<React.ComponentProps<typeof CustomWizardFooter>> = {},
) => {
  return renderWithRedux(
    <Wizard>
      <WizardStep
        name='Test step'
        id='test-step'
        footer={<CustomWizardFooter status='ready' {...props} />}
      >
        Step content
      </WizardStep>
    </Wizard>,
  );
};

describe('CustomWizardFooter', () => {
  test('Next and Review image are enabled by default', async () => {
    renderFooter();

    expect(await screen.findByRole('button', { name: 'Next' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Review image' })).toBeEnabled();
  });

  test('Next and Review image are disabled when status is disabled', async () => {
    renderFooter({ status: 'disabled' });

    expect(await screen.findByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Review image' })).toBeDisabled();
  });

  test.each(['Next', 'Review image'])(
    '%s reveals blocking issues when status is invalid',
    async (name) => {
      const { store } = renderFooter({ status: 'invalid' });

      const button = await screen.findByRole('button', { name });
      expect(button).toBeEnabled();
      fireEvent.click(button);

      expect(store.getState().wizard.validation.forceShowErrors).toBe(true);
    },
  );

  test('Back clears pending inputs', async () => {
    const { store } = renderWithRedux(
      <Wizard startIndex={2}>
        <WizardStep name='Previous step' id='previous-step'>
          Previous step
        </WizardStep>
        <WizardStep
          name='Current step'
          id='current-step'
          footer={<CustomWizardFooter status='ready' />}
        >
          Current step
        </WizardStep>
      </Wizard>,
      {
        validation: {
          forceShowErrors: false,
          pendingInputs: ['hostname'],
        },
      },
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Back' }));

    expect(store.getState().wizard.validation.pendingInputs).toEqual([]);
  });
});
