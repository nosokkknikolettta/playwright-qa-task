import type { Locator, Page } from '@playwright/test';
import type { ProductSummary } from '../../models/shop';
import { parsePrice } from '../../utils/parse';

/** Header shared by all shop pages: search box and mini-cart. */
export class Header {
  readonly cartQuantity: Locator;
  readonly miniCartItems: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.searchInput = page.locator('#small-searchterms');
    this.searchButton = page.locator('.search-box').getByRole('button', { name: 'Search' });
    this.cartLink = page.locator('#topcartlink').getByRole('link');
    this.cartQuantity = page.locator('#topcartlink .cart-qty');
    this.miniCartItems = page.locator('#flyout-cart .items .item');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async openMiniCart(): Promise<void> {
    await this.cartLink.hover();
    await this.miniCartItems.first().waitFor();
  }

  async getMiniCartItem(index = 0): Promise<ProductSummary> {
    const item = this.miniCartItems.nth(index);
    return {
      name: (await item.locator('.name').innerText()).trim(),
      price: parsePrice(await item.locator('.price span').innerText()),
    };
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
