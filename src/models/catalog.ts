export const CATEGORIES = ['laptops', 'tablets'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface CatalogProduct {
  title: string;
  price: number;
  rating: number;
  reviews: number;
  url: string;
}

export type PriceVerdict = 'ok' | 'too-cheap' | 'too-expensive';

export interface PriceCheck {
  product: CatalogProduct;
  verdict: PriceVerdict;
}

export interface CatalogAnalysis {
  category: Category;
  total: number;
  minPrice: number;
  maxPrice: number;
  filtered: CatalogProduct[];
  checks: PriceCheck[];
  tooCheap: number;
  tooExpensive: number;
}
