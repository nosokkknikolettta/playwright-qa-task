import { expect, test } from '../../src/fixtures/test';
import { CATEGORIES } from '../../src/models/catalog';
import { analyzeCatalog } from '../../src/utils/catalog-analysis';
import { describeViolation, formatReport } from '../../src/utils/catalog-report';

for (const category of CATEGORIES) {
  test(`analyze "${category}" catalog`, async ({ catalogPage }, testInfo) => {
    const products = await test.step('Collect all products', async () => {
      await catalogPage.open(category);
      // The whole category is on one page. If pagination appears, fail instead of losing products.
      await expect(catalogPage.pagination).toHaveCount(0);
      const collected = await catalogPage.getProducts();
      expect(collected).toHaveLength(await catalogPage.cards.count());
      return collected;
    });

    const analysis = analyzeCatalog(category, products);

    await test.step('Log top products, price rule results and statistics', async () => {
      const report = formatReport(analysis);
      console.log(report);
      await testInfo.attach(`${category}-report.txt`, { body: report, contentType: 'text/plain' });
      await testInfo.attach(`${category}-products.json`, {
        body: JSON.stringify(products, null, 2),
        contentType: 'application/json',
      });
    });

    // Violations of the synthetic rule are reported as warnings and do not fail the test.
    for (const check of analysis.checks.filter(({ verdict }) => verdict !== 'ok')) {
      testInfo.annotations.push({
        type: 'price rule violation',
        description: describeViolation(check, analysis),
      });
    }

    expect(analysis.checks.length, 'products to check').toBeGreaterThan(0);
  });
}
