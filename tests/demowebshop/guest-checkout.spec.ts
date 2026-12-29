import { expect, test } from '../../src/fixtures/test';

const SEARCH_TERM = 'computer';
const PRODUCT_POSITION = 2;

test('guest finds a product, adds it to the cart and places an order', async ({
  homePage,
  header,
  searchResultsPage,
  productPage,
  cartPage,
  checkoutPage,
  orderCompletedPage,
  customer,
  page,
}) => {
  await test.step('Open the shop and search for a product', async () => {
    await homePage.open();
    await header.search(SEARCH_TERM);
    await expect(searchResultsPage.products.nth(PRODUCT_POSITION - 1)).toBeVisible();
  });

  const product = await searchResultsPage.getProduct(PRODUCT_POSITION);

  await test.step(`Add product #${PRODUCT_POSITION} "${product.name}" to the cart`, async () => {
    await searchResultsPage.clickAddToCart(PRODUCT_POSITION);
    await productPage.completeAddToCart();
  });

  await test.step('Mini-cart shows one item with the name and price from search', async () => {
    await expect(header.cartQuantity).toHaveText('(1)');
    await header.openMiniCart();
    await expect(header.miniCartItems).toHaveCount(1);
    expect(await header.getMiniCartItem()).toEqual(product);
  });

  await test.step('Cart page shows the same product and a correct subtotal', async () => {
    await header.openCart();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(cartPage.rows).toHaveCount(1);
    expect(await cartPage.getLine()).toEqual({ ...product, quantity: 1, total: product.price });
    expect(await cartPage.getSubtotal()).toBe(product.price);
  });

  await test.step('Fill in guest checkout', async () => {
    await cartPage.proceedToCheckout();
    await checkoutPage.continueAsGuest();
    await checkoutPage.fillBillingAddress(customer);
    await checkoutPage.confirmShippingAddress();
    await checkoutPage.selectShippingMethod('Ground');
    await checkoutPage.selectPaymentMethod('Cash On Delivery');
  });

  await test.step('Order review contains the generated customer data', async () => {
    for (const review of [checkoutPage.billingReview, checkoutPage.shippingReview]) {
      await expect(review).toContainText(`${customer.firstName} ${customer.lastName}`);
      await expect(review).toContainText(customer.email);
      await expect(review).toContainText(customer.address);
      await expect(review).toContainText(customer.zip);
    }
  });

  await test.step('Confirm the order', async () => {
    await checkoutPage.confirmOrder();
    await expect(page).toHaveURL(/\/checkout\/completed/);
    await expect(orderCompletedPage.heading).toBeVisible();
    await expect(orderCompletedPage.message).toHaveText(
      'Your order has been successfully processed!',
    );
    await expect(orderCompletedPage.orderNumber).toHaveText(/Order number: \d+/);
  });
});
