import type { Locator, Page } from '@playwright/test';

export class OrderCompletedPage {
  readonly heading: Locator;
  readonly message: Locator;
  readonly orderNumber: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Thank you' });
    this.message = page.locator('.order-completed .title');
    this.orderNumber = page.locator('.order-completed .details li').first();
  }
}
