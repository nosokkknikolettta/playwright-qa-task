import { expect, test } from '@playwright/test';
import type { CatalogProduct } from '../../src/models/catalog';
import { analyzeCatalog, checkPrice, filterProducts } from '../../src/utils/catalog-analysis';
import { formatReport } from '../../src/utils/catalog-report';
import { parsePrice } from '../../src/utils/parse';

const product = (overrides: Partial<CatalogProduct> = {}): CatalogProduct => ({
  title: 'Item',
  price: 200,
  rating: 5,
  reviews: 10,
  url: 'https://example.com/item',
  ...overrides,
});

test('filter includes boundary values: rating 4 and 5 reviews', () => {
  const boundary = product({ rating: 4, reviews: 5 });
  const products = [boundary, product({ rating: 3 }), product({ reviews: 4 })];
  expect(filterProducts(products)).toEqual([boundary]);
});

for (const { price, verdict } of [
  { price: 110, verdict: 'too-cheap' },
  { price: 110.01, verdict: 'ok' },
  { price: 649.99, verdict: 'ok' },
  { price: 650, verdict: 'too-expensive' },
]) {
  test(`price ${price} with min 100 and max 1000 is ${verdict}`, () => {
    expect(checkPrice(price, 100, 1000)).toBe(verdict);
  });
}

test('min and max prices come from the unfiltered list, top is sorted and limited to 10', () => {
  const good = Array.from({ length: 12 }, (_, i) => product({ price: 500 - i * 10 }));
  const analysis = analyzeCatalog('laptops', [
    product({ price: 100, rating: 1 }),
    ...good,
    product({ price: 1000, reviews: 0 }),
  ]);

  expect(analysis).toMatchObject({ total: 14, minPrice: 100, maxPrice: 1000 });
  expect(analysis.filtered).toHaveLength(12);
  expect(analysis.checks.map((c) => c.product.price)).toEqual([
    390, 400, 410, 420, 430, 440, 450, 460, 470, 480,
  ]);
});

test('report warns only when fewer than 10 products pass the filter', () => {
  const ten = Array.from({ length: 10 }, () => product());
  expect(formatReport(analyzeCatalog('tablets', ten.slice(1)))).toContain('[WARN] Only 9 of 10');
  expect(formatReport(analyzeCatalog('tablets', ten))).not.toContain('[WARN]');
});

test('price parser handles currency and separators and rejects text without a number', () => {
  expect(parsePrice('$1,200.50')).toBe(1200.5);
  expect(() => parsePrice('Call for price')).toThrow('Cannot parse price');
});
