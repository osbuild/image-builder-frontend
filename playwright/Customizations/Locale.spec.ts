import * as fsPromises from 'fs/promises';
import * as path from 'path';

import { expect } from '@playwright/test';

import { test } from '../fixtures/customizations';
import { exportedLocaleBP } from '../fixtures/data/exportBlueprintContents';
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

test('Create a blueprint with Locale customization', async ({
  page,
  cleanup,
}) => {
  const blueprintName = 'test-' + crypto.randomUUID();

  // Delete the blueprint after the run fixture
  cleanup.add(() => deleteBlueprint(page, blueprintName));

  await ensureAuthenticated(page);

  // Navigate to IB landing page and get the frame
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

  await test.step('Check that the Locale step shows langpacks, but not the Repositories and packages', async () => {
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    await frame.getByRole('button', { name: 'Add language' }).click();
    await frame.getByRole('button', { name: 'Select a language' }).click();
    const searchInput = frame.getByPlaceholder('Search by name').last();
    await searchInput.click();
    await searchInput.fill('ru_RU');
    await frame
      .getByRole('menuitem', { name: 'Russian - Russia (ru_RU.UTF-8)' })
      .click();

    // Wait for the loading spinner to disappear (langpack resolution can take a while)
    await frame
      .getByText('Resolving packages for your preferred locale…')
      .waitFor({ state: 'hidden', timeout: 60_000 });

    await expect(
      frame.getByText(
        'The following packages will be added based on your preferred locale:',
      ),
    ).toBeVisible();
    await expect(frame.getByText('langpacks-ru')).toBeVisible();

    await frame
      .getByRole('button', { name: 'Repositories and packages' })
      .click();
    await frame
      .getByRole('textbox', { name: 'Search packages' })
      .fill('langpacks-ru');
    await expect(frame.getByText('langpacks-ru')).toHaveCount(0);
  });

  await test.step('Select and fill the Locale step', async () => {
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    const keyboardGroup = frame.getByRole('group', { name: 'Keyboard' });
    // Add en_US language
    await frame.getByRole('button', { name: 'Add language' }).click();
    await frame.getByRole('button', { name: 'Select a language' }).click();
    let langSearch = frame.getByPlaceholder('Search by name').last();
    await langSearch.click();
    await langSearch.fill('en_US');
    await frame
      .getByRole('menuitem', {
        name: 'English - United States (en_US.UTF-8)',
      })
      .click();
    await expect(
      frame.getByRole('button', {
        name: 'English - United States (en_US.UTF-8)',
      }),
    ).toBeVisible();
    // Add fy_DE language
    await frame.getByRole('button', { name: 'Add language' }).click();
    await frame.getByRole('button', { name: 'Select a language' }).click();
    langSearch = frame.getByPlaceholder('Search by name').last();
    await langSearch.click();
    await langSearch.fill('fy');
    await frame
      .getByRole('menuitem', {
        name: 'Western Frisian - Germany (fy_DE.UTF-8)',
      })
      .click();
    await expect(
      frame.getByRole('button', {
        name: 'Western Frisian - Germany (fy_DE.UTF-8)',
      }),
    ).toBeVisible();
    // Test filtering by adding a temporary row
    await frame.getByRole('button', { name: 'Add language' }).click();
    await frame.getByRole('button', { name: 'Select a language' }).click();
    langSearch = frame.getByPlaceholder('Search by name').last();
    await langSearch.click();
    await langSearch.fill('aa');
    // Verify that the dropdown shows filtered options starting with 'aa'
    await expect(
      frame.getByRole('menuitem', { name: 'aa - Eritrea (aa_ER.UTF-8)' }),
    ).toBeAttached();
    await expect(
      frame.getByRole('menuitem', { name: 'aa - Ethiopia (aa_ET.UTF-8)' }),
    ).toBeAttached();
    await langSearch.fill('xxx');
    await expect(frame.getByText('No results found for')).toBeAttached();
    // Remove the temporary row
    await frame.getByRole('button', { name: 'Remove language' }).last().click();
    // Select keyboard
    await keyboardGroup
      .getByRole('button', { name: 'Select a keyboard' })
      .click();
    const kbSearch = frame.getByPlaceholder('Search by name').last();
    await kbSearch.click();
    await kbSearch.fill('ami');
    await frame.getByRole('menuitem', { name: 'amiga-de' }).click();
    // Wait for the loading spinner to disappear after language/keyboard changes
    await frame
      .getByText('Resolving packages for your preferred locale…')
      .waitFor({ state: 'hidden', timeout: 60_000 });
    await expect(frame.getByText('langpacks-en')).toBeVisible();
    await frame.getByRole('button', { name: 'Review image' }).click();
  });

  await test.step('Create BP and verify locale langpacks in request', async () => {
    if (!isHosted()) {
      await createBlueprint(frame, blueprintName);
      return;
    }
    const [request] = await Promise.all([
      page.waitForRequest(
        (req) =>
          req.url().includes('/api/image-builder/v1/blueprints') &&
          req.method() === 'POST',
      ),
      createBlueprint(frame, blueprintName),
    ]);

    const body = request.postDataJSON();
    const packages: string[] = body?.customizations?.packages ?? [];
    const localeLangpacks = packages.filter((p) =>
      /^langpacks-[a-z]+$/.test(p),
    );
    expect(localeLangpacks.length).toBeGreaterThan(0);
    expect(packages).toEqual(
      expect.arrayContaining(['langpacks-ru', 'langpacks-en']),
    );
    // Locale customization must match selected languages (fy has no langpack, so not in packages)
    expect(body?.customizations?.locale?.languages).toEqual(
      expect.arrayContaining([
        'C.UTF-8',
        'ru_RU.UTF-8',
        'en_US.UTF-8',
        'fy_DE.UTF-8',
      ]),
    );
  });

  await test.step('Edit BP', async () => {
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    const languagesGroup = frame.getByRole('group', { name: 'Languages' });
    const keyboardGroup = frame.getByRole('group', { name: 'Keyboard' });
    await expect(
      frame.getByRole('button', {
        name: 'English - United States (en_US.UTF-8)',
      }),
    ).toBeVisible();
    await expect(
      frame.getByRole('button', {
        name: 'Western Frisian - Germany (fy_DE.UTF-8)',
      }),
    ).toBeVisible();
    await expect(
      frame.getByRole('button', {
        name: 'Russian - Russia (ru_RU.UTF-8)',
      }),
    ).toBeVisible();
    // Change the first language to en_GB
    await languagesGroup
      .getByRole('button', {
        name: 'English - United States (en_US.UTF-8)',
      })
      .click();
    const editSearch = frame.getByPlaceholder('Search by name').last();
    await editSearch.click();
    await editSearch.fill('en_GB');
    await frame
      .getByRole('menuitem', {
        name: 'English - United Kingdom (en_GB.UTF-8)',
      })
      .click();
    await expect(
      frame.getByRole('button', {
        name: 'English - United Kingdom (en_GB.UTF-8)',
      }),
    ).toBeVisible();
    // Change keyboard
    await keyboardGroup.getByRole('button', { name: 'amiga-de' }).click();
    await frame.getByRole('menuitem', { name: 'ANSI-dvorak' }).click();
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
    verifyExportedBlueprint(exportedBP, exportedLocaleBP(blueprintName));
  });

  await test.step('Import BP', async () => {
    await importBlueprint(frame, exportedBP);
  });

  await test.step('Review imported BP', async () => {
    await fillInImageOutput(frame);
    if (!isHosted()) {
      await registerLater(frame);
    }
    const blueprintNameInput = frame.getByRole('textbox', {
      name: 'Blueprint name',
    });
    await blueprintNameInput.fill('tmp');
    await blueprintNameInput.press('Tab');
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    const keyboardGroup = frame.getByRole('group', { name: 'Keyboard' });
    await expect(
      frame.getByRole('button', {
        name: 'English - United Kingdom (en_GB.UTF-8)',
      }),
    ).toBeVisible();
    await expect(
      frame.getByRole('button', {
        name: 'Western Frisian - Germany (fy_DE.UTF-8)',
      }),
    ).toBeVisible();
    await expect(
      frame.getByRole('button', {
        name: 'Russian - Russia (ru_RU.UTF-8)',
      }),
    ).toBeVisible();
    await expect(
      keyboardGroup.getByRole('button', { name: 'ANSI-dvorak' }),
    ).toBeVisible();
    await frame.getByRole('button', { name: 'Cancel' }).click();
  });
});
