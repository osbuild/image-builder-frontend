import { screen } from '@testing-library/react';

import { createUser } from '@/test/testUtils';

import { clickUnattendedSwitch, renderInstallerStep } from './helpers';

describe('Installer Step', () => {
  test('displays step title and description', async () => {
    renderInstallerStep();

    expect(
      await screen.findByRole('heading', { name: /Installer/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Configure installer options for your image/i),
    ).toBeInTheDocument();
  });

  test('renders unattended switch unchecked by default', async () => {
    renderInstallerStep();

    const toggle = await screen.findByRole('switch', {
      name: /Enable unattended installation/i,
    });
    expect(toggle).not.toBeChecked();
  });

  test('renders unattended switch checked when state is true', async () => {
    renderInstallerStep({
      installer: { unattended: true, sudoNopasswd: [] },
    });

    const toggle = await screen.findByRole('switch', {
      name: /Enable unattended installation/i,
    });
    expect(toggle).toBeChecked();
  });

  test('toggles unattended state in store when clicked', async () => {
    const { store } = renderInstallerStep();
    const user = createUser();

    expect(store.getState().wizard.installer.unattended).toBe(false);

    await clickUnattendedSwitch(user);

    expect(store.getState().wizard.installer.unattended).toBe(true);

    await clickUnattendedSwitch(user);

    expect(store.getState().wizard.installer.unattended).toBe(false);
  });
});
