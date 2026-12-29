import type { Locator, Page } from '@playwright/test';
import type { ProductSummary } from '../../models/shop';
import { parsePrice } from '../../utils/parse';

export class SearchResultsPage {
  readonly products: Locator;

  constructor(page: Page) {
    this.products = page.locator('.search-results .product-item');
  }

  /** @param position 1-based position in DOM order */
  async getProduct(position: number): Promise<ProductSummary> {
    const card = this.products.nth(position - 1);
    return {
      name: (await card.locator('.product-title').innerText()).trim(),
      price: parsePrice(await card.locator('.actual-price').innerText()),
    };
  }

  /**
   * Simple products go straight to the cart. For configurable ones
   * the shop opens the product page instead, see ProductPage.completeAddToCart().
   */
  async clickAddToCart(position: number): Promise<void> {
    await this.products
      .nth(position - 1)
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }
}
