import { screen } from '@testing-library/react';

import { initialState } from '@/store/slices/wizard';
import { clickWithWait, createUser, typeWithWait } from '@/test/testUtils';

import {
  clickUnattendedSwitch,
  openSudoNopasswdSelect,
  renderInstallerStep,
} from './helpers';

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

describe('Sudo Nopasswd', () => {
  const withUsers = {
    users: {
      ...initialState.users,
      users: [
        {
          name: 'alice',
          password: '',
          ssh_key: '',
          groups: [],
          hasPassword: false,
        },
        {
          name: 'bob',
          password: '',
          ssh_key: '',
          groups: [],
          hasPassword: false,
        },
      ],
      groups: [{ name: 'wheel' }, { name: 'admin' }],
    },
  };

  test('renders form group with helper text', async () => {
    renderInstallerStep();

    expect(
      await screen.findByText(/Passwordless sudo access/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Allow selected users and groups/i),
    ).toBeInTheDocument();
  });

  test('shows users and %-prefixed groups as options', async () => {
    renderInstallerStep(withUsers);
    const user = createUser();

    await openSudoNopasswdSelect(user);

    expect(
      await screen.findByRole('option', { name: 'alice' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'bob' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '%wheel' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '%admin' })).toBeInTheDocument();
  });

  test('selecting an option adds it to the store and shows a chip', async () => {
    const { store } = renderInstallerStep(withUsers);
    const user = createUser();

    await openSudoNopasswdSelect(user);
    await clickWithWait(
      user,
      await screen.findByRole('option', { name: 'alice' }),
    );

    expect(store.getState().wizard.installer.sudoNopasswd).toEqual(['alice']);
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  test('removing a chip removes it from the store', async () => {
    const { store } = renderInstallerStep({
      ...withUsers,
      installer: { unattended: false, sudoNopasswd: ['alice', '%wheel'] },
    });
    const user = createUser();

    await clickWithWait(
      user,
      await screen.findByRole('button', { name: 'Remove alice' }),
    );

    expect(store.getState().wizard.installer.sudoNopasswd).toEqual(['%wheel']);
  });

  test('renders pre-populated entries as chips', async () => {
    renderInstallerStep({
      ...withUsers,
      installer: {
        unattended: false,
        sudoNopasswd: ['bob', '%admin'],
      },
    });

    expect(await screen.findByText('bob')).toBeInTheDocument();
    expect(screen.getByText('%admin')).toBeInTheDocument();
  });

  test('selected entries are excluded from the dropdown options', async () => {
    renderInstallerStep({
      ...withUsers,
      installer: { unattended: false, sudoNopasswd: ['alice'] },
    });
    const user = createUser();

    await openSudoNopasswdSelect(user);

    expect(
      screen.queryByRole('option', { name: 'alice' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'bob' })).toBeInTheDocument();
  });

  test('typing filters the available options', async () => {
    renderInstallerStep(withUsers);
    const user = createUser();

    const input = await openSudoNopasswdSelect(user);
    await typeWithWait(user, input, 'whe');

    expect(
      await screen.findByRole('option', { name: '%wheel' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'alice' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'bob' }),
    ).not.toBeInTheDocument();
  });

  test('shows empty state when no options are available', async () => {
    renderInstallerStep();
    const user = createUser();

    await openSudoNopasswdSelect(user);

    expect(
      await screen.findByText(/No available options/i),
    ).toBeInTheDocument();
  });

  test('shows error when selected entries no longer match a defined user or group', async () => {
    renderInstallerStep({
      ...withUsers,
      installer: {
        unattended: false,
        sudoNopasswd: ['alice', 'removed-user', '%removed-group'],
      },
    });

    expect(
      await screen.findByText(
        /removed-user, %removed-group are no longer defined in Users and groups/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Allow selected users and groups/i),
    ).not.toBeInTheDocument();
  });
});
