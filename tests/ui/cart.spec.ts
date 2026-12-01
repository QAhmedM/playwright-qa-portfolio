import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { users } from '../../fixtures/users';
import { products } from '../../fixtures/checkout';

test.describe('Cart', () => {
  let inventory: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    inventory = new InventoryPage(page);
  });

  test('added items appear in the cart and the badge count updates', async ({ page }) => {
    await inventory.addToCart(products.backpack, products.bikeLight);
    await expect(inventory.cartBadge).toHaveText('2');

    await inventory.openCart();

    const cart = new CartPage(page);
    await expect(cart.title).toHaveText('Your Cart');
    await expect(cart.itemNames).toHaveText([products.backpack, products.bikeLight]);
  });

  test('removed items disappear from the cart and the badge count updates', async ({ page }) => {
    await inventory.addToCart(products.backpack, products.bikeLight, products.boltTShirt);
    await inventory.removeFromCart(products.bikeLight);
    await expect(inventory.cartBadge).toHaveText('2');

    await inventory.openCart();
    const cart = new CartPage(page);
    await cart.remove(products.backpack);

    await expect(cart.itemNames).toHaveText([products.boltTShirt]);
    await expect(inventory.cartBadge).toHaveText('1');
  });
});
