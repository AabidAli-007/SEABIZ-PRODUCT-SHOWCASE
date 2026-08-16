import { products } from "@/data/products";

function normalize(s?: string) {
  return (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export function getProductsByBrand(brand: string) {
  const n = normalize(brand);
  return products.filter((p) => {
    if (p.brand && normalize(p.brand) === n) return true;
    if (p.brand && normalize(p.brand).includes(n)) return true;
    if (p.name && normalize(p.name).includes(n)) return true;
    return false;
  });
}

export function getBrandList(brands: string[]) {
  return brands.map((b) => ({
    name: b,
    count: getProductsByBrand(b).length,
    representative: getProductsByBrand(b)[0] || null,
  }));
}

export function getRepresentativeImageForBrand(brand: string) {
  const p = getProductsByBrand(brand)[0];
  return p ? p.image : null;
}
