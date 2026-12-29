import type { Locator, Page } from '@playwright/test';
import type { Customer } from '../../models/shop';

type Step =
  'billing' | 'shipping' | 'shipping-method' | 'payment-method' | 'payment-info' | 'confirm-order';

/** One-page checkout: every step is opened by AJAX after the previous one is saved. */
export class CheckoutPage {
  readonly billingReview: Locator;
  readonly shippingReview: Locator;
  private readonly guestButton: Locator;
  private readonly billingForm: Locator;

  constructor(private readonly page: Page) {
    this.guestButton = page.getByRole('button', { name: 'Checkout as Guest' });
    this.billingForm = page.locator('#co-billing-form');
    this.billingReview = page.locator('.order-review-data .billing-info');
    this.shippingReview = page.locator('.order-review-data .shipping-info');
  }

  async continueAsGuest(): Promise<void> {
    await this.guestButton.click();
  }

  async fillBillingAddress(customer: Customer): Promise<void> {
    const form = this.billingForm;
    await form.getByLabel('First name:').fill(customer.firstName);
    await form.getByLabel('Last name:').fill(customer.lastName);
    await form.getByLabel('Email:').fill(customer.email);
    await form.getByLabel('Country:').selectOption({ label: customer.country });
    // States are loaded after the country is chosen; selectOption waits for the option.
    await form.getByLabel('State / province:').selectOption({ label: customer.state });
    await form.getByLabel('City:').fill(customer.city);
    await form.getByLabel('Address 1:').fill(customer.address);
    await form.getByLabel('Zip / postal code:').fill(customer.zip);
    await form.getByLabel('Phone number:').fill(customer.phone);
    await this.submitStep('billing');
  }

  /** The billing address is preselected as the shipping address. */
  async confirmShippingAddress(): Promise<void> {
    await this.submitStep('shipping');
  }

  async selectShippingMethod(name: string): Promise<void> {
    await this.step('shipping-method').getByLabel(name).check();
    await this.submitStep('shipping-method');
  }

  async selectPaymentMethod(name: string): Promise<void> {
    await this.step('payment-method').getByRole('radio', { name }).check();
    await this.submitStep('payment-method');
    await this.submitStep('payment-info');
  }

  async confirmOrder(): Promise<void> {
    await this.submitStep('confirm-order');
  }

  private step(name: Step): Locator {
    return this.page.locator(`#checkout-step-${name}`);
  }

  private async submitStep(name: Step): Promise<void> {
    await this.page.locator(`#${name}-buttons-container`).getByRole('button').click();
  }
}
