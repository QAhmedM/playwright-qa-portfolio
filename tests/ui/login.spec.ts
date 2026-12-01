import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { loginErrors, users } from '../../fixtures/users';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('standard user can log in and sees the product list', async ({ page }) => {
    await loginPage.login(users.standard.username, users.standard.password);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(new InventoryPage(page).title).toHaveText('Products');
  });

  test('locked-out user is blocked with a clear message', async ({ page }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);

    await expect(loginPage.error).toHaveText(loginErrors.lockedOut);
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password shows a credentials error', async () => {
    await loginPage.login(users.wrongPassword.username, users.wrongPassword.password);

    await expect(loginPage.error).toHaveText(loginErrors.wrongCredentials);
  });

  test('empty fields show the required-field errors', async () => {
    await loginPage.login('', '');
    await expect(loginPage.error).toHaveText(loginErrors.usernameRequired);

    await loginPage.login(users.standard.username, '');
    await expect(loginPage.error).toHaveText(loginErrors.passwordRequired);
  });
});
