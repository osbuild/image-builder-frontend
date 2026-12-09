import * as fsPromises from 'fs/promises';
import * as path from 'path';

import { expect } from '@playwright/test';

import { test } from '../fixtures/customizations';
import {
  exportedGroupsBP,
  exportedUsersBP,
} from '../fixtures/data/exportBlueprintContents';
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

const validRSAKey =
  'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQCduw9WD1Tw1pat5x+FzMoZGd3QYDcxAPEvgy5shnSzCYsUsO/OTnG2OrN5UXlQ/6fM1Ass5b54ttbsjORxz90ckaKf7W1qufyiuRbDreEYRVabzFDZKeAI5C0pMPya7Fui4vlChsXAH3XuuiJqwtXFjVQbkyI/F9jkVEJZfqo9AAFWF8L33xLXEq/7WfgB9n8NBEL8QX7R8m/ATpKWyOXkWM/welXgGSeRN+dMllwHcX1VnRim0MMXo9JIp39Nl/x9+2fYO8agYyE73zoJj2oueEhBpO9Vam1EziNuEKseIbVzz0VrfZyMeSN5o1+LWYPbCVETE3jUAbioUDxA/faB test@example.com';
const validECDSAKey =
  'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICKKKnEKnBMp5OGSW8R/zJJGNUcBV8LJ+VqnHB8uK9qx test@example.com';

