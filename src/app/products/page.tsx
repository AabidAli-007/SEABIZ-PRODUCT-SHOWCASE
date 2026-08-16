import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductGrid } from "@/components/ProductGrid";
import { products } from "@/data/products";
import { categories } from "@/data/categories";
import { FeaturedProducts } from "@/components/FeaturedProducts";

export const metadata = {
  title: "Product Catalogue | SEABIZ",
  description: "Explore the complete SEABIZ FMCG product catalogue.",
};

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-[#050505] pt-24 pb-20">
      <Navbar />

      <div className="container mx-auto px-6 pt-10">
        {/* Header */}
        <div className="mb-16 border-b border-white/10 pb-12">
          <p
            className="font-heading text-2xl tracking-[0.3em] mb-4"
            style={{ color: "#D4AF37" }}
          >
            — CATALOGUE
          </p>
          <h1 className="font-heading text-6xl md:text-8xl text-[var(--color-text-primary)] mb-6 leading-tight">
            OUR <span className="text-[var(--color-text-secondary)]">PRODUCTS</span>
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl font-medium">
            Browse our premium selection of Fast Moving Consumer Goods. Use the filters or
            search to find exactly what you&apos;re looking for.
          </p>
        </div>

        <FeaturedProducts products={products} />

        <ProductGrid products={products} categories={categories} />
      </div>

      <div className="mt-24">
        <Footer />
      </div>
    </main>
  );
}
