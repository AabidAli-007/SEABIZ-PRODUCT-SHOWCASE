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
        <div className={`relative w-full lg:w-96 transition-all duration-500 ease-out ${isSearchFocused ? 'lg:w-[28rem] drop-shadow-[0_0_15px_rgba(212,20,105,0.15)]' : ''}`}>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
            <Search size={20} className={`transition-colors duration-300 ${isSearchFocused ? 'text-[var(--color-magenta)]' : 'text-[var(--color-text-secondary)]'}`} />
          </div>
          <input
            type="text"
            placeholder="Search products, brands, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className={`w-full pl-12 pr-4 py-4 bg-[#0A0A0F]/60 backdrop-blur-md border border-white/10 rounded-xl focus:outline-none focus:border-[var(--color-magenta)]/50 focus:bg-[#0A0A0F]/80 text-[var(--color-text-primary)] font-medium transition-all duration-300 ${isSearchFocused ? 'shadow-[inset_0_0_20px_rgba(124,58,237,0.05)]' : ''}`}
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
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.9 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.1, delay: index * 0.05 }}
              >
                <ProductCard product={product} index={index} />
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