test('Create a blueprint with Users customization', async ({
  page,
  cleanup,
}) => {
  const blueprintName = 'test-' + crypto.randomUUID();

  // Delete the blueprint after the run fixture
  cleanup.add(() => deleteBlueprint(page, blueprintName));

  await ensureAuthenticated(page);

  await test.step('Navigate to IB landing page', async () => {
    await navigateToLandingPage(page);
  });

  const frame = ibFrame(page);
  const removeButtons = frame.getByRole('button', {
    name: 'Remove user',
    exact: true,
  });
  const confirmRemoval = frame
    .getByRole('dialog')
    .filter({ hasText: /Remove user .*\?/ })
    .getByRole('button', { name: 'Remove user', exact: true });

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

  await test.step('Test editable Group ID', async () => {
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    const gidInput = frame.getByRole('textbox', { name: 'Group ID' });
    await expect(gidInput).toBeVisible();

    const groupNameInput = frame.getByRole('textbox', { name: 'Group name' });
    await groupNameInput.fill('testgroup');
    await groupNameInput.press('Tab');
    await expect(gidInput).toHaveValue('');
    await gidInput.fill('2000');
    await expect(gidInput).toHaveValue('2000');

    await gidInput.fill('500');
    await gidInput.press('Tab');
    await expect(frame.getByText('Duplicate group ids: 500')).toHaveCount(0);

    await gidInput.fill('abc');
    await gidInput.press('Tab');
    await expect(
      frame.getByText('Group ID must contain only digits'),
    ).toBeVisible();

    await gidInput.fill('12!@');
    await gidInput.press('Tab');
    await expect(
      frame.getByText('Group ID must contain only digits'),
    ).toBeVisible();

    await gidInput.fill('500');
    await gidInput.press('Tab');
    await expect(
      frame.getByText('Group ID must contain only digits'),
    ).toBeHidden();

    await expect(
      frame.getByText('Standard GID should be above 1000'),
    ).toBeVisible();

    await gidInput.fill('1500');
    await gidInput.press('Tab');
    await expect(
      frame.getByText('Standard GID should be above 1000'),
    ).toBeHidden();

    // GID above the standard range should show the warning
    await gidInput.fill('70000');
    await gidInput.press('Tab');
    await expect(
      frame.getByText('Standard GID should be below 60000'),
    ).toBeVisible();

    // Reset to a valid in-range GID
    await gidInput.fill('1500');
    await gidInput.press('Tab');

    await frame.getByRole('button', { name: 'Add group' }).click();
    const gidInputs = frame.getByRole('textbox', { name: 'Group ID' });
    const groupNameInputs = frame.getByRole('textbox', {
      name: 'Group name',
    });
    await groupNameInputs.nth(1).fill('testgroup2');
    await groupNameInputs.nth(1).press('Tab');
    await gidInputs.nth(1).fill('1500');
    await gidInputs.nth(1).press('Tab');
    await expect(
      frame.getByText('Duplicate group ids: 1500').first(),
    ).toBeVisible();

    await frame.getByRole('button', { name: 'Remove group' }).nth(1).click();
  });

  await test.step('Create initial valid users', async () => {
    // Create admin user with correct password and wheel group
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await frame
      .getByRole('textbox', { name: 'blueprint user name' })
      .fill('admin1');
    await frame.getByLabel('blueprint user password').fill('AdminPass123');
    await frame.getByPlaceholder('Add user group').fill('wheel');
    await frame.getByPlaceholder('Add user group').press('Enter');

    // Adding wheel turns on the administrator switch
    await expect(
      frame.getByRole('switch', { name: 'Administrator' }),
    ).toBeChecked();

    // Add second user with SSH key and custom group
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();

    const usernameInputs = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });
    await usernameInputs.nth(1).fill('sshuser');

    const sshInputs = frame.getByPlaceholder('Paste SSH key here');
    await sshInputs.nth(1).fill(validRSAKey);

    const groupInputs = frame.getByPlaceholder('Add user group');
    await groupInputs.nth(1).fill('developers');
    await groupInputs.nth(1).press('Enter');

    const adminSwitches = frame.getByRole('switch', { name: 'Administrator' });
    await expect(adminSwitches.nth(1)).not.toBeChecked();

    // The 'developers' group is not defined in the Groups section and is not
    // a system group, so a warning should appear
    await expect(
      frame.getByText(/User assigned to undefined group\(s\): developers/),
    ).toBeVisible();

    await expect(frame.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  await test.step('Test error scenarios', async () => {
    // These tests do the following:
    // 1. We test there are no error of specific type
    // 2. We add a value that is invalid
    // 3. We test that the error is visible
    const usernameInputs = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });

    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await usernameInputs.nth(2).fill('testuser1');
    await usernameInputs.nth(2).press('Tab');
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await usernameInputs.nth(3).fill('testuser2');
    await usernameInputs.nth(3).press('Tab');
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await usernameInputs.nth(4).fill('testuser3');
    await usernameInputs.nth(4).press('Tab');

    const passwordInputs = frame.getByLabel('blueprint user password');
    const sshInputs = frame.getByPlaceholder('Paste SSH key here');
    const groupInputs = frame.getByPlaceholder('Add user group');

    // Test 1: Short password error
    await usernameInputs.nth(2).fill('testuser1');
    const shortPasswordInput = passwordInputs.nth(2);
    await shortPasswordInput.fill('short');
    await shortPasswordInput.press('Tab');
    await expect(shortPasswordInput).toHaveAttribute('aria-invalid', 'true');
    await expect(
      frame.getByText('Password must contain at least 6 characters'),
    ).toBeVisible();

    // Test 2: Invalid SSH key error
    await expect(frame.getByText('Unsupported SSH key type')).toBeHidden();
    await sshInputs.nth(2).fill('invalid-ssh-key');
    await sshInputs.nth(2).press('Tab');
    await expect(frame.getByText('Unsupported SSH key type')).toBeVisible();

    // Test 3: Duplicate username error
    await expect(
      frame.getByText('Duplicate user names: admin1').first(),
    ).toBeHidden();
    await usernameInputs.nth(3).fill('admin1');
    await usernameInputs.nth(3).press('Tab');
    await expect(
      frame.getByText('Duplicate user names: admin1').first(),
    ).toBeVisible();

    // Test 4: Empty username with password filled
    await usernameInputs.nth(4).fill('');
    await passwordInputs.nth(4).fill('password123');
    await passwordInputs.nth(4).press('Tab');
    await expect(frame.getByText('User name is required')).toBeVisible();
    // Next and Review image buttons should be enabled (validation happens on click)
    await expect(frame.getByRole('button', { name: 'Next' })).toBeEnabled();
    await expect(
      frame.getByRole('button', { name: 'Review image' }),
    ).toBeEnabled();

    // Test 5: Invalid group name with spaces
    await expect(
      frame.getByText('Group name contains invalid characters'),
    ).toBeHidden();
    await groupInputs.nth(4).fill('invalid group name with spaces');
    await groupInputs.nth(4).press('Enter');
    await expect(
      frame.getByText('Group name contains invalid characters'),
    ).toBeVisible();

    // Test 6: Duplicate group within same user
    await groupInputs.nth(4).fill('testgroup');
    await groupInputs.nth(4).press('Enter');
    await expect(
      frame.getByText('Duplicate user groups: testgroup'),
    ).toBeHidden();
    await groupInputs.nth(4).fill('testgroup');
    await groupInputs.nth(4).press('Enter');
    await expect(
      frame.getByText('Duplicate user groups: testgroup'),
    ).toBeVisible();

    // Test 7: Various invalid SSH key formats
    await expect(frame.getByText('Unsupported SSH key type')).toHaveCount(1);
    await sshInputs.nth(4).fill('not-an-ssh-key');
    await sshInputs.nth(4).press('Tab');
    await expect(
      frame.getByText('Unsupported SSH key type').nth(1),
    ).toBeVisible();
    await expect(frame.getByText('Unsupported SSH key type')).toHaveCount(2);
    await sshInputs
      .nth(4)
      .fill('invalid-type AAAAB3NzaC1yc2EAAAADAQABAAABAQCtest');
    const invalidSshKey2 = frame.getByText('Unsupported SSH key type');
    await expect(invalidSshKey2).toHaveCount(2);
  });

  await test.step('Test keyboard navigation and accessibility', async () => {
    // Use the third user (index 2) because users 0 and 1 already have group chips
    // from previous test steps, which would interfere with Tab navigation testing
    const usernameInput = frame
      .getByRole('textbox', {
        name: 'blueprint user name',
      })
      .nth(2);
    const uidInput = frame
      .getByRole('textbox', {
        name: 'blueprint user ID',
      })
      .nth(2);
    const passwordInput = frame.getByLabel('blueprint user password').nth(2);
    const sshInput = frame.getByPlaceholder('Paste SSH key here').nth(2);
    const groupInput = frame.getByPlaceholder('Add user group').nth(2);

    // Tab through fields to test keyboard navigation
    await usernameInput.press('Tab');
    await expect(uidInput).toBeFocused();

    await uidInput.press('Tab');
    await expect(passwordInput).toBeFocused();

    await passwordInput.press('Tab');
    await expect(sshInput).toBeFocused();

    await sshInput.press('Tab');
    await expect(groupInput).toBeFocused();
  });

  await test.step('Clean up erroneous users', async () => {
    // Remove the three erroneous users in reverse order to preserve indices.
    for (let i = 4; i >= 2; i--) {
      await removeButtons.nth(i).click();
      await confirmRemoval.click();
    }

    const remainingUsers = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });
    await expect(remainingUsers).toHaveCount(2);
    await expect(remainingUsers.nth(0)).toHaveValue('admin1');
    await expect(remainingUsers.nth(1)).toHaveValue('sshuser');
  });

  await test.step('Add final valid user and test wheel group behavior', async () => {
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();

    const usernameInputs = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });
    const passwordInputs = frame.getByLabel('blueprint user password');
    const sshInputs = frame.getByPlaceholder('Paste SSH key here');
    const groupInputs = frame.getByPlaceholder('Add user group');
    const adminSwitch = frame
      .getByRole('switch', { name: 'Administrator' })
      .nth(2);
    const wheelChips = frame.getByRole('button', {
      name: 'Remove wheel',
      exact: true,
    });

    // Add user with both password and SSH key
    await usernameInputs.nth(2).fill('poweruser');
    await passwordInputs.nth(2).fill('PowerUser123');
    await sshInputs.nth(2).fill(validECDSAKey);

    // Test wheel group auto-admin behavior
    await groupInputs.nth(2).fill('wheel');
    await groupInputs.nth(2).press('Enter');

    await expect(adminSwitch).toBeChecked();
    await expect(wheelChips).toHaveCount(2);

    // Turning off administrator access removes the wheel group.
    await adminSwitch.press('Space');
    await expect(wheelChips).toHaveCount(1);

    // Re-add wheel and verify the switch turns back on.
    await groupInputs.nth(2).fill('wheel');
    await groupInputs.nth(2).press('Enter');
    await expect(adminSwitch).toBeChecked();
  });

  await test.step('Confirm removal of both populated and empty users', async () => {
    await removeButtons.last().click();
    await expect(frame.getByText('Remove user poweruser?')).toBeVisible();
    await confirmRemoval.click();
    await expect(frame.getByText('poweruser', { exact: true })).toBeHidden();

    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await removeButtons.last().click();
    await confirmRemoval.click();
    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }),
    ).toHaveCount(2);
  });

  await test.step('Verify users in Review step', async () => {
    // Add user that has admin added the other way
    // We want to confirm, that the Review step shows the admin
    // correctly even after this workflow.
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await frame
      .getByRole('textbox', { name: 'blueprint user name' })
      .nth(2)
      .fill('admin2');
    await frame
      .getByLabel('blueprint user password')
      .nth(2)
      .fill('AdminPass123');
    await frame
      .getByRole('switch', { name: 'Administrator' })
      .nth(2)
      .press('Space');
    await expect(
      frame.getByRole('button', { name: 'Remove wheel', exact: true }),
    ).toHaveCount(2);
    await frame.getByRole('button', { name: 'Review image' }).click();

    const advancedSettingsCard = frame
      .locator('.pf-v6-c-card')
      .filter({ hasText: 'Advanced settings' });

    // Verify admin user details
    await expect(
      advancedSettingsCard.getByText('admin1', { exact: true }),
    ).toBeVisible();
    await expect(advancedSettingsCard.getByText('*****').first()).toBeVisible(); // Masked password
    await expect(
      advancedSettingsCard.getByText('Enabled').first(),
    ).toBeVisible(); // Admin status

    // Verify SSH user details
    await expect(advancedSettingsCard.getByText('sshuser')).toBeVisible();
    await expect(
      advancedSettingsCard.getByText('Disabled').first(),
    ).toBeVisible(); // Not admin

    // Verify admin user details
    await expect(
      advancedSettingsCard.getByText('admin2', { exact: true }),
    ).toBeVisible();
    await expect(advancedSettingsCard.getByText('*****').first()).toBeVisible(); // Masked password
    await expect(
      advancedSettingsCard.getByText('Enabled').first(),
    ).toBeVisible(); // Admin status
  });

  await test.step('Create and save blueprint', async () => {
    await createBlueprint(frame, blueprintName);
  });

  await test.step('Edit blueprint and modify users', async () => {
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    // Modify existing user
    const passwordInputs = frame.getByLabel('blueprint user password');
    await passwordInputs.first().fill('NewAdminPass123');

    // Add new user
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    const usernameInputs = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });
    await usernameInputs.last().fill('newuser');

    await passwordInputs.last().fill('NewUserPass123');

    await frame.getByRole('button', { name: 'Review image' }).click();
    await frame
      .getByRole('button', { name: 'Save changes to blueprint' })
      .click();
  });

  await test.step('Verify blueprint was saved correctly', async () => {
    // Navigate back to the blueprint to verify it was saved
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    // Verify all users are present and correct
    const usernameInputs = frame.getByRole('textbox', {
      name: 'blueprint user name',
    });

    await expect(usernameInputs.nth(0)).toHaveValue('admin1');
    await expect(usernameInputs.nth(1)).toHaveValue('sshuser');
    await expect(usernameInputs.nth(2)).toHaveValue('admin2');
    await expect(usernameInputs.nth(3)).toHaveValue('newuser');

    // Verify password was is not returned
    const passwordInputs = frame.getByLabel('blueprint user password');
    await expect(passwordInputs.nth(0)).toHaveValue('');
    await expect(passwordInputs.nth(2)).toHaveValue('');
    await expect(passwordInputs.nth(3)).toHaveValue('');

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
    verifyExportedBlueprint(exportedBP, exportedUsersBP(blueprintName));
  });

  await test.step('Import blueprint', async () => {
    await importBlueprint(frame, exportedBP);
  });

  await test.step('Verify imported users', async () => {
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

    // Verify users are preserved
    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }).nth(0),
    ).toHaveValue('admin1');
    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }).nth(1),
    ).toHaveValue('sshuser');
    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }).nth(2),
    ).toHaveValue('admin2');
    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }).nth(3),
    ).toHaveValue('newuser');

    await frame.getByRole('button', { name: 'Cancel' }).click();
  });
});

