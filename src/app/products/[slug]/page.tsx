import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, Globe, CheckCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductImageStage } from "@/components/ProductImageStage";
import { MagneticButton } from "@/components/MagneticButton";
import { getProductBySlug, getRelatedProducts, getAllSlugs } from "@/lib/product-utils";

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({
    slug: slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  
  if (!product) {
    return {
      title: "Product Not Found | SEABIZ",
    };
  }
  
  return {
    title: `${product.name} | SEABIZ`,
    description: product.seoDescription || product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProductsList = getRelatedProducts(product.relatedProducts);

  return (
    <main className="min-h-screen bg-[var(--color-primary-dark)] pt-24 text-[var(--color-text-primary)]">
      <Navbar />
      
      <div className="container mx-auto px-6 py-10 max-w-7xl">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-12 border-b border-white/10 pb-6">
          <Link
            href="/products"
            className="inline-flex items-center text-sm font-bold text-[var(--color-text-secondary)] hover:text-[var(--color-magenta)] transition-colors uppercase tracking-widest"
          >
            <ArrowLeft size={16} className="mr-2" />
            BACK TO CATALOGUE
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-32">
          
          {/* Left: Image (45-50% width via grid) */}
          <div className="relative w-full bg-[var(--color-surface)] border border-white/5 overflow-hidden">
            <ProductImageStage
              src={product.image}
              alt={product.name}
              priority
              className="aspect-[3/4]"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />

            {/* Dark overlay at bottom for contrast */}
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[var(--color-primary-dark)]/80 via-transparent to-transparent opacity-60 pointer-events-none" />

            {product.productCode && (
              <div className="absolute bottom-6 left-6 z-20">
                <span className="font-heading text-6xl text-white/20 select-none">
                  {product.productCode}
                </span>
              </div>
            )}
          </div>

          {/* Right: Content */}
          <div className="flex flex-col pt-8">
            <div className="mb-12">
              <p className="text-[var(--color-magenta)] font-bold tracking-[0.2em] uppercase mb-4 text-sm flex items-center">
                <span>{product.displayCategory || product.category}</span>
                <span className="mx-3 text-white/20">/</span>
                <span className="text-[var(--color-text-secondary)]">{product.brand}</span>
              </p>
              <h1 className="font-heading text-6xl md:text-8xl text-[var(--color-text-primary)] mb-6 leading-[0.85] uppercase">
                {product.name}
              </h1>
              <p className="text-2xl text-[var(--color-text-secondary)] font-medium leading-snug">
                {product.shortDescription}
              </p>
            </div>

            <div className="mb-12">
              <h3 className="font-heading text-3xl mb-4 text-[var(--color-text-secondary)] tracking-wide">
                DESCRIPTION
              </h3>
              <p className="text-lg text-[var(--color-text-primary)] leading-relaxed font-medium">
                {product.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-px bg-white/10 border border-white/10 mb-12">
              <div className="bg-[var(--color-surface)] p-8">
                <h4 className="text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-widest mb-2 flex items-center">
                  <Package size={14} className="mr-2" /> PACK SIZE
                </h4>
                <p className="font-heading text-4xl text-[var(--color-text-primary)]">{product.packSize}</p>
                <p className="text-sm text-[var(--color-text-secondary)] font-medium">{product.unit}</p>
              </div>
              <div className="bg-[var(--color-surface)] p-8">
                <h4 className="text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-widest mb-2 flex items-center">
                  <Globe size={14} className="mr-2" /> ORIGIN
                </h4>
                <p className="font-heading text-4xl text-[var(--color-text-primary)]">{product.origin}</p>
              </div>
              <div className="bg-[var(--color-surface)] p-8">
                <h4 className="text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-widest mb-2 flex items-center">
                  <CheckCircle size={14} className="mr-2" /> STATUS
                </h4>
                <p className="font-heading text-4xl text-[var(--color-text-primary)]">{product.availability}</p>
              </div>
              <div className="bg-[var(--color-surface)] p-8">
                <h4 className="text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-widest mb-2">
                  CODE
                </h4>
                <p className="font-heading text-3xl text-[var(--color-text-primary)]">{product.productCode}</p>
              </div>
            </div>

            <MagneticButton className="mt-auto w-full">
              <a
                href={`mailto:contact@seabiz.com?subject=Enquiry regarding ${product.productCode} - ${product.name}`}
                className="group relative inline-flex items-center justify-center px-12 py-6 font-heading tracking-widest text-2xl text-[var(--color-primary-dark)] bg-white overflow-hidden text-center w-full"
              >
                <span className="relative z-10 group-hover:text-white transition-colors duration-300">ENQUIRE ABOUT THIS PRODUCT</span>
                <div className="absolute inset-0 h-full w-0 bg-[var(--color-magenta)] transition-all duration-300 ease-out group-hover:w-full z-0 opacity-90"></div>
              </a>
            </MagneticButton>
          </div>
        </div>

        {/* Specifications & Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 mb-32 border-t border-white/10 pt-16">
          <div>
            <h3 className="font-heading text-5xl text-[var(--color-text-primary)] mb-8 uppercase">
              KEY <span className="text-[var(--color-text-secondary)]">FEATURES</span>
            </h3>
            <ul className="space-y-6">
              {product.features.map((feature: string, i: number) => (
                <li key={i} className="flex items-start bg-[var(--color-surface)] p-6 border border-white/5">
                  <CheckCircle size={24} className="text-[var(--color-magenta)] mr-4 flex-shrink-0" />
                  <span className="text-[var(--color-text-primary)] text-lg font-medium">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
             <h3 className="font-heading text-5xl text-[var(--color-text-primary)] mb-8 uppercase">
              TECH <span className="text-[var(--color-text-secondary)]">SPECS</span>
            </h3>
            <div className="border border-white/10">
              {Object.entries(product.specifications as Record<string, string>).map(([key, value]: [string, string], i: number) => (
                <div key={key} className={`flex justify-between items-center p-6 bg-[var(--color-surface)] ${i !== 0 ? 'border-t border-white/10' : ''}`}>
                  <span className="font-bold text-[var(--color-text-secondary)] uppercase tracking-widest text-sm">{key}</span>
                  <span className="text-[var(--color-text-primary)] font-heading text-2xl tracking-wide">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProductsList.length > 0 && (
          <div className="mb-32 pt-16 border-t border-white/10">
            <div className="flex justify-between items-end mb-12">
              <h3 className="font-heading text-6xl text-[var(--color-text-primary)]">
                RELATED <span className="text-[var(--color-text-secondary)]">PRODUCTS</span>
              </h3>
              <Link href={`/products?category=${encodeURIComponent(product.displayCategory || product.category)}`} className="text-[var(--color-magenta)] font-bold text-sm hover:text-white transition-colors uppercase tracking-widest hidden md:block">
                View all in {product.category}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProductsList.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </div>
        )}

      </div>

      <Footer />
    </main>
  );
}
