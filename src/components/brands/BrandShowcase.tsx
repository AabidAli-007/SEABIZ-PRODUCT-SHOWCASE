"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getBrandList } from "@/lib/brands";
import MarketingDoodle from "@/components/doodles/MarketingDoodle";

const BRANDS = [
  "JACOBS",
  "MARS",
  "QUALITY STREET",
  "NESCAFÉ",
  "MILO",
  "KITKAT",
  "NESQUIK",
  "NIVEA",
  "NIDO",
  "LIPTON",
  "COFFEE-MATE",
  "NUTELLA",
];

const sizeMap: Record<string, string> = {
  JACOBS: "lg",
  NESCAFÉ: "lg",
  NIDO: "lg",
  NUTELLA: "lg",
  MARS: "md",
  "QUALITY STREET": "md",
  KITKAT: "md",
  NESQUIK: "md",
  LIPTON: "md",
  MILO: "sm",
  NIVEA: "sm",
  "COFFEE-MATE": "sm",
};

export default function BrandShowcase() {
  const brands = getBrandList(BRANDS);

  type BrandType = {
    name: string;
    representative: { image?: string; displayCategory?: string; category?: string } | null;
    count: number;
  };

  function BrandCard({ b, i }: { b: BrandType; i: number }) {
    const rep = b.representative;
    const productCount = b.count;
    // ensure representative has an image before treating as havingProducts
    const hasProducts = productCount > 0 && !!rep && !!rep.image;
    const slug = b.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-");
    const candidates: string[] = hasProducts
      ? [rep!.image as string]
      : [
          `/brands/${slug}.webp`,
          `/brands/${slug}.jpg`,
          `/brands/${slug}.png`,
          `/brands/${slug}.svg`,
        ];

    const [srcIndex, setSrcIndex] = React.useState(0);
    const src = candidates[srcIndex] || candidates[candidates.length - 1];

    return (
      <motion.div
        key={b.name}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: i * 0.06 }}
        whileHover={{ y: -8, scale: 1.02, rotateX: -3, rotateY: 3, transition: { type: 'spring', stiffness: 260, damping: 20 } }}
        className={`perspective-1200 preserve-3d group bg-[var(--color-surface)] p-6 rounded-md relative overflow-hidden border border-white/10 transform-gpu h-64 flex`}
      >
        <Link href={`/products?brand=${encodeURIComponent(b.name)}`} className="flex items-center gap-4 w-full h-full">
          <motion.div className={`relative flex-shrink-0 rounded-sm bg-[#0B0B10] overflow-hidden w-36 h-40 md:w-40 md:h-44 lg:w-48 lg:h-48`} whileHover={{ scale: 1.03 }}>
            <motion.div
              initial={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              whileHover={{ y: -6, scale: 1.03 }}
              transition={{ duration: 0.7, type: "spring", stiffness: 220, damping: 22 }}
              className="w-full h-full relative"
            >
              <Image src={src} alt={b.name} fill className="object-contain" onError={() => setSrcIndex((s) => Math.min(s + 1, candidates.length - 1))} />
              {/* subtle glow */}
              <div className="absolute inset-0 pointer-events-none rounded-sm" style={{ boxShadow: '0 10px 30px rgba(212,20,105,0.06), inset 0 1px 0 rgba(255,255,255,0.02)' }} />
            </motion.div>
          </motion.div>

          <div className="flex-1 flex flex-col justify-center h-full">
            <div className="text-sm text-[var(--color-text-secondary)] uppercase tracking-widest">{b.name}</div>
            <div className={`font-heading mt-1 text-2xl`}>{hasProducts ? `${productCount} PRODUCTS` : "REFERENCE BRAND"}</div>
            <div className="mt-2 text-xs text-[var(--color-magenta)] font-medium">{hasProducts ? (rep.displayCategory || rep.category) : "BRAND REFERENCE"}</div>
          </div>
        </Link>
        <div className="absolute right-4 bottom-4 text-xs text-[var(--color-text-secondary)]">→ EXPLORE</div>
      </motion.div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="py-24 bg-[var(--color-primary)] relative overflow-hidden"
      aria-labelledby="brands-heading"
    >
      {/* background doodles for this section */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="w-full h-full flex items-center justify-center opacity-30">
          <MarketingDoodle className="w-full h-full" />
        </div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <p className="text-[var(--color-magenta)] text-sm font-medium tracking-wide uppercase mb-4">SEABIZ COLLECTION</p>
        <h2 id="brands-heading" className="font-heading text-5xl md:text-6xl leading-tight mb-6">BRANDS THAT MOVE.</h2>
        <p className="text-[var(--color-text-secondary)] max-w-2xl mb-12">A curated view of brands currently represented in the SEABIZ catalogue.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {brands.map((b, i) => (
            <BrandCard key={b.name} b={b} i={i} />
          ))}
        </div>

        {/* optional marquee */}
        <div className="mt-10 overflow-hidden">
          <div className="whitespace-nowrap animate-marquee text-[var(--color-text-secondary)] opacity-70 text-sm">
            {BRANDS.concat(BRANDS).join("  •  ")}
          </div>
        </div>
      </div>

      <style jsx>{`\n        .animate-marquee { transform: translateX(0); animation: marquee 30s linear infinite; }\n        @keyframes marquee { from { transform: translateX(0%);} to { transform: translateX(-50%);} }\n      `}</style>
    </motion.section>
  );
}
