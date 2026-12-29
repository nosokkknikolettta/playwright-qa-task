import type { Locator, Page } from '@playwright/test';
import type { ProductSummary } from '../../models/shop';
import { parseInteger, parsePrice } from '../../utils/parse';

export interface CartLine extends ProductSummary {
  quantity: number;
  total: number;
}

export class CartPage {
  readonly rows: Locator;
  private readonly subtotal: Locator;
  private readonly termsCheckbox: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.rows = page.locator('.cart-item-row');
    this.subtotal = page
      .locator('.cart-total tr')
      .filter({ hasText: 'Sub-Total:' })
      .locator('.product-price');
    this.termsCheckbox = page.locator('#termsofservice');
    this.checkoutButton = page.locator('#checkout');
  }

  async getLine(index = 0): Promise<CartLine> {
    const row = this.rows.nth(index);
    return {
      name: (await row.locator('.product-name').innerText()).trim(),
      price: parsePrice(await row.locator('.product-unit-price').innerText()),
      quantity: parseInteger(await row.locator('.qty-input').inputValue()),
      total: parsePrice(await row.locator('.product-subtotal').innerText()),
    };
  }

  async getSubtotal(): Promise<number> {
    return parsePrice(await this.subtotal.innerText());
  }

  async proceedToCheckout(): Promise<void> {
    await this.termsCheckbox.check();
    await this.checkoutButton.click();
  }
}
