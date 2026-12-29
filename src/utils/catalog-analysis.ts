import type {
  CatalogAnalysis,
  CatalogProduct,
  Category,
  PriceCheck,
  PriceVerdict,
} from '../models/catalog';

export const MIN_RATING = 4;
export const MIN_REVIEWS = 5;
export const TOP_LIMIT = 10;
const LOWER_BOUND_PERCENT = 110;
const UPPER_BOUND_PERCENT = 65;

const toCents = (price: number): number => Math.round(price * 100);

export function filterProducts(products: CatalogProduct[]): CatalogProduct[] {
  return products.filter((p) => p.rating >= MIN_RATING && p.reviews >= MIN_REVIEWS);
}

export function sortByPriceAsc(products: CatalogProduct[]): CatalogProduct[] {
  return [...products].sort((a, b) => a.price - b.price);
}

/**
 * Rule: min * 1.1 < price < max * 0.65.
 * Integer arithmetic keeps the bounds exact (100 * 1.1 is 110.00000000000001 in floats).
 */
export function checkPrice(price: number, minPrice: number, maxPrice: number): PriceVerdict {
  const scaled = toCents(price) * 100;
  if (scaled <= toCents(minPrice) * LOWER_BOUND_PERCENT) return 'too-cheap';
  if (scaled >= toCents(maxPrice) * UPPER_BOUND_PERCENT) return 'too-expensive';
  return 'ok';
}

export function analyzeCatalog(category: Category, products: CatalogProduct[]): CatalogAnalysis {
  if (products.length === 0) throw new Error(`No products collected for "${category}"`);

  // The bounds come from the full, unfiltered list.
  const prices = products.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const filtered = sortByPriceAsc(filterProducts(products));
  const checks: PriceCheck[] = filtered
    .slice(0, TOP_LIMIT)
    .map((product) => ({ product, verdict: checkPrice(product.price, minPrice, maxPrice) }));

  return {
    category,
    total: products.length,
    minPrice,
    maxPrice,
    filtered,
    checks,
    tooCheap: checks.filter((c) => c.verdict === 'too-cheap').length,
    tooExpensive: checks.filter((c) => c.verdict === 'too-expensive').length,
  };
}
