"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "@/data/products";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.025 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="block relative h-full bg-[var(--color-surface)] border border-white/5 hover:border-[#D4AF37]/40 transition-colors duration-500 overflow-hidden"
      >
        {/* Image Container */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-primary)]">
          <motion.div
            className="absolute inset-0"
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover saturate-50 group-hover:saturate-100 transition-all duration-700"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </motion.div>

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary-dark)]/60 via-transparent to-transparent" />

          {/* Category Label */}
          <div className="absolute top-4 left-4 bg-[var(--color-primary-dark)]/80 backdrop-blur-sm text-[#D4AF37] text-xs font-bold px-3 py-1.5 uppercase tracking-[0.2em]">
            {product.displayCategory || product.category}
          </div>
        </div>

        {/* Gold top accent line on hover */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
          style={{ background: "linear-gradient(90deg, #D4AF37, #D41469, #7C3AED)" }}
        />

        {/* Content */}
        <div className="p-6 flex flex-col bg-[var(--color-surface)]">
          <div className="text-[var(--color-text-secondary)] font-medium text-xs uppercase tracking-[0.2em] mb-2">
            {product.brand}
          </div>

          <h3
            className="font-heading text-3xl mb-3 group-hover:translate-x-1 transition-transform duration-300 line-clamp-1"
            style={{ color: "#D4AF37" }}
          >
            {product.name}
          </h3>

          <p className="text-[var(--color-text-secondary)] text-sm mb-6 line-clamp-2">
            {product.shortDescription}
          </p>

          <div className="flex items-center justify-between mt-auto">
            <span className="font-heading text-xl text-white/30 tracking-wide">
              {product.productCode}
            </span>
            <div className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[#D4AF37] group-hover:border-transparent transition-all duration-300">
              <ArrowRight size={15} className="text-[var(--color-text-secondary)] group-hover:text-[#050505]" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
