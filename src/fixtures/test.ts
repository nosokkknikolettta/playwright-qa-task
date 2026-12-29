import { test as base } from '@playwright/test';
import { createCustomer } from '../data/customer.factory';
import type { Customer } from '../models/shop';
import { CartPage } from '../pages/demowebshop/cart.page';
import { CheckoutPage } from '../pages/demowebshop/checkout.page';
import { Header } from '../pages/demowebshop/header.component';
import { HomePage } from '../pages/demowebshop/home.page';
import { OrderCompletedPage } from '../pages/demowebshop/order-completed.page';
import { ProductPage } from '../pages/demowebshop/product.page';
import { SearchResultsPage } from '../pages/demowebshop/search-results.page';
import { CatalogPage } from '../pages/webscraper/catalog.page';

interface Fixtures {
  homePage: HomePage;
  header: Header;
  searchResultsPage: SearchResultsPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  orderCompletedPage: OrderCompletedPage;
  catalogPage: CatalogPage;
  customer: Customer;
}

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  header: async ({ page }, use) => use(new Header(page)),
  searchResultsPage: async ({ page }, use) => use(new SearchResultsPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  orderCompletedPage: async ({ page }, use) => use(new OrderCompletedPage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),

  // Generated data is attached to the report, so a failed run can be reproduced.
  customer: async ({}, use, testInfo) => {
    const customer = createCustomer();
    await testInfo.attach('customer.json', {
      body: JSON.stringify(customer, null, 2),
      contentType: 'application/json',
    });
    await use(customer);
  },
});

export { expect } from '@playwright/test';
