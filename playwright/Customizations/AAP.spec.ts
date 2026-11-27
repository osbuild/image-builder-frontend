import * as fsPromises from 'fs/promises';
import * as path from 'path';

import { expect } from '@playwright/test';
import { validCertificate } from '@pw/fixtures/aapFixtures';

import { test } from '../fixtures/customizations';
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
} from '../helpers/wizardHelpers';

const validCallbackUrl =
  'https://controller.url/api/controller/v2/job_templates/9/callback/';
const validHttpCallbackUrl =
  'http://controller.url/api/controller/v2/job_templates/9/callback/';
const validHostConfigKey = 'hostconfigkey';
const invalidCertificate = `-----BEGIN CERTIFICATE-----
ThisIs*Not+Valid/Base64==
-----END CERTIFICATE-----`;

test('Create a blueprint with AAP registration customization', async ({
  page,
  cleanup,
}) => {
  const blueprintName = 'test-' + crypto.randomUUID();

  // Skip entirely in Cockpit/on-premise where AAP customization is unavailable
  test.skip(!isHosted(), 'AAP customization is not available in the plugin');

  // Delete the blueprint after the run fixture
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

  await test.step('Fill the AAP step with valid configuration', async () => {
    await frame.getByRole('checkbox', { name: 'Register to Ansible' }).click();
    await frame
      .getByRole('textbox', { name: 'ansible callback url' })
      .fill(validCallbackUrl);
    await frame
      .getByRole('textbox', { name: 'host config key' })
      .fill(validHostConfigKey);
    await frame
      .getByRole('textbox', { name: 'File upload' })
      .fill(validCertificate);
    await expect(frame.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  await test.step('Test TLS confirmation checkbox for HTTPS URLs', async () => {
    // TLS confirmation checkbox should appear for HTTPS URLs
    await expect(
      frame.getByRole('checkbox', {
        name: 'Insecure',
      }),
    ).toBeVisible();

    // Check TLS confirmation and verify CA input is hidden
    await frame
      .getByRole('checkbox', {
        name: 'Insecure',
      })
      .check();
    await expect(
      frame.getByRole('textbox', { name: 'File upload' }),
    ).toBeHidden();

    await frame
      .getByRole('checkbox', {
        name: 'Insecure',
      })
      .uncheck();

    await expect(
      frame.getByRole('textbox', { name: 'File upload' }),
    ).toBeVisible();
  });

  await test.step('Test certificate validation', async () => {
    await frame.getByRole('textbox', { name: 'File upload' }).clear();
    await frame
      .getByRole('textbox', { name: 'File upload' })
      .fill(invalidCertificate);
    await frame.getByRole('textbox', { name: 'File upload' }).press('Tab');
    await expect(
      frame.getByText(
        'No valid certificate format found. Certificates must be PEM-encoded.',
      ),
    ).toBeVisible();

    await frame.getByRole('textbox', { name: 'File upload' }).clear();
    await frame
      .getByRole('textbox', { name: 'File upload' })
      .fill(validCertificate);
    await frame.getByRole('textbox', { name: 'File upload' }).press('Tab');

    await expect(frame.getByText('Certificate was uploaded')).toBeVisible();
  });

  await test.step('Test HTTP URL behavior', async () => {
    await frame.getByRole('textbox', { name: 'ansible callback url' }).clear();
    await frame
      .getByRole('textbox', { name: 'ansible callback url' })
      .fill(validHttpCallbackUrl);
    await frame
      .getByRole('textbox', { name: 'ansible callback url' })
      .press('Tab');

    // TLS confirmation checkbox should NOT appear for HTTP URLs
    await expect(
      frame.getByRole('checkbox', {
        name: 'Insecure',
      }),
    ).toBeHidden();
    await expect(
      frame.getByRole('textbox', { name: 'File upload' }),
    ).toBeVisible();

    await frame.getByRole('textbox', { name: 'ansible callback url' }).clear();
    await frame
      .getByRole('textbox', { name: 'ansible callback url' })
      .fill(validCallbackUrl);
  });

  await test.step('Complete AAP configuration and proceed to review', async () => {
    await frame.getByRole('button', { name: 'Review image' }).click();
  });

  await test.step('Create BP', async () => {
    await createBlueprint(frame, blueprintName);
  });

  await test.step('Edit BP and verify AAP configuration persists', async () => {
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Base settings' }).click();

    await expect(
      frame.getByRole('textbox', { name: 'ansible callback url' }),
    ).toHaveValue(validCallbackUrl);
    await expect(
      frame.getByRole('textbox', { name: 'host config key' }),
    ).toHaveValue(validHostConfigKey);
    await expect(
      frame.getByRole('textbox', { name: 'File upload' }),
    ).toHaveValue(validCertificate);

    await frame.getByRole('button', { name: 'Review image' }).click();
    await frame
      .getByRole('button', { name: 'Save changes to blueprint' })
      .click();
  });

  let exportedBP = '';

  // This is for hosted service only as these features are not available in cockpit plugin
  await test.step('Export BP', async (step) => {
    step.skip(!isHosted(), 'Exporting is not available in the plugin');
    exportedBP = await exportBlueprint(page);
    cleanup.add(async () => {
      await fsPromises.rm(path.dirname(exportedBP), { recursive: true });
    });
  });

  await test.step('Import BP', async (step) => {
    step.skip(!isHosted(), 'Importing is not available in the plugin');
    await importBlueprint(page, exportedBP);
  });

  await test.step('Review imported BP', async (step) => {
    step.skip(!isHosted(), 'Importing is not available in the plugin');
    await fillInImageOutput(page);
    await page.getByRole('textbox', { name: 'Blueprint name' }).fill('tmp');
    await page.getByRole('button', { name: 'Base settings' }).click();
    await expect(
      page.getByRole('textbox', { name: 'ansible callback url' }),
    ).toHaveValue(validCallbackUrl);
    await expect(
      page.getByRole('textbox', { name: 'host config key' }),
    ).toBeEmpty();
    await expect(
      page.getByRole('textbox', { name: 'File upload' }),
    ).toHaveValue(validCertificate);
    await page.getByRole('button', { name: 'Cancel' }).click();
  });
});
