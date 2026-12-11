import * as fsPromises from 'fs/promises';
import * as path from 'path';

import { expect } from '@playwright/test';

import { test } from '../fixtures/customizations';
import { exportedInstallerBP } from '../fixtures/data/exportBlueprintContents';
import { isHosted } from '../helpers/helpers';
import { ensureAuthenticated } from '../helpers/login';
import {
  fillInImageOutput,
  ibFrame,
  navigateToLandingPage,
} from '../helpers/navHelpers';
import {
  createBlueprint,
  deleteBlueprint,
  exportBlueprint,
  fillInDetails,
  importBlueprint,
  openWizard,
  registerLater,
  verifyExportedBlueprint,
} from '../helpers/wizardHelpers';

test('Create a blueprint with Installer customization', async ({
  page,
  cleanup,
}) => {
  const blueprintName = 'test-' + crypto.randomUUID();

  cleanup.add(() => deleteBlueprint(page, blueprintName));

  await ensureAuthenticated(page);

  await test.step('Navigate to IB landing page', async () => {
    await navigateToLandingPage(page);
  });

  const frame = ibFrame(page);

  await test.step('Open Wizard', async () => {
    await openWizard(frame);
  });

  await test.step('Fill the BP details', async () => {
    await fillInDetails(frame, blueprintName);
  });

  await test.step('Fill Image Output and Registration', async () => {
    await fillInImageOutput(frame);
    await registerLater(frame);
  });

  await test.step('Verify Installer is hidden for non-installer targets', async () => {
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    await expect(
      frame.getByRole('heading', { name: 'Installer' }),
    ).toBeHidden();
  });

  await test.step('Switch to installer target and verify Installer appears', async () => {
    await frame.getByRole('button', { name: 'Base settings' }).click();
    await fillInImageOutput(frame, 'iso');
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    await expect(
      frame.getByRole('heading', { name: 'Installer' }),
    ).toBeVisible();
  });

  await test.step('Add a user for sudo-nopasswd', async () => {
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await frame
      .getByRole('textbox', { name: 'blueprint user name' })
      .fill('testuser');
    await frame
      .getByRole('textbox', { name: 'blueprint user name' })
      .press('Tab');
  });

  await test.step('Configure installer options', async () => {
    const unattendedSwitch = frame.getByText('Enable unattended installation');
    await expect(unattendedSwitch).not.toBeChecked();
    await unattendedSwitch.click();
    await expect(unattendedSwitch).toBeChecked();

    await frame
      .getByRole('textbox', { name: 'Filter users and groups' })
      .click();
    await frame.getByRole('option', { name: 'testuser', exact: true }).click();

    await expect(frame.getByText('testuser').last()).toBeVisible();
    await frame.getByRole('button', { name: 'Review image' }).click();
  });

  await test.step('Verify installer in Review', async () => {
    await expect(frame.getByText('Installer')).toBeVisible();
    await expect(frame.getByText('Enabled').first()).toBeVisible();
    const sudoNopasswdList = frame.getByLabel('Sudo nopasswd entries');
    await expect(sudoNopasswdList.getByText('testuser')).toBeVisible();
  });

  await test.step('Create BP', async () => {
    await createBlueprint(frame, blueprintName);
  });

  await test.step('Edit BP', async () => {
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    const unattendedSwitch = frame.getByRole('switch', {
      name: 'Enable unattended installation',
    });
    await expect(unattendedSwitch).toBeChecked();
    await expect(frame.getByText('testuser').last()).toBeVisible();

    await frame.getByRole('button', { name: 'Review image' }).click();
    await frame
      .getByRole('button', { name: 'Save changes to blueprint' })
      .click();
  });

  let exportedBP = '';

  await test.step('Export BP', async () => {
    exportedBP = await exportBlueprint(page);
    cleanup.add(async () => {
      await fsPromises.rm(path.dirname(exportedBP), { recursive: true });
    });
  });

  await test.step('Review exported BP', async (step) => {
    step.skip(
      isHosted(),
      'Only verify the contents of the exported blueprint in cockpit',
    );
    verifyExportedBlueprint(exportedBP, exportedInstallerBP(blueprintName));
  });

  await test.step('Import BP', async () => {
    await importBlueprint(frame, exportedBP);
  });

  await test.step('Review imported BP', async () => {
    await fillInImageOutput(frame, 'iso');
    if (!isHosted()) {
      await registerLater(frame);
    }
    const blueprintNameInput = frame.getByRole('textbox', {
      name: 'Blueprint name',
    });
    await blueprintNameInput.fill('tmp');
    await blueprintNameInput.press('Tab');
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    const unattendedSwitch = frame.getByRole('switch', {
      name: 'Enable unattended installation',
    });
    await expect(unattendedSwitch).toBeChecked();
    await expect(frame.getByText('testuser').last()).toBeVisible();

    await frame.getByRole('button', { name: 'Cancel' }).click();
  });
});
