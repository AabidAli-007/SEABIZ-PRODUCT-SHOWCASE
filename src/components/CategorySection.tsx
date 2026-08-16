"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/data/categories";

export function CategorySection() {
  return (
    <section id="categories" className="py-24 bg-[var(--color-primary)]">
      <div className="container mx-auto px-6 max-w-6xl">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="mb-20 flex justify-between items-end border-b border-white/10 pb-8"
        >
          <h2 className="font-heading text-5xl md:text-7xl text-[var(--color-text-primary)]">
            PRODUCT<br />
            <span className="text-[var(--color-text-secondary)]">CATEGORIES</span>
          </h2>
          <span className="text-[var(--color-magenta)] text-sm font-bold tracking-[0.2em] uppercase hidden md:block">
            Explore 07 Categories
          </span>
        </motion.div>

        <div className="flex flex-col">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className="group flex flex-col md:flex-row items-start md:items-center justify-between py-10 border-b border-white/5 hover:border-[var(--color-magenta)] transition-colors duration-500 relative"
              >
                {/* Number */}
                <div className="font-heading text-4xl text-[var(--color-text-secondary)] group-hover:text-[var(--color-magenta)] transition-colors md:w-24 mb-4 md:mb-0">
                  {category.id}
                </div>

                {/* Title & Desc */}
                <div className="flex-grow">
                  <h3 className="font-heading text-5xl md:text-6xl text-[var(--color-text-primary)] group-hover:text-white group-hover:translate-x-4 transition-transform duration-500">
                    {category.name}
                  </h3>
                  <p className="text-[var(--color-text-secondary)] font-medium mt-2 max-w-xl group-hover:translate-x-4 transition-transform duration-500 delay-75">
                    {category.description}
                  </p>
                </div>

                {/* Arrow */}
                <div className="mt-8 md:mt-0 flex-shrink-0 w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[var(--color-magenta)] group-hover:border-transparent transition-all duration-300 group-hover:scale-110">
                  <ArrowRight size={20} className="text-[var(--color-text-secondary)] group-hover:text-white transition-colors" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
