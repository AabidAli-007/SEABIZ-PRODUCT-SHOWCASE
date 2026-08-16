"use client";

import { motion } from "framer-motion";
import { company } from "@/data/company";

export function CompanyIntro() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          {/* Left Side: Heading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-[var(--color-magenta)] font-bold tracking-widest uppercase mb-4 text-sm">
              ABOUT SEABIZ
            </p>
            <h2 className="font-heading font-black text-4xl md:text-6xl lg:text-7xl leading-tight text-[var(--color-black)]">
              CONNECTING <br />
              <span className="text-[var(--color-primary)]">PRODUCTS</span> <br />
              PEOPLE <br />
              MARKETS.
            </h2>
          </motion.div>

          {/* Right Side: Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-10"
          >
            <p className="text-xl text-gray-700 leading-relaxed font-medium">
              {company.description === "[COMPANY DESCRIPTION]" 
                ? "SEABIZ is a premier FMCG marketing and distribution company, dedicated to bridging the gap between quality products and dynamic markets. With an unwavering commitment to excellence, we curate and deliver a diverse portfolio of consumer goods."
                : company.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-gray-200 pt-10">
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Established</h4>
                <p className="text-xl font-heading font-bold text-[var(--color-primary-dark)]">
                  {company.established}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Headquarters</h4>
                <p className="text-xl font-heading font-bold text-[var(--color-primary-dark)]">
                  {company.headquarters}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Distribution Reach</h4>
                <p className="text-xl font-heading font-bold text-[var(--color-primary-dark)]">
                  {company.market}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Product Categories</h4>
                <p className="text-sm font-medium text-gray-700 leading-snug">
                  {company.productCategories}
                </p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
