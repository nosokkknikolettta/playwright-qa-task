import type { Locator, Page } from '@playwright/test';
import type { CatalogProduct, Category } from '../../models/catalog';
import { parseInteger, parsePrice } from '../../utils/parse';

export class CatalogPage {
  readonly cards: Locator;
  readonly pagination: Locator;

  constructor(private readonly page: Page) {
    this.cards = page.locator('.product-wrapper');
    this.pagination = page.locator('.pagination');
  }

  async open(category: Category): Promise<void> {
    await this.page.goto(`/test-sites/e-commerce/allinone/computers/${category}`, {
      waitUntil: 'domcontentloaded',
    });
    await this.cards.first().waitFor();
  }

  /** Reads all cards in one browser call: much faster than querying 100+ cards one by one. */
  async getProducts(): Promise<CatalogProduct[]> {
    const raw = await this.cards.evaluateAll((cards) =>
      cards.map((card) => {
        const link = card.querySelector<HTMLAnchorElement>('a.title');
        return {
          // The visible text is truncated ("Asus VivoBook..."), the attribute is not.
          title: link?.getAttribute('title')?.trim() ?? '',
          url: link?.href ?? '',
          price: card.querySelector('.price')?.textContent ?? '',
          rating: card.querySelector('[data-rating]')?.getAttribute('data-rating') ?? '',
          reviews: card.querySelector('.review-count')?.textContent ?? '',
        };
      }),
    );

    return raw.map((item) => {
      if (!item.title || !item.url) {
        throw new Error(`Product card without title or URL: ${JSON.stringify(item)}`);
      }
      return {
        title: item.title,
        price: parsePrice(item.price),
        rating: parseInteger(item.rating),
        reviews: parseInteger(item.reviews),
        url: item.url,
      };
    });
  }
}
