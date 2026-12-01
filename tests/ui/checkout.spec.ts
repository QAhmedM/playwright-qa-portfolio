import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { users } from '../../fixtures/users';
import { checkoutErrors, customer, products } from '../../fixtures/checkout';

test.describe('Checkout', () => {
  let checkout: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);

    const inventory = new InventoryPage(page);
    await inventory.addToCart(products.backpack, products.bikeLight);
    await inventory.openCart();
    await new CartPage(page).checkout();

    checkout = new CheckoutPage(page);
    await expect(checkout.title).toHaveText('Checkout: Your Information');
  });

  test('customer can complete a purchase end to end', async () => {
    await checkout.fillInformation(customer);
    await checkout.continue();

    await expect(checkout.title).toHaveText('Checkout: Overview');
    await expect(checkout.itemPrices).toHaveCount(2);
    const expectedTotal = (await checkout.sumOfItemPrices()).toFixed(2);
    await expect(checkout.subtotal).toHaveText(`Item total: $${expectedTotal}`);

    await checkout.finish();

    await expect(checkout.title).toHaveText('Checkout: Complete!');
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });

  test('information form requires first name, last name and postal code', async () => {
    await checkout.continue();
    await expect(checkout.error).toHaveText(checkoutErrors.firstNameRequired);

    await checkout.fillInformation({ firstName: customer.firstName });
    await checkout.continue();
    await expect(checkout.error).toHaveText(checkoutErrors.lastNameRequired);

    await checkout.fillInformation({ lastName: customer.lastName });
    await checkout.continue();
    await expect(checkout.error).toHaveText(checkoutErrors.postalCodeRequired);

    await expect(checkout.title).toHaveText('Checkout: Your Information');
  });
});