test('Create a blueprint with Groups customization', async ({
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

  await test.step('Add groups', async () => {
    await frame.getByRole('button', { name: 'Advanced settings' }).click();
    await frame.getByPlaceholder('Set group name').fill('developers');
    await frame.getByPlaceholder('Set group name').press('Tab');
    await expect(frame.getByPlaceholder('Set group ID')).toBeVisible();

    await frame.getByRole('button', { name: 'Add group' }).click();
    await frame.getByPlaceholder('Set group name').last().fill('qa-team');
    await frame.getByPlaceholder('Set group name').last().press('Tab');

    await frame.getByRole('button', { name: 'Add group' }).click();
    await frame.getByPlaceholder('Set group name').last().fill('ops');
    await frame.getByPlaceholder('Set group name').last().press('Tab');
  });

  await test.step('Test group validation errors', async () => {
    await frame.getByRole('button', { name: 'Add group' }).click();
    const lastGroupInput = frame.getByPlaceholder('Set group name').last();
    await lastGroupInput.fill('invalid group');
    await lastGroupInput.press('Tab');
    await expect(
      frame.getByText('Group name contains invalid characters'),
    ).toBeVisible();

    await lastGroupInput.fill('developers');
    await lastGroupInput.press('Tab');
    await expect(
      frame.getByText('Duplicate group names: developers').first(),
    ).toBeVisible();

    await expect(
      frame.getByRole('button', { name: 'Add group' }),
    ).toBeDisabled();

    await lastGroupInput.fill('valid-group');
    await lastGroupInput.press('Tab');
    await expect(
      frame.getByText('Group name contains invalid characters'),
    ).toHaveCount(0);
    await expect(
      frame.getByText('Duplicate group names: developers'),
    ).toHaveCount(0);
  });

  await test.step('Test group removal', async () => {
    await frame
      .getByRole('row')
      .filter({ has: frame.locator('input[value="valid-group"]') })
      .getByRole('button', { name: 'Remove group' })
      .click();

    const groupNameInputs = frame.getByPlaceholder('Set group name');
    await expect(groupNameInputs).toHaveCount(3);
    await expect(groupNameInputs.nth(0)).toHaveValue('developers');
    await expect(groupNameInputs.nth(1)).toHaveValue('qa-team');
    await expect(groupNameInputs.nth(2)).toHaveValue('ops');
  });

  await test.step('Test remove button enabled for single group', async () => {
    await frame
      .getByRole('row')
      .filter({ has: frame.locator('input[value="ops"]') })
      .getByRole('button', { name: 'Remove group' })
      .click();
    await frame
      .getByRole('row')
      .filter({ has: frame.locator('input[value="qa-team"]') })
      .getByRole('button', { name: 'Remove group' })
      .click();

    await expect(
      frame.getByRole('button', { name: 'Remove group' }).first(),
    ).toBeEnabled();

    await expect(frame.getByPlaceholder('Set group name').first()).toHaveValue(
      'developers',
    );

    await frame.getByRole('button', { name: 'Add group' }).click();
    await frame.getByPlaceholder('Set group name').last().fill('qa-team');
    await frame.getByPlaceholder('Set group name').last().press('Tab');

    await frame.getByRole('button', { name: 'Add group' }).click();
    await frame.getByPlaceholder('Set group name').last().fill('ops');
    await frame.getByPlaceholder('Set group name').last().press('Tab');
  });

  await test.step('Add a user assigned to a group', async () => {
    await frame.getByRole('button', { name: 'Add user', exact: true }).click();
    await frame
      .getByRole('textbox', { name: 'blueprint user name' })
      .fill('testuser');
    await frame.getByLabel('blueprint user password').fill('TestPass123');

    await frame.getByPlaceholder('Add user group').fill('developers');
    await frame.getByPlaceholder('Add user group').press('Enter');
  });

  await test.step('Verify groups in Review step', async () => {
    await frame.getByRole('button', { name: 'Review image' }).click();

    await expect(frame.getByText('developers')).toHaveCount(2); // one group name + one assigned group
    await expect(frame.getByText('qa-team')).toBeVisible();
    await expect(frame.getByText('ops')).toBeVisible();
  });

  await test.step('Create and save blueprint', async () => {
    await createBlueprint(frame, blueprintName);
  });

  await test.step('Edit blueprint and verify groups persist', async () => {
    await frame.getByRole('button', { name: 'Edit blueprint' }).click();
    await frame.getByRole('button', { name: 'Advanced settings' }).click();

    const groupNameInputs = frame.getByPlaceholder('Set group name');
    await expect(groupNameInputs.nth(0)).toHaveValue('developers');
    await expect(groupNameInputs.nth(1)).toHaveValue('qa-team');
    await expect(groupNameInputs.nth(2)).toHaveValue('ops');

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
    verifyExportedBlueprint(exportedBP, exportedGroupsBP(blueprintName));
  });

  await test.step('Import BP', async () => {
    await importBlueprint(frame, exportedBP);
  });

  await test.step('Review imported groups', async () => {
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

    const groupNameInputs = frame.getByPlaceholder('Set group name');
    await expect(groupNameInputs.nth(0)).toHaveValue('developers');
    await expect(groupNameInputs.nth(1)).toHaveValue('qa-team');
    await expect(groupNameInputs.nth(2)).toHaveValue('ops');

    await expect(
      frame.getByRole('textbox', { name: 'blueprint user name' }).first(),
    ).toHaveValue('testuser');

    await frame.getByRole('button', { name: 'Cancel' }).click();
  });
});
