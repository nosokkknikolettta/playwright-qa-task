import type { CatalogAnalysis, PriceCheck } from '../models/catalog';
import { MIN_RATING, MIN_REVIEWS, TOP_LIMIT } from './catalog-analysis';

export function describeViolation(
  { product, verdict }: PriceCheck,
  { minPrice, maxPrice }: CatalogAnalysis,
): string {
  const reason =
    verdict === 'too-cheap'
      ? `not above min $${minPrice} * 1.1`
      : `not below max $${maxPrice} * 0.65`;
  return `${product.title} ($${product.price.toFixed(2)}) is ${verdict}: ${reason}`;
}

/** Built as one string so that logs of parallel tests do not interleave. */
export function formatReport(analysis: CatalogAnalysis): string {
  const { category, total, filtered, checks, tooCheap, tooExpensive } = analysis;
  const lines = [`\n=== ${category.toUpperCase()}: top ${checks.length} cheapest products ===`];

  if (checks.length < TOP_LIMIT) {
    lines.push(`[WARN] Only ${checks.length} of ${TOP_LIMIT} products passed the filter`);
  }
  checks.forEach(({ product }, index) => {
    lines.push(
      `${index + 1}. Title: ${product.title} | Price: $${product.price.toFixed(2)} | ` +
        `Rating: ${product.rating} | Reviews: ${product.reviews} | URL: ${product.url}`,
    );
  });

  lines.push('--- Price rule: min * 1.1 < price < max * 0.65 ---');
  for (const check of checks) {
    lines.push(
      check.verdict === 'ok'
        ? `[OK]    ${check.product.title} ($${check.product.price.toFixed(2)})`
        : `[ERROR] ${describeViolation(check, analysis)}`,
    );
  }

  lines.push(
    '--- Statistics ---',
    `(a) Products in category: ${total}`,
    `(b) Passed filter (rating >= ${MIN_RATING}, reviews >= ${MIN_REVIEWS}): ${filtered.length}`,
    `(c) Price rule among top ${checks.length}: too cheap - ${tooCheap}, too expensive - ${tooExpensive}`,
  );
  return lines.join('\n');
}
