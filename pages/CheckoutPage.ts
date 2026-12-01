import { expect, type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.firstName = page.getByPlaceholder('First Name');
    this.lastName = page.getByPlaceholder('Last Name');
    this.postalCode = page.getByPlaceholder('Zip/Postal Code');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.error = page.getByTestId('error');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillInformation(info: { firstName?: string; lastName?: string; postalCode?: string }) {
    if (info.firstName !== undefined) await this.fillAndVerify(this.firstName, info.firstName);
    if (info.lastName !== undefined) await this.fillAndVerify(this.lastName, info.lastName);
    if (info.postalCode !== undefined) await this.fillAndVerify(this.postalCode, info.postalCode);
  }

  /**
   * The form is a React page. Very rarely (seen once in WebKit) a re-render right after the
   * page opens clears a value that was just typed. Re-fill until the field keeps the value,
   * instead of using a fixed wait or relying on test retries.
   */
  private async fillAndVerify(field: Locator, value: string) {
    await expect(async () => {
      await field.fill(value);
      await expect(field).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
  }

  async continue() {
    await this.continueButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }

  /** Sum of the item prices shown on the overview page, e.g. "$29.99" -> 29.99. */
  async sumOfItemPrices(): Promise<number> {
    const prices = await this.itemPrices.allTextContents();
    return prices.reduce((sum, text) => sum + Number(text.replace('$', '')), 0);
  }
}
