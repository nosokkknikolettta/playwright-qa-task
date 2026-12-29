import { fakerEN_US as faker } from '@faker-js/faker';
import type { Customer } from '../models/shop';

const STATES = [
  { name: 'California', abbreviation: 'CA' },
  { name: 'Colorado', abbreviation: 'CO' },
  { name: 'Florida', abbreviation: 'FL' },
  { name: 'New York', abbreviation: 'NY' },
  { name: 'Texas', abbreviation: 'TX' },
] as const;

/** Generates a new customer on every call. Any field can be fixed through `overrides`. */
export function createCustomer(overrides: Partial<Customer> = {}): Customer {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const state = faker.helpers.arrayElement(STATES);

  return {
    firstName,
    lastName,
    // example.com is reserved, so the shop never emails a real person.
    email: faker.internet.email({ firstName, lastName, provider: 'example.com' }),
    country: 'United States',
    state: state.name,
    city: faker.location.city(),
    address: faker.location.streetAddress(),
    zip: faker.location.zipCode({ state: state.abbreviation }),
    phone: faker.string.numeric({ length: 10, allowLeadingZeros: false }),
    ...overrides,
  };
}
