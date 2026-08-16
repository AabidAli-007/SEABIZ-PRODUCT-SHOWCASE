import { products } from "@/data/products";
import type { Product } from "@/data/products";

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((product) => (product.displayCategory || product.category) === category);
}

export function searchProducts(query: string): Product[] {
  const q = query.toLowerCase();
  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(q) ||
      product.brand.toLowerCase().includes(q) ||
      product.productCode.toLowerCase().includes(q) ||
      ((product.displayCategory || product.category) || '').toLowerCase().includes(q)
  );
}

export function getRelatedProducts(productSlugs: string[]): Product[] {
  return products.filter((product) => productSlugs.includes(product.slug));
}

export function getProductCount(): number {
  return products.length;
}

export function getAllSlugs(): string[] {
  return products.map((product) => product.slug);
}
