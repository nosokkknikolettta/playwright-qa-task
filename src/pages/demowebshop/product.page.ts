import type { Locator, Page } from '@playwright/test';

/** Paid options are labelled like "4GB [+20.00]". */
const SURCHARGE = /\[\+/;

export class ProductPage {
  readonly successNotification: Locator;
  private readonly addToCartButton: Locator;
  private readonly attributes: Locator;

  constructor(page: Page) {
    this.successNotification = page.locator('#bar-notification.success');
    this.addToCartButton = page
      .locator('.add-to-cart-panel')
      .getByRole('button', { name: 'Add to cart' });
    this.attributes = page.locator('.attributes');
  }

  /**
   * Finishes adding a product after "Add to cart" was clicked in a list.
   * If the shop opened the product page, picks the free options and adds it from there.
   */
  async completeAddToCart(): Promise<void> {
    await this.successNotification.or(this.addToCartButton).first().waitFor();
    if (await this.addToCartButton.isVisible()) {
      await this.selectFreeOptions();
      await this.addToCartButton.click();
    }
    await this.successNotification.waitFor();
  }

  /** Keeps the base price: some paid options are preselected by default. */
  async selectFreeOptions(): Promise<void> {
    for (const select of await this.attributes.locator('select').all()) {
      const free = select.locator('option').filter({ hasNotText: SURCHARGE }).first();
      await select.selectOption(await free.getAttribute('value'));
    }

    for (const list of await this.attributes.locator('.option-list').all()) {
      const options = list.getByRole('listitem');
      if ((await list.getByRole('radio').count()) > 0) {
        await options.filter({ hasNotText: SURCHARGE }).first().getByRole('radio').check();
      }
      for (const paid of await options.filter({ hasText: SURCHARGE }).getByRole('checkbox').all()) {
        await paid.uncheck();
      }
    }
  }
}
