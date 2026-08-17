"use client";

import { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/data/products";
import { Search } from "lucide-react";

interface ProductGridProps {
  products: Product[];
  categories: { id: string; name: string }[];
}

export function ProductGrid({ products, categories }: ProductGridProps) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const filteredProducts = products.filter((product) => {
    const prodCategory = (product.displayCategory || product.category || '').toString();
    const matchesCategory = activeCategory === "ALL" || prodCategory === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      product.name.toLowerCase().includes(q) ||
      product.brand.toLowerCase().includes(q) ||
      product.productCode.toLowerCase().includes(q) ||
      prodCategory.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full relative z-10">
      {/* Controls Container */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 mb-16 border-b border-white/10 pb-8">
        
        {/* Category Filter */}
        <div className="w-full lg:w-auto overflow-x-auto pb-4 scrollbar-hide">
          <div className="flex gap-6 min-w-max">
            <button
              onClick={() => setActiveCategory("ALL")}
              className={`text-lg font-heading tracking-widest uppercase transition-colors relative pb-2 ${
                activeCategory === "ALL" 
                  ? "text-[var(--color-magenta)]" 
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              ALL
              {activeCategory === "ALL" && (
                <motion.div layoutId="activeFilter" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-magenta)]" />
              )}
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.name)}
                className={`text-lg font-heading tracking-widest uppercase transition-colors relative pb-2 ${
                  activeCategory === category.name
                    ? "text-[var(--color-magenta)]" 
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {category.name}
                {activeCategory === category.name && (
                  <motion.div layoutId="activeFilter" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--color-magenta)]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full lg:w-96 group">
          <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
            <Search size={20} className={`transition-colors ${isSearchFocused ? 'text-[var(--color-magenta)]' : 'text-[var(--color-text-secondary)]'}`} />
          </div>
          <input
            type="text"
            placeholder="Search catalogue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className="w-full pl-10 pr-4 py-3 bg-transparent border-b border-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-magenta)] text-[var(--color-text-primary)] font-medium transition-all"
          />
        </div>
      </div>

      <div className="mb-8 font-heading text-2xl text-[var(--color-text-secondary)]">
        [{filteredProducts.length}] ITEMS
      </div>

      {/* Grid */}
      <LayoutGroup>
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", bounce: 0, delay: Math.min(index % 8, 8) * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-32 text-center"
        >
          <p className="font-heading text-6xl text-[var(--color-text-secondary)]">NO PRODUCTS FOUND</p>
          <p className="text-gray-500 mt-4 font-medium uppercase tracking-widest">Try adjusting your filters or search query.</p>
        </motion.div>
      )}
    </div>
  );
}
