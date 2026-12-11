import React from 'react';

import { screen } from '@testing-library/react';

import {
  clickWithWait,
  renderWithRedux,
  type UserEventInstance,
  type WizardStateOverrides,
} from '@/test/testUtils';

import InstallerStep from '../index';

export const renderInstallerStep = (
  wizardStateOverrides: WizardStateOverrides = {},
) => {
  return renderWithRedux(<InstallerStep />, wizardStateOverrides);
};

export const clickUnattendedSwitch = async (user: UserEventInstance) => {
  const toggle = await screen.findByRole('switch', {
    name: /Enable unattended installation/i,
  });
  await clickWithWait(user, toggle);
};

export const openSudoNopasswdSelect = async (user: UserEventInstance) => {
  const input = await screen.findByRole('textbox', {
    name: /Filter users and groups/i,
  });
  await clickWithWait(user, input);
  return input;
};
